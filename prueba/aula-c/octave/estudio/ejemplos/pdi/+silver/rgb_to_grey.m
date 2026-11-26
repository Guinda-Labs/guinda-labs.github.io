function [grey, info] = rgb_to_grey (image, varargin)
  % RGB_TO_GREY Convert RGB or grayscale intensity data to double.
  %
  % Syntax:
  %   grey = silver.rgb_to_grey (image)
  %   [grey, info] = silver.rgb_to_grey (image, name, value, ...)
  %
  % Input:
  %   image       Nonempty, real, finite M-by-N or M-by-N-by-3 array.
  %               Supported classes: uint8, uint16, single, double, logical.
  %               A 2-D array is interpreted as grayscale intensity data,
  %               never as an indexed image or a scientific data volume.
  %
  % Name-value options (complete names required, case insensitive):
  %   Weights     Nonnegative RGB weights summing to one within 1e-12.
  %               Default: [0.299, 0.587, 0.114].
  %   InputRange  Declared intensity limits [lower, upper]. Default: []:
  %               uint8 -> [0,255], uint16 -> [0,65535], others -> [0,1].
  %               Explicit limits must fit the unsigned integer input class.
  %   Normalize   Logical scalar. Map the declared range to [0,1].
  %               Default: false; preserve the input intensity scale.
  %   Round       Logical scalar. Round in the input intensity scale BEFORE
  %               normalization. Default: false. Requires integer-valued
  %               InputRange endpoints and a range width of at least one.
  %   Verbose     Logical scalar. Print processing metadata. Default: false.
  %
  % Output:
  %   grey        M-by-N double array. Grayscale input is passed through
  %               numerically, then optional rounding/normalization applies.
  %   info        Metadata describing input, options, and observed ranges.
  %
  % Method:
  %   For each RGB pixel, g = wR*R + wG*G + wB*B. Nonnegative weights
  %   summing to one preserve the declared range and neutral pixels.
  %   Normalization uses (g - lower)/(upper - lower); it does not estimate
  %   limits from observed extrema or perform contrast enhancement.
  %
  % Examples:
  %   rgb = imread ('specimen.png');
  %   grey = silver.rgb_to_grey (rgb, 'Normalize', true);
  %   imshow (grey);
  %   grey = silver.rgb_to_grey (rgb, 'Round', true);
  %   green = silver.rgb_to_grey (rgb, 'Weights', [0, 1, 0]);
  %
  % Relation to other functions:
  %   silver.level_slice calls this function to obtain the intensity that
  %   decides which pixels belong to a range. The color planes themselves
  %   are not altered here; level_slice applies the resulting mask to them
  %   when KeepColor=true. level_slice requests the projection in the native
  %   scale, where its range is declared, and normalizes only its own output.
  %
  % See also: rgb2gray, double, imread, imshow, inputParser, silver.level_slice.

  % 1. Input validators -----------------------------------------------------
  % Validate the representation before indexing channels or taking extrema.
  % A stack or RGBA image must not be mistaken for a three-channel RGB image.
  if (nargin < 1)
    error ('silver:rgb_to_grey:MissingImage', ...
           'An RGB or grayscale intensity array is required.');
  endif
  if (! any (strcmp (class (image), ...
                     {'uint8', 'uint16', 'single', 'double', 'logical'})))
    error ('silver:rgb_to_grey:InvalidType', ...
           'Unsupported input class: %s.', class (image));
  endif
  if (isempty (image) || ! isreal (image) || issparse (image) ...
      || any (! isfinite (image(:))))
    error ('silver:rgb_to_grey:InvalidData', ...
           'Input must be nonempty, full, real, and finite.');
  endif
  if (! (ismatrix (image) || (ndims (image) == 3 && size (image, 3) == 3)))
    error ('silver:rgb_to_grey:InvalidShape', ...
           'Expected M-by-N or M-by-N-by-3 input; received size %s.', ...
           mat2str (size (image)));
  endif

  % -----------------------------------------------------------------------

  % 2. Configuration -------------------------------------------------------
  % Complete parameter names prevent an abbreviated option from changing its
  % meaning when another option is added to the interface.
  parser = inputParser ();
  parser.FunctionName = 'silver.rgb_to_grey';
  parser.PartialMatching = false;
  parser.StructExpand = false;
  addParameter (parser, 'Weights', [0.299, 0.587, 0.114]);
  addParameter (parser, 'InputRange', []);
  is_flag = @(value) islogical (value) && isscalar (value);
  addParameter (parser, 'Normalize', false, is_flag);
  addParameter (parser, 'Round', false, is_flag);
  addParameter (parser, 'Verbose', false, is_flag);
  parse (parser, varargin{:});
  options = parser.Results;

  % -----------------------------------------------------------------------

  % 3. Projection validators -----------------------------------------------
  % A convex combination preserves neutral pixels and bounds. Negative or
  % unnormalized weights would no longer represent this conversion model.
  weights = options.Weights;
  if (! isnumeric (weights) || ! isreal (weights) || ! isvector (weights) ...
      || numel (weights) != 3 || any (! isfinite (weights(:))) ...
      || any (weights(:) < 0) || abs (sum (double (weights(:))) - 1) > 1e-12)
    error ('silver:rgb_to_grey:InvalidWeights', ...
           'Weights must be three finite nonnegative values summing to one.');
  endif
  weights = reshape (double (weights), 1, 3);
  % Remove residual sum error within the accepted floating-point tolerance.
  weights /= sum (weights);

  % -----------------------------------------------------------------------

  % 4. Intensity-scale validators ------------------------------------------
  % The storage class supplies an encoding range, not a measured contrast
  % range. Do not infer the encoding from the brightest pixel in one specimen.
  limits = options.InputRange;
  if (isempty (limits))
    if (isinteger (image))
      upper_limit = double (intmax (class (image)));
      limits = [0, upper_limit];
    else
      limits = [0, 1];
    endif
  endif
  if (! isnumeric (limits) || ! isreal (limits) || ! isvector (limits) ...
      || numel (limits) != 2 || any (! isfinite (limits(:))))
    error ('silver:rgb_to_grey:InvalidRange', ...
           'InputRange must contain two finite real numeric limits.');
  endif
  limits = reshape (double (limits), 1, 2);
  if (limits(1) >= limits(2) || ! isfinite (limits(2) - limits(1)))
    error ('silver:rgb_to_grey:InvalidRange', ...
           'InputRange must be increasing with a finite positive width.');
  endif
  if (isinteger (image) && (limits(1) < 0 ...
      || limits(2) > double (intmax (class (image)))))
    error ('silver:rgb_to_grey:InvalidRange', ...
           'InputRange exceeds the representable limits of %s.', class (image));
  endif
  % Reject inconsistent data before processing instead of silently clipping
  % measurements that could reveal an acquisition or normalization error.
  observed = double ([min(image(:)), max(image(:))]);
  if (observed(1) < limits(1) || observed(2) > limits(2))
    error ('silver:rgb_to_grey:OutOfRange', ...
           ['Input class=%s size=%s observed=%s exceeds InputRange=%s. ', ...
            'Declare the actual intensity scale explicitly.'], ...
           class (image), mat2str (size (image)), ...
           mat2str (observed, 17), mat2str (limits, 17));
  endif
  if (options.Round && (any (limits != fix (limits)) ...
      || limits(2) - limits(1) < 1))
    error ('silver:rgb_to_grey:InvalidRoundingRange', ...
           'Round requires integer range endpoints separated by at least one.');
  endif

  % -----------------------------------------------------------------------

  % 5. Main: grayscale projection ------------------------------------------
  % Convert before weighted arithmetic to avoid integer rounding or saturation
  % at intermediate operations. Existing grayscale data require no projection.
  data = double (image);
  converted = ! ismatrix (image);
  if (converted)
    grey = weights(1) * data(:,:,1) + weights(2) * data(:,:,2) ...
           + weights(3) * data(:,:,3);
  else
    grey = data;
  endif
  % Bound arithmetic roundoff without accepting out-of-range input data.
  grey = min (limits(2), max (limits(1), grey));
  % -----------------------------------------------------------------------

  % 6. Optional quantization and normalization ------------------------------
  % Quantization must precede normalization: one native intensity unit is not
  % one normalized unit. Reversing the order could produce a binary image.
  if (options.Round)
    grey = round (grey);
  endif
  if (options.Normalize)
    grey = (grey - limits(1)) / (limits(2) - limits(1));
  endif

  % -----------------------------------------------------------------------

  % 7. Metadata and diagnostics --------------------------------------------
  % Record declared and observed scales separately so a later analysis can
  % distinguish the processing contract from the actual sample intensities.
  info = struct ('InputClass', class (image), 'InputSize', size (image), ...
                 'InputRange', limits, 'ObservedInputRange', observed, ...
                 'Weights', weights, 'ConvertedRGB', converted, ...
                 'Normalized', options.Normalize, 'Rounded', options.Round, ...
                 'OutputClass', class (grey), 'OutputSize', size (grey), ...
                 'ObservedOutputRange', [min(grey(:)), max(grey(:))]);
  if (options.Verbose)
    fprintf (['silver.rgb_to_grey: input=%s size=%s observed=%s ', ...
              'declared=%s weights=%s rgb=%d round=%d normalize=%d ', ...
              'output=double size=%s observed=%s\n'], ...
             info.InputClass, mat2str (info.InputSize), ...
             mat2str (observed, 17), mat2str (limits, 17), ...
             mat2str (weights, 17), converted, options.Round, ...
             options.Normalize, mat2str (size (grey)), ...
             mat2str (info.ObservedOutputRange, 17));
  endif
  % -----------------------------------------------------------------------
endfunction
