function [result, info] = level_slice (image, range, mode, varargin)
  % LEVEL_SLICE Replace or isolate the pixels whose intensity lies in a range.
  %
  % Usage:
  %   result = silver.level_slice (image, [lower, upper], mode)
  %   [result, info] = silver.level_slice (image, range, mode, name, value, ...)
  %
  % Input:
  %   image   Nonempty, real, finite M-by-N or M-by-N-by-3 array, or a nonempty
  %           cell array of such images (processed one by one with the same
  %           range, mode, and options). Classes: uint8, uint16, single,
  %           double, logical.
  %   range   [a, b], a <= b, in the SAME scale as the input (0..255 for
  %           uint8, 0..1 for double unless InputRange says otherwise). Both
  %           endpoints are inclusive; a == b selects a single level.
  %   mode    0  Replace: pixels in [a, b] go to the limit chosen by Target
  %              (lower = black by default, or upper = white); every other
  %              pixel keeps its value.
  %           1  Isolate: pixels in [a, b] go to the upper limit (white);
  %              every other pixel goes to the lower limit (black).
  %
  % Options (complete names, case insensitive):
  %   Target      'min' (default) or 'max'. Mode 0 only: the limit written into
  %               the band. Passing it with mode 1 is an error, since mode 1
  %               fixes both levels.
  %   KeepColor   Logical scalar. Default false. Requires RGB input. The mask
  %               is still decided by the grey intensity, but it is applied to
  %               the three color planes: mode 0 sets the selected pixels
  %               to black (or white, Target='max') and leaves the rest in
  %               color; mode 1 keeps the selected pixels in their ORIGINAL
  %               color (not white) and blacks out the rest.
  %   Weights     Forwarded to silver.rgb_to_grey. Default [0.299, 0.587, 0.114].
  %   InputRange  Forwarded to silver.rgb_to_grey. Default from the class.
  %   Round       Forwarded to silver.rgb_to_grey. Default false.
  %   Normalize   Logical scalar. Map the output to [0,1]. Default false.
  %   Verbose     Logical scalar. Print processing metadata. Default false.
  %
  % Outputs:
  %   result  Double array. M-by-N, except M-by-N-by-3 when KeepColor=true.
  %   info    Declared limits, range, mode, number and fraction of selected
  %           pixels, the mask itself, and the observed output range.
  %
  % Where the mask comes from:
  %   For RGB input the decision variable is g = wR*R + wG*G + wB*B, the same
  %   projection used by silver.rgb_to_grey; this function calls it instead of
  %   repeating the formula, so both always agree on what "intensity" means.
  %   The mask is S = (a <= g) & (g <= b). A weighted sum of uint8 planes is
  %   generally not an integer (e.g. 127.6), so a pixel near an endpoint can
  %   fall outside [a, b] by a fraction; Round=true quantizes g first.
  %
  % Transform (L = lower limit, U = upper limit, f = value being written):
  %   mode 0:  h = L where S, h = f elsewhere           (Target='min')
  %            h = U where S, h = f elsewhere           (Target='max')
  %   mode 1:  h = U where S, h = L elsewhere           (KeepColor=false)
  %            h = f where S, h = L elsewhere           (KeepColor=true)
  %   This is intensity-level slicing (Gonzalez & Woods, sec. 3.2); mode 1
  %   without color is the binary variant and mode 0 the variant that
  %   preserves the background, with the band darkened or brightened.
  %
  % Composition by image addition (with L = 0, e.g. Normalize=true):
  %   With Target='min' the two modes write into complementary regions:
  %   mode 0 is zero inside S, and mode 1 is zero outside S. Hence
  %     level_slice (x, r, 0) + level_slice (x, r, 1)
  %   equals level_slice (x, r, 0, 'Target', 'max') (KeepColor=false), and
  %   reconstructs the original image exactly (KeepColor=true). Target='max'
  %   is provided directly because the sum identity needs L = 0. The same
  %   reasoning lets several mode-1 results with disjoint ranges be added
  %   into one mask. For L != 0 each term carries an offset L outside its
  %   region, so the sum must subtract L once.
  %
  % Examples:
  %   rgb = imread ('MarioG.jpg');
  %   band = silver.level_slice (rgb, [100, 160], 1, 'Normalize', true);
  %   hole = silver.level_slice (rgb, [100, 160], 0, 'Normalize', true);
  %   lit = silver.level_slice (rgb, [100, 160], 0, 'Target', 'max', ...
  %                             'Normalize', true);
  %   silver.plot_images ({band, hole, band + hole});
  %   splash = silver.level_slice (rgb, [100, 160], 1, 'KeepColor', true, ...
  %                                'Normalize', true);
  %
  % See also: silver.rgb_to_grey, silver.negative, silver.plot_images.

  % 1. Call validator -------------------------------------------------------
  if (nargin () < 3)
    print_usage ();
  endif
  % -----------------------------------------------------------------------

  % 2. Batch dispatch -------------------------------------------------------
  % Same convention as silver.negative: a cell is a collection of images, so
  % it is unpacked before any numeric validation of its contents.
  if (iscell (image))
    if (isempty (image) || any (cellfun (@iscell, image(:))))
      error ('silver:level_slice:InvalidBatch', ...
             'Cell input must be nonempty and contain images without nested cells.');
    endif
    result = cell (size (image));
    info = cell (size (image));
    for k = 1:numel (image)
      try
        [result{k}, info{k}] = silver.level_slice (image{k}, range, mode, varargin{:});
      catch err
        err.message = sprintf ('Image cell %d (batch size %s): %s', ...
                               k, mat2str (size (image)), err.message);
        rethrow (err);
      end_try_catch
    endfor
    return;
  endif
  % -----------------------------------------------------------------------

  % 3. Mode validator ---------------------------------------------------------
  % The mode is a selector, not a quantity; anything other than 0 or 1 is a
  % caller mistake, including 0.5 or a logical value.
  if (! (isnumeric (mode) && isreal (mode) && isscalar (mode) ...
         && any (mode == [0, 1])))
    error ('silver:level_slice:InvalidMode', ...
           'mode must be the numeric scalar 0 (replace) or 1 (isolate).');
  endif
  mode = double (mode);
  % -----------------------------------------------------------------------

  % 4. Configuration -------------------------------------------------------
  % Weights, InputRange, and Round are not validated here: rgb_to_grey owns
  % their contract and reports violations under its own identifiers.
  parser = inputParser ();
  parser.FunctionName = 'silver.level_slice';
  parser.PartialMatching = false;
  parser.StructExpand = false;
  is_flag = @(x) islogical (x) && isscalar (x);
  is_target = @(x) ischar (x) && any (strcmpi (x, {'min', 'max'}));
  addParameter (parser, 'Target', 'min', is_target);
  addParameter (parser, 'KeepColor', false, is_flag);
  addParameter (parser, 'Weights', [0.299, 0.587, 0.114]);
  addParameter (parser, 'InputRange', []);
  addParameter (parser, 'Round', false, is_flag);
  addParameter (parser, 'Normalize', false, is_flag);
  addParameter (parser, 'Verbose', false, is_flag);
  parse (parser, varargin{:});
  opt = parser.Results;
  opt.Target = lower (opt.Target);
  % UsingDefaults distinguishes an explicit Target='min' from the default,
  % so a Target sent to mode 1 is reported even when it names the default.
  if (mode == 1 && ! any (strcmp (parser.UsingDefaults, 'Target')))
    error ('silver:level_slice:TargetWithIsolate', ...
           'Target applies to mode 0 only; mode 1 writes white in the band and black elsewhere.');
  endif
  % -----------------------------------------------------------------------

  % 5. Decision variable ------------------------------------------------------
  % rgb_to_grey validates class, shape, finiteness, and the declared scale,
  % and returns the limits it settled on. The range below is checked against
  % those limits, so both functions share one definition of the scale.
  [grey, grey_info] = silver.rgb_to_grey (image, 'Weights', opt.Weights, ...
                                          'InputRange', opt.InputRange, ...
                                          'Round', opt.Round);
  limits = grey_info.InputRange;
  is_rgb = grey_info.ConvertedRGB;
  if (opt.KeepColor && ! is_rgb)
    error ('silver:level_slice:ExpectedRGB', ...
           'KeepColor requires RGB input; received size %s.', mat2str (size (image)));
  endif
  % -----------------------------------------------------------------------

  % 6. Range validator --------------------------------------------------------
  % A range partly outside the scale is almost always a unit mismatch, e.g.
  % [100, 160] given for a double image in [0, 1]; it is rejected rather
  % than clipped, because clipping would silently select nothing.
  validateattributes (range, {'numeric'}, ...
                      {'real', 'finite', 'vector', 'numel', 2}, ...
                      'silver.level_slice', 'range');
  range = double (range(:)');
  if (range(1) > range(2) || range(1) < limits(1) || range(2) > limits(2))
    error ('silver:level_slice:InvalidRange', ...
           'range=%s must satisfy %g <= a <= b <= %g (declared scale of class %s).', ...
           mat2str (range, 17), limits(1), limits(2), class (image));
  endif
  % -----------------------------------------------------------------------

  % 7. Main: masked assignment ------------------------------------------------
  % The mask is computed once on the M-by-N grey plane. With KeepColor it is
  % replicated along the third dimension so one logical index addresses the
  % same pixel in R, G, and B.
  selected = (grey >= range(1)) & (grey <= range(2));
  if (opt.KeepColor)
    source = double (image);
    mask = repmat (selected, [1, 1, 3]);
  else
    source = grey;
    mask = selected;
  endif
  % Mode 0 starts from the source and overwrites only the band with the
  % limit named by Target; mode 1 starts from a black canvas and writes only
  % the band.
  if (mode == 0)
    result = source;
    result(mask) = limits(1 + strcmp (opt.Target, 'max'));
  else
    result = limits(1) * ones (size (source));
    if (opt.KeepColor)
      result(mask) = source(mask);
    else
      result(mask) = limits(2);
    endif
  endif
  % -----------------------------------------------------------------------

  % 8. Optional normalization ---------------------------------------------------
  % Done last so the comparisons above use the scale in which range was given.
  if (opt.Normalize)
    result = (result - limits(1)) / (limits(2) - limits(1));
  endif
  % -----------------------------------------------------------------------

  % 9. Metadata and diagnostics --------------------------------------------
  % The mask is returned so a later stage (e.g. a sum of several bands) can
  % check for overlap without recomputing the grey projection.
  num_selected = nnz (selected);
  info = struct ('InputClass', class (image), 'InputSize', size (image), ...
                 'InputRange', limits, 'Range', range, 'Mode', mode, ...
                 'Target', opt.Target, ...
                 'KeepColor', opt.KeepColor, 'Weights', grey_info.Weights, ...
                 'Rounded', opt.Round, 'Normalized', opt.Normalize, ...
                 'Mask', selected, 'NumSelected', num_selected, ...
                 'FractionSelected', num_selected / numel (selected), ...
                 'OutputSize', size (result), ...
                 'ObservedOutputRange', [min(result(:)), max(result(:))]);
  if (opt.Verbose)
    fprintf (['silver.level_slice: input=%s size=%s declared=%s range=%s ', ...
              'mode=%d target=%s color=%d selected=%d (%.2f%%) normalize=%d ', ...
              'output=double size=%s observed=%s\n'], ...
             info.InputClass, mat2str (info.InputSize), mat2str (limits, 17), ...
             mat2str (range, 17), mode, opt.Target, opt.KeepColor, num_selected, ...
             100 * info.FractionSelected, opt.Normalize, ...
             mat2str (info.OutputSize), mat2str (info.ObservedOutputRange, 17));
  endif
  % -----------------------------------------------------------------------
endfunction
