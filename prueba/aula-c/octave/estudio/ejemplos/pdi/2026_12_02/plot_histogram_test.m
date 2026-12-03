% PLOT_HISTOGRAM_TEST Verify counts, ranges, and modes of silver.plot_histogram.
%
% Usage:
%   run ('2026_12_02/plot_histogram_test.m')
%
% The expected counts are written by hand or computed with sum over each level.

% 1. Project path -------------------------------------------------------------
test_directory = fileparts (mfilename ('fullpath'));
if (isempty (test_directory))
  test_directory = pwd ();
endif
addpath (fileparts (test_directory));
addpath (test_directory);
hidden = {'Visible', false};
% -------------------------------------------------------------------------

% 2. Grey image -----------------------------------------------------------------
grey = uint8 ([10, 10, 12; 13, 13, 13]);
[counts, centers, info] = silver.plot_histogram (grey, hidden{:});
assert (counts, [2, 0, 1, 3]);
assert (centers, 10:13);
assert (info.Range, [10, 13]);
assert (get (info.Axes, 'XLim'), [9.5, 13.5]);
close (info.Figure);
[counts, ~, info] = silver.plot_histogram (grey, 'Range', [11, 12], hidden{:});
assert (counts, [0, 1]);
assert (info.Excluded, 5);
close (info.Figure);
% Both limits are included: 13 falls in the last of two bins of [10, 13].
[counts, ~, info] = silver.plot_histogram (grey, 'NumBins', 2, hidden{:});
assert (counts, [2, 4]);
close (info.Figure);
% The landscape against a direct count of each level.
scene = contrast_stretch_scene ();
[counts, centers, info] = silver.plot_histogram (scene, 'Range', [0, 255], hidden{:});
assert (counts, arrayfun (@(level) sum (scene(:) == level), 0:255));
assert (centers, 0:255);
close (info.Figure);
% Normalized and rescaled levels give the same counts as the integers.
[rescaled, ~, info] = silver.plot_histogram (255 * (double (scene) / 255), ...
                                             'Range', [0, 255], hidden{:});
assert (rescaled, counts);
close (info.Figure);
% Probability of occurrence: p_k = n_k / n, with n = M*N.
[p, ~, info] = silver.plot_histogram (grey, 'Probability', true, hidden{:});
assert (p, [2, 0, 1, 3] / 6, 1e-12);
assert (sum (p), 1, 1e-12);
close (info.Figure);
% Excluded pixels still belong to n.
[p, ~, info] = silver.plot_histogram (grey, 'Probability', true, ...
                                      'Range', [11, 12], hidden{:});
assert (p, [0, 1/6], 1e-12);
close (info.Figure);
% Double, constant, and logical images.
[counts, ~, info] = silver.plot_histogram ([0, 0.25, 0.5, 1], 'NumBins', 4, hidden{:});
assert (counts, [1, 1, 1, 1]);
close (info.Figure);
[counts, centers, info] = silver.plot_histogram (0.3 * ones (4), hidden{:});
assert (counts, 16);
assert (centers, 0.3, 1e-12);
close (info.Figure);
[counts, ~, info] = silver.plot_histogram ([true, false, true], hidden{:});
assert (counts, [1, 2]);
close (info.Figure);
% -------------------------------------------------------------------------

% 3. RGB image: separate ----------------------------------------------------------
rgb = cat (3, uint8 ([0, 1; 1, 3]), uint8 ([5, 5; 6, 6]), uint8 ([9, 9; 9, 9]));
[counts, centers, info] = silver.plot_histogram (rgb, hidden{:});
assert (counts, {[1, 2, 0, 1], [2, 2], 4});
assert (centers, {0:3, 5:6, 9});
assert (info.Range, [0, 3; 5, 6; 9, 9]);
assert (numel (info.Axes), 3);
close (info.Figure);
[p, ~, info] = silver.plot_histogram (rgb, 'Probability', true, hidden{:});
assert (p, {[1, 2, 0, 1] / 4, [2, 2] / 4, 1});
close (info.Figure);
[counts, ~, info] = silver.plot_histogram (rgb, 'Range', [0, 1; 6, 7; 0, 9], hidden{:});
assert (counts, {[1, 2], [2, 0], [zeros(1, 9), 4]});
assert (info.Excluded, [1, 2, 0]);
close (info.Figure);
% -------------------------------------------------------------------------

% 4. RGB image: grouped -------------------------------------------------------------
[counts, centers, info] = silver.plot_histogram (rgb, 'Mode', 'grouped', hidden{:});
expected = zeros (3, 10);
expected(1,1:4) = [1, 2, 0, 1];
expected(2,6:7) = 2;
expected(3,10) = 4;
assert (counts, expected);
assert (centers, 0:9);
assert (numel (info.Bars), 3);
assert (numel (info.Axes), 1);
close (info.Figure);
[counts, ~, info] = silver.plot_histogram (rgb, 'Mode', 'grouped', 'NumBins', 1, hidden{:});
assert (counts, [4; 4; 4]);
assert (numel (info.Bars), 3);
close (info.Figure);
% -------------------------------------------------------------------------

% 5. Existing axes and invalid calls --------------------------------------------------
fig = figure ('Visible', 'off');
target = subplot (2, 1, 2);
[~, ~, info] = silver.plot_histogram (grey, 'Axes', target);
assert (isempty (info.Figure) && info.Axes == target);
close (fig);
invalid = {{grey, 'Range', [5, 5]}, {grey, 'Range', [1, 2, 3]}, ...
           {rgb, 'Range', [0, 1; 0, 2; 0, 3], 'Mode', 'grouped'}};
for k = 1:numel (invalid)
  identifier = '';
  try
    silver.plot_histogram (invalid{k}{:}, hidden{:});
  catch err
    identifier = err.identifier;
  end_try_catch
  assert (identifier, 'silver:plot_histogram:InvalidRange');
endfor
fprintf ('test_plot_histogram: PASS; counts, ranges, and modes verified.\n');
% -------------------------------------------------------------------------
