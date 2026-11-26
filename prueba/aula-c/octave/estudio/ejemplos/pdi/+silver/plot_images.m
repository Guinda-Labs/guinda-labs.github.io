function [fig, ax, info] = plot_images (images, varargin)
  % PLOT_IMAGES Display intensity images in a grid, optionally as paired panels.
  %
  % Usage:
  %   silver.plot_images ({original, processed}, 'Titles', {'Input', 'Output'})
  %   [fig, ax, info] = silver.plot_images (images, name, value, ...)
  %
  % Input:
  %   images       One image or a nonempty cell vector of images. Each image
  %                must be full, real, finite, nonempty, M-by-N grayscale or
  %                M-by-N-by-3 RGB: uint8, uint16, single, double, or logical.
  %                Indexed images, alpha channels, and stacks are unsupported.
  %
  % Options (complete names, case insensitive):
  %   Titles       Cell vector of character rows, one per panel. Default: {}.
  %   Reference    [] (default), one image reused for every panel, or a cell
  %                vector matching images. Each reference is placed on the
  %                LEFT of its corresponding image with NO intervening gap.
  %                Paired heights must match; widths may differ. Mixed RGB
  %                and grayscale pairs promote grayscale to three channels.
  %   Layout       [rows, columns], positive integers with sufficient capacity.
  %                Default [] selects a near-square grid in row-major order.
  %   DisplayRange 'native' (default), [lower, upper], 'auto', or 'shared':
  %                native: uint8 -> [0,255], uint16 -> [0,65535], other
  %                        supported classes -> [0,1]. Rejects outliers.
  %                numeric: fixed limits for all images; clips outliers.
  %                auto: observed range of each panel, including its reference.
  %                shared: observed range of all images and references.
  %                Constant auto/shared data map to middle gray (0.5).
  %   FigureName   Figure window name. Default: 'Image comparison'.
  %   FontSize     Positive finite scalar, in points. Default: 12.
  %   Visible      Logical scalar. Default: true; false supports batch tests.
  %   Verbose      Logical scalar. Default: false; prints panel metadata.
  %
  % Outputs:
  %   fig          Handle to a NEW figure. Existing figures are never cleared.
  %   ax           Row vector of axes handles in input order.
  %   info         Layout, effective DisplayRange, paired status, per-image
  %                and per-reference limits, and image object handles.
  %                Limits are N-by-1 cells containing [lower, upper].
  %
  % Display model:
  %   For nonconstant limits [a,b], each intensity is rendered as
  %       p = min(1, max(0, (x-a)/(b-a))).
  %   The RGB transform acts on all channels with the SAME limits; it is not
  %   a color calibration. Returned image objects contain normalized display
  %   arrays. Source arrays are not modified, resized, or written to disk.
  %
  % Comparison constraints:
  %   native can compare differently encoded images, e.g., uint8 input and
  %   normalized double output. For native-scale double data, specify numeric
  %   limits explicitly. auto/shared require consistent units within their
  %   comparison group. They change contrast and can conceal absolute intensity
  %   differences. Color tinting and per-channel contrast stretching are absent.
  %   Reference is placed first; Titles should identify the pair order.
  %   File export uses print and the installed graphics toolkit. Some toolkits
  %   require a visible figure; Visible=false alone does not ensure export.
  %   All validation precedes figure creation. Graphics errors close only the
  %   figure created by this call. Titles use literal text, not TeX markup.
  %
  % Examples:
  %   silver.plot_images ({rgb, grey}, 'Titles', {'RGB', 'Grayscale'});
  %   silver.plot_images ({negative}, 'Reference', rgb, ...
  %                       'Titles', {'Original | negative'});
  %   [fig, ax] = silver.plot_images ({a, b}, 'DisplayRange', [0,255], ...
  %                                  'Layout', [1,2]);
  %   print (fig, 'comparison.png', '-dpng', '-r150');
  %   close (fig);
  %
  % See also: imshow, subplot, print, silver.negative.

  % 1. Input-container validators ------------------------------------------
  % Treat an RGB array as one image, not as a collection of channel slices.
  % A vector of cells defines panel order independently of image dimensions.
  if (nargin () < 1), print_usage (); endif
  if (! iscell (images)), images = {images}; endif
  if (isempty (images) || ! isvector (images))
    error ('silver:plot_images:InvalidImages', 'images must be a nonempty cell vector or one image.');
  endif
  images = reshape (images, 1, []);
  n = numel (images);
  % -----------------------------------------------------------------------

  % 2. Configuration -------------------------------------------------------
  % Disable partial matching and structure expansion so option parsing remains
  % explicit as the plotting interface evolves.
  parser = inputParser ();
  parser.FunctionName = 'silver.plot_images';
  parser.PartialMatching = false;
  parser.StructExpand = false;
  is_flag = @(x) islogical (x) && isscalar (x);
  is_text = @(x) ischar (x) && (isrow (x) || isempty (x));
  addParameter (parser, 'Titles', {});
  addParameter (parser, 'Reference', []);
  addParameter (parser, 'Layout', []);
  addParameter (parser, 'DisplayRange', 'native');
  addParameter (parser, 'FigureName', 'Image comparison', is_text);
  addParameter (parser, 'FontSize', 12, ...
                @(x) isnumeric (x) && isreal (x) && isscalar (x) && isfinite (x) && x > 0);
  addParameter (parser, 'Visible', true, is_flag);
  addParameter (parser, 'Verbose', false, is_flag);
  parse (parser, varargin{:});
  opt = parser.Results;
  % -----------------------------------------------------------------------

  % 3. Panel-description validators ----------------------------------------
  % One title and at most one reference must correspond to each processed
  % image. Broadcasting one reference supports comparison with many outputs.
  if (isempty (opt.Titles)), opt.Titles = repmat ({''}, 1, n); endif
  if (! iscell (opt.Titles) || ! isvector (opt.Titles) ...
      || numel (opt.Titles) != n || ! all (cellfun (is_text, opt.Titles)))
    error ('silver:plot_images:InvalidTitles', 'Titles must contain one character row per panel.');
  endif
  paired = ! isempty (opt.Reference);
  refs = opt.Reference;
  if (paired)
    if (! iscell (refs)), refs = repmat ({refs}, 1, n); endif
    if (! isvector (refs) || numel (refs) != n)
      error ('silver:plot_images:InvalidReference', 'Reference must be one image or one cell per panel.');
    endif
    refs = reshape (refs, 1, []);
  endif
  % -----------------------------------------------------------------------

  % 4. Layout and display-range validators ----------------------------------
  % Grid capacity is checked before allocating graphics resources. A fixed
  % numeric range is intentionally a clipping display window, whereas native
  % ranges enforce the encoding contract in the normalization helper.
  layout = opt.Layout;
  if (isempty (layout))
    columns = ceil (sqrt (n));
    layout = [ceil(n / columns), columns];
  endif
  validateattributes (layout, {'numeric'}, ...
                      {'real', 'finite', 'vector', 'numel', 2, 'integer', 'positive'});
  if (prod (double (layout)) < n)
    error ('silver:plot_images:SmallLayout', 'Layout=%s cannot hold %d panels.', mat2str (layout), n);
  endif
  range = opt.DisplayRange;
  if (ischar (range) && isrow (range) ...
      && any (strcmpi (range, {'native', 'auto', 'shared'})))
    range = lower (range);
  elseif (isnumeric (range))
    validateattributes (range, {'numeric'}, {'real', 'finite', 'vector', 'numel', 2});
    range = double (range(:)');
    if (range(1) >= range(2) || ! isfinite (range(2) - range(1)))
      error ('silver:plot_images:InvalidRange', 'Numeric DisplayRange must have finite positive width.');
    endif
  else
    error ('silver:plot_images:InvalidRange', 'Use native, auto, shared, or [lower, upper] for DisplayRange.');
  endif

  % -----------------------------------------------------------------------

  % 5. Image validators and comparison ranges -------------------------------
  % Inspect the entire collection before creating a figure. A late invalid
  % image must not leave an incomplete comparison window on the desktop.
  % Paired auto-ranging includes BOTH images; separate ranges could hide an
  % intensity difference introduced by the processing operation.
  extrema = zeros (n, 2);
  for k = 1:n
    extrema(k,:) = image_extrema (images{k}, sprintf ('images{%d}', k));
    if (paired)
      ref_extrema = image_extrema (refs{k}, sprintf ('Reference{%d}', k));
      if (size (refs{k}, 1) != size (images{k}, 1))
        error ('silver:plot_images:HeightMismatch', ...
               'Panel %d: reference height=%d differs from image height=%d.', ...
               k, size (refs{k}, 1), size (images{k}, 1));
      endif
      extrema(k,:) = [min(extrema(k,1), ref_extrema(1)), ...
                       max(extrema(k,2), ref_extrema(2))];
    endif
  endfor
  shared_limits = [min(extrema(:,1)), max(extrema(:,2))];
  % -----------------------------------------------------------------------

  % 6. Main: display normalization and panel assembly -----------------------
  % Build display-only arrays; leave source measurements unchanged. Concatenating
  % each reference/output pair into one image guarantees no internal gap and
  % identical pixel scale without relying on axes-position adjustments.
  panels = cell (1, n);
  image_limits = cell (n, 1);
  reference_limits = cell (n, 1);
  for k = 1:n
    selected_range = range;
    if (strcmp (range, 'auto')), selected_range = extrema(k,:); endif
    if (strcmp (range, 'shared')), selected_range = shared_limits; endif
    [panels{k}, image_limits{k}] = display_image (images{k}, selected_range, k);
    if (paired)
      [left, reference_limits{k}] = display_image (refs{k}, selected_range, k);
      % Neutral RGB replication preserves grayscale appearance when one side
      % is RGB. It adds no false color or interpolation to the comparison.
      if (ndims (left) != ndims (panels{k}))
        if (ismatrix (left)), left = repmat (left, [1,1,3]); endif
        if (ismatrix (panels{k})), panels{k} = repmat (panels{k}, [1,1,3]); endif
      endif
      panels{k} = cat (2, left, panels{k});
    endif
    if (opt.Verbose)
      fprintf (['silver.plot_images: panel=%d input=%s size=%s range=%s ', ...
                'reference_range=%s canvas=%s title=%s\n'], ...
               k, class (images{k}), mat2str (size (images{k})), ...
               mat2str (image_limits{k}, 17), mat2str (reference_limits{k}, 17), ...
               mat2str (size (panels{k})), opt.Titles{k});
    endif
  endfor

  % -----------------------------------------------------------------------

  % 7. Rendering and graphics-resource ownership ----------------------------
  % This call owns only its new figure. Explicit parent handles prevent later
  % operations from targeting an unrelated current figure or axes.
  visibility = 'on';
  if (! opt.Visible), visibility = 'off'; endif
  fig = figure ('Name', opt.FigureName, 'NumberTitle', 'off', ...
                'Color', [1,1,1], 'Visible', visibility);
  ax = zeros (1, n);
  handles = zeros (1, n);
  try
    for k = 1:n
      ax(k) = subplot (layout(1), layout(2), k, 'Parent', fig);
      handles(k) = imshow (panels{k}, [0,1], 'Parent', ax(k));
      title (ax(k), opt.Titles{k}, 'Interpreter', 'none', 'FontSize', opt.FontSize);
    endfor
    drawnow ();
  catch err
    % Release partially constructed graphics without closing caller figures.
    if (ishghandle (fig)), close (fig); endif
    rethrow (err);
  end_try_catch
  % -----------------------------------------------------------------------

  % 8. Returned handles and processing metadata -----------------------------
  % Return effective limits as well as graphics handles so callers can inspect
  % the display transform, customize axes, or export without another lookup.
  info = struct ('Layout', double (layout(:)'), 'DisplayRange', range, ...
                 'Paired', paired, 'ImageLimits', {image_limits}, ...
                 'ReferenceLimits', {reference_limits}, 'ImageHandles', handles);
  % -----------------------------------------------------------------------
endfunction

% Image validation helper ---------------------------------------------------
% Attach the collection label to validation errors so malformed references
% and processed images can be distinguished in a multi-panel experiment.
function extrema = image_extrema (data, label)
  % Validators -------------------------------------------------------------
  validateattributes (data, {'uint8', 'uint16', 'single', 'double', 'logical'}, ...
                      {'nonempty', 'nonsparse', 'real', 'finite'}, ...
                      'silver.plot_images', label);
  if (! ismatrix (data) && ! (ndims (data) == 3 && size (data, 3) == 3))
    error ('silver:plot_images:InvalidShape', '%s has unsupported size %s.', label, mat2str (size (data)));
  endif
  % -----------------------------------------------------------------------
  % Main: reduce only after representation and finiteness have been checked.
  extrema = double ([min(data(:)), max(data(:))]);
  % -----------------------------------------------------------------------
endfunction
% -------------------------------------------------------------------------

% Display normalization helper ---------------------------------------------
% This helper changes the rendering representation, not the source image.
% All RGB channels share one affine map to avoid channel-wise color shifts.
function [data, limits] = display_image (source, limits, panel)
  % Native-scale validators ------------------------------------------------
  % Floating-point data are assumed normalized only in native mode. A raw
  % double array in [0,255] requires an explicit display window.
  native = ischar (limits);
  if (native)
    upper = 1;
    if (isinteger (source)), upper = double (intmax (class (source))); endif
    limits = [0, upper];
    if (min (source(:)) < 0 || max (source(:)) > upper)
      error ('silver:plot_images:OutOfRange', ...
             'Panel %d: class=%s observed=%s exceeds native range=%s; specify DisplayRange.', ...
             panel, class (source), mat2str (double ([min(source(:)), max(source(:))]), 17), ...
             mat2str (limits));
    endif
  endif
  % -----------------------------------------------------------------------
  % Main: bounded affine display mapping -----------------------------------
  % A constant observed range has no contrast interval. Middle gray is an
  % explicit convention, avoiding division by zero and spurious NaN pixels.
  width = limits(2) - limits(1);
  if (! isfinite (width))
    error ('silver:plot_images:InvalidRange', 'Panel %d: display range width must be finite.', panel);
  endif
  if (width == 0)
    data = 0.5 * ones (size (source));
  else
    % Clip before subtraction to keep off-window values from overflowing the
    % intermediate arithmetic when the requested display interval is narrow.
    data = (min (limits(2), max (limits(1), double (source))) - limits(1)) / width;
  endif
  % -----------------------------------------------------------------------
endfunction
% -------------------------------------------------------------------------

