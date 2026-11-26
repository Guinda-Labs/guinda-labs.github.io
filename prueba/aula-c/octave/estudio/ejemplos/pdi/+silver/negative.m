function [result, info] = negative (image, varargin)
  % NEGATIVE Reflect image intensities about the declared range midpoint.
  %
  % Usage:
  %   result = silver.negative (image)
  %   [result, info] = silver.negative (image, name, value, ...)

  % 1. Call validator -------------------------------------------------------
  % Check argument availability before referencing image; Octave permits a
  % function call with fewer arguments than appear in its declaration.
  if (nargin () < 1)
    print_usage ();
  endif
  % -----------------------------------------------------------------------

  % 2. Batch dispatch -------------------------------------------------------
  % Dispatch cells before numeric validation. A cell stores image arrays; it
  % is not itself an intensity array.
  if (iscell (image))
    if (isempty (image) || any (cellfun (@iscell, image(:))))
      error ('silver:negative:InvalidBatch', ...
             'Cell input must be nonempty and contain images without nested cells.');
    endif
    result = cell (size (image));
    info = cell (size (image));
    for k = 1:numel (image)
      try
        [result{k}, info{k}] = silver.negative (image{k}, varargin{:});
      catch err
        % Keep the original error identifier and stack while locating the
        % offending element in the caller's collection.
        err.message = sprintf ('Image cell %d (batch size %s): %s', ...
                               k, mat2str (size (image)), err.message);
        rethrow (err);
      end_try_catch
    endfor
    return;
  endif
  % -----------------------------------------------------------------------

  % 3. Single-image validators ---------------------------------------------
  % Reject unsupported dimensions. Finite real intensities are required
  % for the affine reflection and its diagnostic extrema to be meaningful.
  validateattributes (image, {'uint8', 'uint16', 'single', 'double', 'logical'}, ...
                      {'nonempty', 'nonsparse', 'real', 'finite'}, ...
                      'silver.negative', 'image');
  is_rgb = ndims (image) == 3 && size (image, 3) == 3;
  if (! ismatrix (image) && ! is_rgb)
    error ('silver:negative:InvalidShape', ...
           'Expected M-by-N or M-by-N-by-3 input; received %s.', mat2str (size (image)));
  endif

  % -----------------------------------------------------------------------

  % 4. Configuration -------------------------------------------------------
  % Require explicit option names and logical flags to expose caller mistakes.
  parser = inputParser ();
  parser.FunctionName = 'silver.negative';
  parser.PartialMatching = false;
  parser.StructExpand = false;
  is_flag = @(x) islogical (x) && isscalar (x);
  addParameter (parser, 'Channel', []);
  addParameter (parser, 'InputRange', []);
  addParameter (parser, 'Normalize', false, is_flag);
  addParameter (parser, 'Verbose', false, is_flag);
  parse (parser, varargin{:});
  opt = parser.Results;

  % -----------------------------------------------------------------------

  % 5. Intensity-scale validators ------------------------------------------
  % Use the declared encoding range so the same physical acquisition scale
  % receives the same transform across images, including dark specimens.
  limits = opt.InputRange;
  if (isempty (limits))
    upper = 1;
    if (isinteger (image)), upper = double (intmax (class (image))); endif
    limits = [0, upper];
  endif
  validateattributes (limits, {'numeric'}, ...
                      {'real', 'finite', 'vector', 'numel', 2}, ...
                      'silver.negative', 'InputRange');
  limits = double (limits(:)');
  width = limits(2) - limits(1);
  if (width <= 0 || ! isfinite (width) || ...
      (isinteger (image) && (limits(1) < 0 ...
       || limits(2) > double (intmax (class (image))))))
    error ('silver:negative:InvalidRange', ...
           'InputRange=%s must have finite positive width and fit input class %s.', ...
           mat2str (limits, 17), class (image));
  endif
  % No clipping is allowed in the numerical transform. Out-of-range samples
  % indicate a mismatch between the declared scale and the supplied data.
  observed = double ([min(image(:)), max(image(:))]);
  if (observed(1) < limits(1) || observed(2) > limits(2))
    error ('silver:negative:OutOfRange', ...
           'Input class=%s size=%s observed=%s exceeds InputRange=%s.', ...
           class (image), mat2str (size (image)), ...
           mat2str (observed, 17), mat2str (limits, 17));
  endif
  % -----------------------------------------------------------------------

  % 6. Channel selection and working precision ------------------------------
  % Channel selects a 2-D plane. An RGB image with two channels set to zero
  % remains an RGB input and follows the whole-image path below.
  % Double arithmetic avoids integer saturation in the reflection formula.
  if (! isempty (opt.Channel))
    validateattributes (opt.Channel, {'numeric'}, ...
                        {'real', 'finite', 'scalar', 'integer', '>=', 1, '<=', 3});
    if (! is_rgb)
      error ('silver:negative:ExpectedRGB', 'Channel selection requires RGB input.');
    endif
    data = double (image(:,:,opt.Channel));
  else
    data = double (image);
  endif

  % -----------------------------------------------------------------------

  % 7. Main: intensity reflection ------------------------------------------
  if (opt.Normalize)
    result = 1 - (data - limits(1)) / width;
  else
    % This ordering avoids forming lower+upper, which can overflow.
    result = limits(1) + (limits(2) - data);
  endif
  % -----------------------------------------------------------------------

  % 8. Metadata and diagnostics --------------------------------------------
  % Preserve enough context to distinguish encoding, selection, and numerical
  % output when this transform is part of a longer experimental pipeline.
  info = struct ('InputClass', class (image), 'InputSize', size (image), ...
                 'InputRange', limits, 'ObservedInputRange', observed, ...
                 'Channel', opt.Channel, 'Normalized', opt.Normalize, ...
                 'OutputSize', size (result), ...
                 'ObservedOutputRange', [min(result(:)), max(result(:))]);
  if (opt.Verbose)
    fprintf (['silver.negative: input=%s size=%s observed=%s declared=%s ', ...
              'channel=%s normalize=%d output=double size=%s observed=%s\n'], ...
             info.InputClass, mat2str (info.InputSize), mat2str (observed, 17), ...
             mat2str (limits, 17), mat2str (opt.Channel), opt.Normalize, ...
             mat2str (info.OutputSize), mat2str (info.ObservedOutputRange, 17));
  endif
  % -----------------------------------------------------------------------
endfunction
