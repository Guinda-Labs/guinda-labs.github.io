% CONTRAST_STRETCH_SIMPLE Ask for r and s of one to three conditions and show them.
%
% The program asks how many conditions to check and then for [r1, r2] and
% [s1, s2] of each one, in the uint8 scale (0..255):
%   1 condition    No values are suggested.
%   2 conditions   The two special cases below are suggested.
%   3 conditions   The same two suggestions; the third has none.
%
% Suggested conditions of the contrast-stretching function s = T(r):
%   1. r1 = s1, r2 = s2, r2 > r1   Identity: the image does not change.
%   2. r1 = r2, s1 = 0, s2 = 255   Threshold: binary image.
%
% Type two numbers separated by a space or a comma. Where a suggestion is
% shown in parentheses, an empty answer takes it; other values are also
% accepted. Any points with r1 <= r2 and s1 <= s2 are valid, and the program
% reports which case they form: identity, threshold, or stretching.
%
% Figure 1: original image and the result of every condition.
% Figure 2: T(r) with its control points (top) and histogram of the result
%   (bottom), one column per condition.
%
% Input: imagenes/paisaje_niebla.png, built by contrast_stretch_scene (same
% folder). To use a photograph instead, replace image_path in section 2.

% 1. Paths ------------------------------------------------------------------
script_directory = fileparts (mfilename ('fullpath'));
if (isempty (script_directory))
  script_directory = pwd ();
endif
project_root = fileparts (script_directory);
addpath (project_root);
% -------------------------------------------------------------------------

% 2. Input and suggestions ----------------------------------------------------
image_path = fullfile (script_directory, 'imagenes', 'paisaje_niebla.png');
original_image = imread (image_path);
% The input is grey; with an RGB photograph this is the intensity used by T.
grey_image = silver.rgb_to_grey (original_image);
% The identity takes the interval that holds most of the pixels. For the
% threshold, the pines, the roof, and the shore lie below 112; house walls,
% lake, ridges, and sky lie above it.
suggestions = {{[102, 146], [102, 146]}, {[112, 112], [0, 255]}};
rules = {'r1 = s1, r2 = s2, r2 > r1', 'r1 = r2, s1 = 0, s2 = 255'};
names = {'r = [r1, r2]', 's = [s1, s2]'};
% -------------------------------------------------------------------------

% 3. Ask for the number of conditions and their points ------------------------
fprintf ('contrast_stretch_simple: input levels [%g, %g].\n', ...
         min (grey_image(:)), max (grey_image(:)));
num_conditions = 0;
while (! any (num_conditions == 1:3))
  answer = input ('How many conditions to check (1, 2, or 3)? ', 's');
  num_conditions = str2double (answer);
  if (! any (num_conditions == 1:3))
    fprintf ('  Type 1, 2, or 3.\n');
  endif
endwhile
points = cell (1, num_conditions);
for k = 1:num_conditions
  % A single condition is free, and so is the third one.
  has_suggestion = num_conditions > 1 && k <= numel (suggestions);
  if (has_suggestion)
    fprintf ('\nCondition %d, suggested: %s\n', k, rules{k});
  else
    fprintf ('\nCondition %d\n', k);
  endif
  valid = false;
  while (! valid)
    for j = 1:2
      prompt = sprintf ('  %s: ', names{j});
      points{k}{j} = [];
      if (has_suggestion)
        suggested = suggestions{k}{j};
        % In the identity the suggested s is the r just typed.
        if (k == 1 && j == 2 && numel (points{1}{1}) == 2)
          suggested = points{1}{1};
        endif
        prompt = sprintf ('  %s (%g, %g): ', names{j}, suggested);
        points{k}{j} = suggested;
      endif
      % Brackets are optional; str2double turns any other text into NaN,
      % which fails the check below.
      answer = input (prompt, 's');
      answer = strtrim (regexprep (answer, '[\[\],;\s]+', ' '));
      if (! isempty (answer))
        points{k}{j} = str2double (strsplit (answer, ' '));
      endif
    endfor
    r = points{k}{1};
    s = points{k}{2};
    if (numel (r) != 2 || numel (s) != 2 || ! isreal ([r, s]) ...
        || ! all ([r, s] >= 0 & [r, s] <= 255))
      fprintf ('  Each answer needs two numbers in 0..255.\n');
    elseif (r(1) > r(2) || s(1) > s(2))
      fprintf ('  r=%s, s=%s does not meet: r1 <= r2, s1 <= s2\n', ...
               mat2str (r), mat2str (s));
    else
      valid = true;
    endif
  endwhile
