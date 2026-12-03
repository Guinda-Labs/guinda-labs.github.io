function [result, info] = contrast_stretch (image, r_points, s_points, varargin)
  % CONTRAST_STRETCH Widen an intensity interval with a three-segment function.
  %
  % Usage:
  %   result = silver.contrast_stretch (image, [r1, r2], [s1, s2])
  %   [result, info] = silver.contrast_stretch (image, r_points, s_points, ...
  %                                             name, value, ...)
  %
  % Input:
  %   image     Nonempty, real, finite M-by-N or M-by-N-by-3 array, or a nonempty
  %             cell array of such images (processed one by one with the same
  %             points and options). Classes: uint8, uint16, single, double,
  %             logical.
  %   r_points  [r1, r2], r1 <= r2: input levels of the two control points, in
  %             the SAME scale as the input (0..255 for uint8, 0..1 for double
  %             unless InputRange says otherwise).
  %   s_points  [s1, s2], s1 <= s2: output levels of those points, same scale.
  %
  % Options (complete names, case insensitive):
  %   KeepColor   Logical scalar. Default false. Requires RGB input. Apply the
  %               same T to the three color planes instead of the grey
  %               intensity. Hue may change, because T is not proportional.
  %   Weights     Forwarded to silver.rgb_to_grey. Default [0.299, 0.587, 0.114].
  %   InputRange  Forwarded to silver.rgb_to_grey. Default from the class.
  %   Round       Logical scalar. Round the OUTPUT levels in the input scale,
  %               before normalization. Default false. Intended for integer
  %               scales: on [0,1] data it leaves only 0 and 1.
  %   Normalize   Logical scalar. Map the output to [0,1]. Default false.
  %   Verbose     Logical scalar. Print processing metadata. Default false.
  %
  % Outputs:
  %   result  Double array. M-by-N, except M-by-N-by-3 when KeepColor=true.
  %   info    Declared limits, points, slopes [m1, m2, m3], intercepts
  %           [b1, b2, b3], and the observed input and output ranges. The
  %           slope and intercept of an empty segment are NaN.
  %
  % Transform (L = lower limit, U = upper limit; L = 0, U = 255 for uint8):
  %   s = T(r) = m1*r + b1     L  <= r <  r1
  %              m2*r + b2     r1 <= r <  r2
  %              m3*r + b3     r2 <= r <= U
  %   The segments join (L, L), (r1, s1), (r2, s2), and (U, U), hence
  %     m1 = (s1 - L) / (r1 - L)      b1 = L - m1*L     (zero when L = 0)
  %     m2 = (s2 - s1) / (r2 - r1)    b2 = s1 - m2*r1
  %     m3 = (U - s2) / (U - r2)      b3 = s2 - m3*r2
  %   A slope above one separates neighboring levels (more contrast); a slope
  %   below one brings them together. Requiring r1 <= r2 and s1 <= s2 keeps T
  %   nondecreasing, so the order of the grey levels is preserved.
  %
  % Special cases:
  %   r1 = s1, r2 = s2, r2 > r1     T(r) = r; the image does not change.
  %   r1 = r2, s1 = L, s2 = U       Threshold: black below r1, white from r1 on.
  %   s1 = L, s2 = U, r2 > r1       The interval [r1, r2] fills the whole scale;
  %                                 levels outside it saturate.
  %
  % Examples:
  %   grey = imread ('imagenes/paisaje_niebla.png');
  %   wide = silver.contrast_stretch (grey, [102, 146], [20, 235], ...
  %                                   'Normalize', true);
  %   binary = silver.contrast_stretch (grey, [120, 120], [0, 255], ...
  %                                     'Normalize', true);
  %   silver.plot_images ({wide, binary}, 'Reference', grey);
  %
  % See also: silver.rgb_to_grey, silver.negative, silver.level_slice,
  %           silver.plot_images.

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
      error ('silver:contrast_stretch:InvalidBatch', ...
             'Cell input must be nonempty and contain images without nested cells.');
    endif
    result = cell (size (image));
    info = cell (size (image));
    for k = 1:numel (image)
      try
        [result{k}, info{k}] = silver.contrast_stretch (image{k}, r_points, ...
                                                        s_points, varargin{:});
      catch err
        err.message = sprintf ('Image cell %d (batch size %s): %s', ...
                               k, mat2str (size (image)), err.message);
        rethrow (err);
      end_try_catch
    endfor
    return;
  endif
  % -----------------------------------------------------------------------

  % 3. Configuration -------------------------------------------------------
  % Weights and InputRange are not validated here: rgb_to_grey owns their
  % contract and reports violations under its own identifiers.
  parser = inputParser ();
  parser.FunctionName = 'silver.contrast_stretch';
  parser.PartialMatching = false;
  parser.StructExpand = false;
  is_flag = @(x) islogical (x) && isscalar (x);
  addParameter (parser, 'KeepColor', false, is_flag);
  addParameter (parser, 'Weights', [0.299, 0.587, 0.114]);
  addParameter (parser, 'InputRange', []);
  addParameter (parser, 'Round', false, is_flag);
  addParameter (parser, 'Normalize', false, is_flag);
  addParameter (parser, 'Verbose', false, is_flag);
  parse (parser, varargin{:});
  opt = parser.Results;
  % -----------------------------------------------------------------------

  % 4. Source intensities -----------------------------------------------------
  % rgb_to_grey validates class, shape, finiteness, and the declared scale,
  % and returns the limits it settled on. Its Round option is not used: r is
  % kept exact and only the output level is rounded, at the end.
  [source, grey_info] = silver.rgb_to_grey (image, 'Weights', opt.Weights, ...
                                            'InputRange', opt.InputRange);
  limits = grey_info.InputRange;
  if (opt.KeepColor)
    if (! grey_info.ConvertedRGB)
      error ('silver:contrast_stretch:ExpectedRGB', ...
             'KeepColor requires RGB input; received size %s.', mat2str (size (image)));
    endif
    source = double (image);
  endif
  % -----------------------------------------------------------------------

  % 5. Control-point validators -----------------------------------------------
  % Points outside the scale are almost always a unit mismatch, e.g. [105, 140]
  % given for a double image in [0, 1]; they are rejected rather than clipped.
  validateattributes (r_points, {'numeric'}, ...
                      {'real', 'finite', 'vector', 'numel', 2}, ...
                      'silver.contrast_stretch', 'r_points');
  validateattributes (s_points, {'numeric'}, ...
                      {'real', 'finite', 'vector', 'numel', 2}, ...
                      'silver.contrast_stretch', 's_points');
  r = double (r_points(:)');
  s = double (s_points(:)');
  if (r(1) > r(2) || r(1) < limits(1) || r(2) > limits(2))
    error ('silver:contrast_stretch:InvalidPoints', ...
           'r_points=%s must satisfy %g <= r1 <= r2 <= %g (declared scale of class %s).', ...
           mat2str (r, 17), limits(1), limits(2), class (image));
  endif
  if (s(1) > s(2) || s(1) < limits(1) || s(2) > limits(2))
    error ('silver:contrast_stretch:InvalidPoints', ...
           's_points=%s must satisfy %g <= s1 <= s2 <= %g (declared scale of class %s).', ...
           mat2str (s, 17), limits(1), limits(2), class (image));
  endif
  % -----------------------------------------------------------------------

  % 6. Slopes and intercepts --------------------------------------------------
  % A segment of zero width has no slope: the first when r1 = L, the second
  % when r1 = r2 (threshold), the third when r2 = U. It stays NaN.
  x = [limits(1), r, limits(2)];
  y = [limits(1), s, limits(2)];
  slopes = nan (1, 3);
  intercepts = nan (1, 3);
  for k = 1:3
    if (x(k+1) > x(k))
      slopes(k) = (y(k+1) - y(k)) / (x(k+1) - x(k));
      intercepts(k) = y(k) - slopes(k) * x(k);
    endif
  endfor
  % -----------------------------------------------------------------------

  % 7. Main: piecewise linear transform ---------------------------------------
  % Each mask is one row of T(r). When r1 = L or r1 = r2 the corresponding mask
  % is empty, so its NaN slope is never used.
  first = source < r(1);
  second = (source >= r(1)) & (source < r(2));
  third = source >= r(2);
  result = zeros (size (source));
  result(first) = slopes(1) * source(first) + intercepts(1);
  result(second) = slopes(2) * source(second) + intercepts(2);
  if (r(2) < limits(2))
    result(third) = slopes(3) * source(third) + intercepts(3);
  else
    % With r2 = U the third row holds the single level r = U, whose output is
    % the control point itself.
    result(third) = s(2);
  endif
  % Every output lies in [L, U] by construction; this removes only the
  % rounding error of the weighted sum and of m*r + b.
  result = min (max (result, limits(1)), limits(2));
  if (opt.Round)
    result = min (max (round (result), limits(1)), limits(2));
  endif
  % -----------------------------------------------------------------------

  % 8. Optional normalization ---------------------------------------------------
  % Done last so T is evaluated in the scale in which the points were given.
  if (opt.Normalize)
    result = (result - limits(1)) / (limits(2) - limits(1));
  endif
  % -----------------------------------------------------------------------

  % 9. Metadata and diagnostics --------------------------------------------
  info = struct ('InputClass', class (image), 'InputSize', size (image), ...
                 'InputRange', limits, 'RPoints', r, 'SPoints', s, ...
                 'Slopes', slopes, 'Intercepts', intercepts, ...
                 'KeepColor', opt.KeepColor, 'Weights', grey_info.Weights, ...
                 'Rounded', opt.Round, 'Normalized', opt.Normalize, ...
                 'ObservedSourceRange', [min(source(:)), max(source(:))], ...
                 'OutputSize', size (result), ...
                 'ObservedOutputRange', [min(result(:)), max(result(:))]);
  if (opt.Verbose)
    fprintf (['silver.contrast_stretch: input=%s size=%s declared=%s r=%s s=%s ', ...
              'slopes=%s intercepts=%s color=%d round=%d normalize=%d ', ...
              'observed=%s output=double size=%s observed=%s\n'], ...
             info.InputClass, mat2str (info.InputSize), mat2str (limits, 17), ...
             mat2str (r, 17), mat2str (s, 17), mat2str (slopes, 5), ...
             mat2str (intercepts, 5), opt.KeepColor, opt.Round, opt.Normalize, ...
             mat2str (info.ObservedSourceRange, 5), mat2str (info.OutputSize), ...
             mat2str (info.ObservedOutputRange, 5));
  endif
  % -----------------------------------------------------------------------
endfunction
