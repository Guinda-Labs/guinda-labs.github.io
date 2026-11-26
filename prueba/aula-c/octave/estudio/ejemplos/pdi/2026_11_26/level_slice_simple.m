% LEVEL_SLICE_SIMPLE Image, its grey version, and the two level-slicing modes.
%
% Panels:
%   1. Original RGB image.
%   2. Grey image: silver.rgb_to_grey, the intensity that decides the band.
%   3. Mode 1: pixels in BAND to white, every other pixel to black.
%   4. Mode 0, Target 'min' (default): BAND to black, the rest keeps its value.
%   5. Mode 0, Target 'max': BAND to white, the rest keeps its value.
%
% Input: the "Color objects" scene of level_slice_scenes (same folder), with
% a grey ramp 0..255 appended below. With weights [0.299, 0.587, 0.114] the
% squares have luminances red 76.2, green 149.7, blue 29.1, yellow 225.9 and
% grey 80, so the default BAND [70, 90] selects red AND grey (different hues,
% same intensity) plus the ramp columns whose level lies in 70..90. The ramp
% makes the band visible as a stripe: its position and width are the band.
%
% BAND is given in the uint8 scale (0..255); edit it to select another
% range, e.g. [140, 160] for green or [220, 230] for yellow. All outputs are
% normalized to [0,1] for display. To use a photograph instead, replace the
% input in section 2 with imread of its path.

% 1. Paths ------------------------------------------------------------------
% When the script text is evaluated without its file (e.g. by a kernel that
% receives the source), mfilename is empty; the current folder is then
% taken as the script's folder.
script_directory = fileparts (mfilename ('fullpath'));
if (isempty (script_directory))
  script_directory = pwd ();
endif
project_root = fileparts (script_directory);
addpath (project_root);
addpath (script_directory);
% -------------------------------------------------------------------------

% 2. Input and band ---------------------------------------------------------
BAND = [70, 90];
scenes = level_slice_scenes ();
objects = scenes(3).Image;
% Equal R, G, B make each ramp sample's luminance equal to its level, so the
% ramp is a ruler of the grey scale: column k has level round(255 (k-1)/399).
ramp = uint8 (round (linspace (0, 255, columns (objects))));
ramp = repmat (ramp, [60, 1, 3]);
original_image = [objects; ramp];
grey_image = silver.rgb_to_grey (original_image, 'Normalize', true);
% -------------------------------------------------------------------------

% 3. Main: both modes, and both targets of mode 0, on the same band ----------
% All calls compute the same mask from the grey intensity; they differ only
% in what is written inside and outside it.
[band_on, info] = silver.level_slice (original_image, BAND, 1, 'Normalize', true);
band_off = silver.level_slice (original_image, BAND, 0, 'Normalize', true);
band_max = silver.level_slice (original_image, BAND, 0, 'Target', 'max', ...
                               'Normalize', true);
fprintf ('level_slice_simple: band %s selects %d pixels (%.2f%%).\n', ...
         mat2str (BAND), info.NumSelected, 100 * info.FractionSelected);
% -------------------------------------------------------------------------

% 4. Display ------------------------------------------------------------------
silver.plot_images ({original_image, grey_image, band_on, band_off, band_max}, ...
                    'Titles', {'Original', 'Grey', 'Mode 1: only band', ...
                               'Mode 0: band to min', 'Mode 0: band to max'}, ...
                    'Layout', [2,3], ...
                    'FigureName', sprintf ('Level slicing, band %s', mat2str (BAND)));
% -------------------------------------------------------------------------