endfor
% -------------------------------------------------------------------------

% 4. Main: apply and test every condition -------------------------------------
results = cell (1, num_conditions);
kinds = cell (1, num_conditions);
for k = 1:num_conditions
  r = points{k}{1};
  s = points{k}{2};
  [results{k}, info] = silver.contrast_stretch (original_image, r, s, ...
                                                'Normalize', true);
  % The expected image is computed without calling the function. The general
  % case writes each segment in point-slope form.
  if (isequal (r, s) && r(2) > r(1))
    kinds{k} = 'identity';
    expected = grey_image;
  elseif (r(1) == r(2) && isequal (s, [0, 255]))
    kinds{k} = 'threshold';
    expected = 255 * (grey_image >= r(1));
  else
    kinds{k} = 'stretching';
    expected = zeros (size (grey_image));
    part = grey_image < r(1);
    expected(part) = s(1) / r(1) * grey_image(part);
    part = grey_image >= r(1) & grey_image < r(2);
    expected(part) = s(1) + (s(2) - s(1)) / (r(2) - r(1)) * (grey_image(part) - r(1));
    part = grey_image >= r(2);
    expected(part) = s(2);
    if (r(2) < 255)
      expected(part) = s(2) + (255 - s(2)) / (255 - r(2)) * (grey_image(part) - r(2));
    endif
  endif
  assert (results{k}, expected / 255, 1e-10);
  fprintf ('\nCondition %d: r=%s, s=%s\n', k, mat2str (r), mat2str (s));
  % NaN marks a segment of zero width, e.g. the second one when r1 = r2.
  fprintf ('  m = %s\n  b = %s\n', mat2str (info.Slopes, 4), ...
           mat2str (info.Intercepts, 4));
  fprintf ('  output levels [%g, %g], PASS: %s\n', ...
           255 * info.ObservedOutputRange, kinds{k});
endfor
% -------------------------------------------------------------------------

% 5. Display: images ----------------------------------------------------------
panel_titles = {'Original'};
for k = 1:num_conditions
  panel_titles{k+1} = sprintf ('Condition %d: %s', k, kinds{k});
endfor
layouts = {[1,2], [1,3], [2,2]};
silver.plot_images ([{original_image}, results], 'Titles', panel_titles, ...
                    'Layout', layouts{num_conditions}, 'FontSize', 9, ...
                    'FigureName', 'Contrast stretching: conditions');
% -------------------------------------------------------------------------

% 6. Display: transformation functions and histograms -------------------------
% T is evaluated on the 256 levels themselves, used as a 1-by-256 image. Bins
% of four levels keep the histogram bars wide enough to be seen.
levels = uint8 (0:255);
figure ('Name', 'Conditions: T(r) and histograms', 'NumberTitle', 'off', ...
        'Position', [60, 60, 200 + 350 * num_conditions, 700]);
for k = 1:num_conditions
  subplot (2, num_conditions, k);
  plot (0:255, silver.contrast_stretch (levels, points{k}{:}), 'r', 'LineWidth', 1.5);
  hold on;
  plot (points{k}{1}, points{k}{2}, 'bo');
  hold off;
  axis ([0, 255, 0, 255], 'square');
  set (gca (), 'XTick', [0, 100, 200], 'YTick', [0, 100, 200]);
  grid on;
  ylabel ('s');
  title ({sprintf('Condition %d: %s', k, kinds{k}), ...
          sprintf('r=%s, s=%s', mat2str (points{k}{1}), ...
                  mat2str (points{k}{2}))}, 'FontSize', 9);
  xlabel ('r');
  subplot (2, num_conditions, num_conditions + k);
  silver.plot_histogram (255 * results{k}, 'Range', [0, 256], 'NumBins', 64, ...
                         'Axes', gca ());
  xlim ([0, 255]);
  ylabel ('Pixels');
  set (gca (), 'XTick', [0, 100, 200], 'YTick', []);
  title ('Histogram of the result', 'FontSize', 9);
  xlabel ('Grey level');
endfor
% -------------------------------------------------------------------------
