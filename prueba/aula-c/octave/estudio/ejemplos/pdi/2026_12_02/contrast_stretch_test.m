% CONTRAST_STRETCH_TEST Verify the three-segment transform and its special cases.
%
% Usage:
%   run ('2026_12_02/contrast_stretch_test.m')
%
% The expected values come from the line equations written out by hand or from
% interp1 through (0,0), (r1,s1), (r2,s2), (255,255). No figures are opened.

% 1. Project paths and dependency validators --------------------------------
test_directory = fileparts (mfilename ('fullpath'));
% When the script text is evaluated without its file (e.g. by a kernel that
% receives the source), mfilename is empty; the current folder is then
% taken as the script's folder.
if (isempty (test_directory))
  test_directory = pwd ();
endif
project_root = fileparts (test_directory);
image_path = fullfile (test_directory, 'imagenes', 'paisaje_niebla.png');
for name = {'contrast_stretch', 'rgb_to_grey'}
  function_path = fullfile (project_root, '+silver', [name{1}, '.m']);
  if (exist (function_path, 'file') != 2)
    error ('silver:test_contrast_stretch:MissingFunction', ...
           'Required function not found: %s', function_path);
  endif
endfor
if (exist (image_path, 'file') != 2)
  error ('silver:test_contrast_stretch:MissingImage', ...
         'Required test image not found: %s', image_path);
endif
addpath (project_root);
addpath (test_directory);
fprintf ('test_contrast_stretch: function=%s\n', which ('silver.contrast_stretch'));
fprintf ('test_contrast_stretch: image=%s\n', image_path);
% -------------------------------------------------------------------------

% 2. Image validators and control points --------------------------------------
original_image = imread (image_path);
assert (isequal (original_image, contrast_stretch_scene ()));
assert (isequal ([min(original_image(:)), max(original_image(:))], uint8 ([96, 150])));
R = [105, 140];
S = [40, 215];
levels = uint8 (0:255);
% -------------------------------------------------------------------------

% 3. Main: general case -------------------------------------------------------
[curve, info] = silver.contrast_stretch (levels, R, S, 'Verbose', true);
assert (curve, interp1 ([0, R, 255], [0, S, 255], 0:255), 1e-10);
assert (info.Slopes, [40/105, 5, 40/115], 1e-12);
assert (info.Intercepts, [0, 40 - 5*105, 215 - 140*40/115], 1e-10);
assert (all (diff (curve) >= 0));
stretched = silver.contrast_stretch (original_image, R, S);
% Level r is stored at index r+1 of the curve.
assert (stretched, curve(double (original_image) + 1), 1e-10);
assert (std (stretched(:)) > 2 * std (double (original_image(:))));
% -------------------------------------------------------------------------

% 4. Special cases and options ------------------------------------------------
% r1 = s1, r2 = s2: identity.
assert (silver.contrast_stretch (levels, R, R), 0:255, 1e-10);
% r1 = r2, s1 = 0, s2 = 255: threshold; r = r1 already belongs to white.
assert (silver.contrast_stretch (levels, [120, 120], [0, 255]), ...
        255 * ((0:255) >= 120), 1e-10);
% Full scale: observed limits to 0 and 255.
full_scale = silver.contrast_stretch (original_image, [96, 150], [0, 255]);
assert ([min(full_scale(:)), max(full_scale(:))], [0, 255], 1e-10);
% Segments of zero width at both ends of the scale.
assert (silver.contrast_stretch (levels, [0, 255], [0, 255]), 0:255, 1e-10);
assert (silver.contrast_stretch (levels, [0, 255], [50, 200]), ...
        50 + (0:255) * 150 / 255, 1e-10);
assert (isequal (silver.contrast_stretch (levels, [255, 255], [0, 255]), ...
                 [zeros(1, 255), 255]));
% Normalize and Round; a double image in [0,1] gives the same curve.
assert (silver.contrast_stretch (levels, R, S, 'Normalize', true), curve / 255, 1e-12);
assert (isequal (silver.contrast_stretch (levels, R, S, 'Round', true), ...
                 round (curve)));
assert (silver.contrast_stretch ((0:255) / 255, R / 255, S / 255), curve / 255, 1e-10);
% KeepColor applies T to each plane; without it T acts on the grey intensity.
rgb = cat (3, levels, fliplr (levels), repmat (uint8 (120), 1, 256));
color = silver.contrast_stretch (rgb, R, S, 'KeepColor', true);
for channel = 1:3
  assert (color(:,:,channel), silver.contrast_stretch (rgb(:,:,channel), R, S), 1e-10);
endfor
assert (silver.contrast_stretch (rgb, R, S), ...
        interp1 ([0, R, 255], [0, S, 255], silver.rgb_to_grey (rgb)), 1e-10);
% A cell is processed image by image.
batch = silver.contrast_stretch ({levels, original_image}, R, S);
assert (batch{1}, curve);
assert (batch{2}, stretched);
% -------------------------------------------------------------------------

% 5. Invalid calls ------------------------------------------------------------
% Invalid calls are rejected with the identifiers documented in the contract.
invalid = {{levels, [140, 105], S}, {levels, R, [215, 40]}, ...
           {levels, [105, 300], S}, {double(levels) / 255, R, S}};
for k = 1:numel (invalid)
  try
    silver.contrast_stretch (invalid{k}{:});
    error ('silver:test_contrast_stretch:NoError', 'Invalid call %d was accepted.', k);
  catch err
    assert (strcmp (err.identifier, 'silver:contrast_stretch:InvalidPoints'), err.message);
  end_try_catch
endfor
try
  silver.contrast_stretch (levels, R, S, 'KeepColor', true);
  error ('silver:test_contrast_stretch:NoError', 'KeepColor was accepted for grey input.');
catch err
  assert (strcmp (err.identifier, 'silver:contrast_stretch:ExpectedRGB'), err.message);
end_try_catch
fprintf ('test_contrast_stretch: PASS; transform, special cases, and validators verified.\n');
% -------------------------------------------------------------------------
