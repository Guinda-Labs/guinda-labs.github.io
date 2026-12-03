% PLOT_HISTOGRAM_SIMPLE Show a grey image, its histogram, and its probabilities.
%
% Figure 1: the grey image and two histograms, one per row:
%   1. h(r_k) = n_k         Pixels with level r_k.
%   2. p(r_k) = n_k / n     Probability of occurrence of level r_k, with
%                           n = M*N the number of pixels of the image.
%
% Input: 2026_12_02/imagenes/paisaje_niebla.png, built by contrast_stretch_scene
% (folder 2026_12_02). To use a photograph instead, replace image_path in section 2; an RGB
% photograph is first converted to grey.

% 1. Paths ------------------------------------------------------------------
script_directory = fileparts (mfilename ('fullpath'));
if (isempty (script_directory))
  script_directory = pwd ();
endif
project_root = fileparts (script_directory);
addpath (project_root);
% -------------------------------------------------------------------------

% 2. Input ----------------------------------------------------------------------
image_path = fullfile (project_root, '2026_12_02', 'imagenes', ...
                       'paisaje_niebla.png');
grey_image = imread (image_path);
if (ndims (grey_image) == 3)
  grey_image = uint8 (silver.rgb_to_grey (grey_image, 'Round', true));
endif
% [] takes the range from the minimum to the maximum level of the image.
level_range = [];
% -------------------------------------------------------------------------

% 3. Display: image and histograms ------------------------------------------------
figure ('Name', 'Histogram and probability', 'NumberTitle', 'off', ...
        'Position', [60, 60, 600, 850]);
subplot (3, 1, 1);
imshow (grey_image);
title ('Grey image');
[counts, levels, info] = silver.plot_histogram (grey_image, 'Range', level_range, ...
                                                'Axes', subplot (3, 1, 2));
title ('Histogram: h(r_k) = n_k');
p = silver.plot_histogram (grey_image, 'Range', level_range, 'Probability', true, ...
                           'Axes', subplot (3, 1, 3));
title ('Probability: p(r_k) = n_k / n');
% -------------------------------------------------------------------------

% 4. Report -----------------------------------------------------------------------
[M, N] = size (grey_image);
fprintf ('M=%d, N=%d, n=M*N=%d\n', M, N, M * N);
fprintf ('Levels [%g, %g], excluded pixels: %d\n', info.Range, info.Excluded);
fprintf ('sum of n_k = %d, sum of p_k = %.6f\n', sum (counts), sum (p));
[p_max, k] = max (p);
fprintf ('Most frequent level: %g, n_k=%d, p_k=%.4f\n', levels(k), counts(k), p_max);
assert (p, counts / (M * N), 1e-12);
% -------------------------------------------------------------------------
