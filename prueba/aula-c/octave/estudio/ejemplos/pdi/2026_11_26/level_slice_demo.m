% LEVEL_SLICE_DEMO Verify and display synthetic intensity-level scenes.
%
% Usage:
%   run ('2026_11_26/level_slice_demo.m')
%
% Every band checks both modes against geometric masks. Normalized sums
% raise the selected grey pixels to white, or reconstruct RGB with KeepColor.
% One figure per band pairs each result with the original uint8 input.

% 1. Project paths and dependency validators --------------------------------
test_directory = fileparts (mfilename ('fullpath'));
% When the script text is evaluated without its file (e.g. by a kernel that
% receives the source), mfilename is empty; the current folder is then
% taken as the script's folder.
if (isempty (test_directory))
  test_directory = pwd ();
endif
project_root = fileparts (test_directory);
for name = {'level_slice', 'rgb_to_grey', 'plot_images'}
  function_path = fullfile (project_root, '+silver', [name{1}, '.m']);
  if (exist (function_path, 'file') != 2)
    error ('silver:level_slice_demo:MissingFunction', ...
           'Required function not found: %s', function_path);
  endif
endfor
function_path = fullfile (test_directory, 'level_slice_scenes.m');
if (exist (function_path, 'file') != 2)
  error ('silver:level_slice_demo:MissingScenes', ...
         'Required scene function not found: %s', function_path);
endif
addpath (project_root);
addpath (test_directory);
fprintf ('level_slice_demo: function=%s\n', which ('silver.level_slice'));
fprintf ('level_slice_demo: scenes=%s\n', which ('level_slice_scenes'));
% -------------------------------------------------------------------------

% 2. Scene validators and normalized decision sources -----------------------
scenes = level_slice_scenes ();
assert_count = 0;
band_count = 0;
figure_count = 0;
args = {'Normalize', true, 'Verbose', true};
% plot_images defaults to Visible=true independently of the root setting.
% Forward the root setting so the CLI verification remains invisible while
% ordinary interactive execution still opens the three scene figures.
visible = strcmp (get (0, 'DefaultFigureVisible'), 'on');
for s = 1:numel (scenes)
  scene = scenes(s);
  fprintf ('level_slice_demo: scene=%s size=%s bands=%s\n', ...
           scene.Name, mat2str (size (scene.Image)), mat2str (scene.Bands));
  assert (isa (scene.Image, 'uint8'));
  assert (columns (scene.Bands) == 2 && rows (scene.Bands) > 0);
  assert (isequal (size (scene.Expected), [1,rows(scene.Bands)]));
  assert_count += 3;
  is_rgb = ndims (scene.Image) == 3;
  grey = double (scene.Image) / 255;
  if (is_rgb)
    % Independent weighted source for checking the composition contract.
    grey = (0.299 * double (scene.Image(:,:,1)) ...
            + 0.587 * double (scene.Image(:,:,2)) ...
            + 0.114 * double (scene.Image(:,:,3))) / 255;
  endif
  results = {};
  panel_titles = {};
  % -----------------------------------------------------------------------

  % 3. Main: isolate and suppress each band --------------------------------
  for k = 1:rows (scene.Bands)
    band = scene.Bands(k,:);
    mask = scene.Expected{k};
    fprintf ('level_slice_demo: scene=%s band=%s expected=%d pixels\n', ...
             scene.Name, mat2str (band), nnz (mask));
    [isolated, info_isolated] = silver.level_slice (scene.Image, band, 1, args{:});
    [suppressed, info_suppressed] = silver.level_slice (scene.Image, band, 0, args{:});
    % ---------------------------------------------------------------------

    % 4. Numerical verification --------------------------------------------
    assert (isequal (info_isolated.Mask, mask));
    assert (isequal (info_suppressed.Mask, mask));
    assert (islogical (mask) && isequal (size (mask), size (grey)) ...
            && nnz (mask) > 0 && nnz (mask) < numel (mask));
    assert (isequal (isolated, double (mask)));
    expected_suppressed = grey;
    expected_suppressed(mask) = 0;
    assert (suppressed, expected_suppressed, 1e-12);
    expected_sum = grey;
    expected_sum(mask) = 1;
    assert (suppressed + isolated, expected_sum, 1e-12);
    assert_count += 6;
    results = [results, {isolated, suppressed, suppressed + isolated}];
    panel_titles = [panel_titles, ...
                    {sprintf('Band %s | mode 1', mat2str (band)), ...
                     sprintf('Band %s | mode 0', mat2str (band)), ...
                     sprintf('Band %s | mode 0 + mode 1', mat2str (band))}];
    if (is_rgb)
      [splash, info_splash] = silver.level_slice (scene.Image, band, 1, ...
                                                 'KeepColor', true, args{:});
      [cutout, info_cutout] = silver.level_slice (scene.Image, band, 0, ...
                                                 'KeepColor', true, args{:});
      assert (isequal (info_splash.Mask, mask));
      assert (isequal (info_cutout.Mask, mask));
      color_mask = repmat (mask, [1,1,3]);
      original = double (scene.Image) / 255;
      expected_splash = original;
      expected_splash(! color_mask) = 0;
      expected_cutout = original;
      expected_cutout(color_mask) = 0;
      assert (splash, expected_splash, 1e-12);
      assert (cutout, expected_cutout, 1e-12);
      assert (cutout + splash, original, 1e-12);
      assert_count += 5;
      results = [results, {splash, cutout, cutout + splash}];
      panel_titles = [panel_titles, ...
                      {sprintf('Band %s | mode 1, KeepColor', mat2str (band)), ...
                       sprintf('Band %s | mode 0, KeepColor', mat2str (band)), ...
                       sprintf('Band %s | mode 0 + mode 1, KeepColor', mat2str (band))}];
    endif
    band_count += 1;
    fprintf ('level_slice_demo: PASS scene=%s band=%s asserts=%d\n', ...
             scene.Name, mat2str (band), assert_count);
    % ---------------------------------------------------------------------

    % 5. Display: one figure per band ------------------------------------
    % One row of three original/result pairs per figure (two rows for RGB)
    % keeps the panels at a readable size; a single 8-by-3 grid per scene
    % would reduce each one to a small thumbnail.
    silver.plot_images (results, 'Reference', scene.Image, ...
                        'Titles', panel_titles, 'Layout', [numel(results)/3,3], ...
                        'FontSize', 9, 'Visible', visible, ...
                        'FigureName', sprintf ('%s %s', scene.Name, mat2str (band)));
    figure_count += 1;
    results = {};
    panel_titles = {};
  endfor
  % -----------------------------------------------------------------------
endfor
fprintf ('level_slice_demo: PASS; %d scenes, %d bands, %d assertions; %d figures created.\n', ...
         numel (scenes), band_count, assert_count, figure_count);
% -------------------------------------------------------------------------
