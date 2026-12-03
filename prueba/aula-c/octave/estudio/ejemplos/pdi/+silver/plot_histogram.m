function [counts, centers, info] = plot_histogram (image, varargin)
  % PLOT_HISTOGRAM Count and draw the levels of a grey or RGB image.
  %
  % Usage:
  %   silver.plot_histogram (image)
  %   [counts, centers, info] = silver.plot_histogram (image, name, value, ...)
  %
  % Input:
  %   image     Nonempty, full, real, finite M-by-N or M-by-N-by-3 array: uint8,
  %             uint16, single, double, or logical. RGB has C = 3 channels and
  %             grey has C = 1.
  %
  % Options (complete names, case insensitive):
  %   Mode      'separate' (default): one histogram per RGB channel.
  %             'grouped': one histogram with three bars per bin, one per color.
  %             Both modes give the same single histogram for a grey image.
  %   Range     [] (default): [min, max] of each channel; in grouped mode,
  %             [min, max] of the three channels together, since they share bins.
  %             [lower, upper], lower < upper: same limits for every channel.
  %             C-by-2: one [lower, upper] per channel (separate mode only).
  %             The scale is that of the input. Both limits are included, and
  %             pixels outside are not counted; info.Excluded reports them.
  %   NumBins   Positive integer. Default []: one bin per integer level when the
  %             channels hold only integers and there are at most 256 levels;
  %             otherwise, 256 bins of equal width.
  %   Probability Logical scalar. Default false. Return and draw the probability
  %             of occurrence p_k = n_k / n instead of the pixel count n_k, where
  %             n = M*N is the number of pixels of the image (of each channel).
  %             The p_k of a channel add up to 1 when Range excludes no pixel.
  %   Axes      Handles of existing axes, one per histogram. Default []: draw in
  %             a new figure. The contents of the given axes are replaced.
  %   FigureName  Name of the new figure. Default: 'Histogram'.
  %   FontSize  Positive finite scalar, in points. Default: 10.
  %   Visible   Logical scalar. Visibility of the new figure. Default: true.
  %
  % Outputs:
  %   counts    Pixels per bin, or p_k when Probability=true: 1-by-B for grey, 3-by-B for grouped RGB, and a
  %             1-by-3 cell of row vectors for separate RGB, where the number of
  %             bins may change with the channel.
  %   centers   Bin centers, 1-by-B, or a 1-by-3 cell for separate RGB.
  %   info      Mode, effective Range, Edges, and Excluded per channel, and the
  %             figure, axes, and bar handles.
  %
  % Bins:
  %   One bin per level: edges at k - 1/2 and k + 1/2 for each integer k in Range.
  %   Equal width: edges linspace (lower, upper, NumBins + 1). A bin includes its
  %   left edge; the last bin includes both. For integer data, a width that is
  %   not a whole number gives bins that hold different numbers of levels.
  %   A constant channel with default Range gets a single bin, one unit wide.
  %
  % Examples:
  %   silver.plot_histogram (rgb);
  %   silver.plot_histogram (rgb, 'Mode', 'grouped', 'NumBins', 32);
  %   counts = silver.plot_histogram (grey, 'Range', [0, 255]);
  %   p = silver.plot_histogram (grey, 'Probability', true);
  %   silver.plot_histogram (rgb, 'Range', [0, 255; 20, 200; 50, 150]);
  %
  % See also: silver.plot_images, silver.contrast_stretch, bar.

  % 1. Image validators -----------------------------------------------------
  if (nargin () < 1)
    print_usage ();
  endif
  validateattributes (image, {'uint8', 'uint16', 'single', 'double', 'logical'}, ...
                      {'nonempty', 'nonsparse', 'real', 'finite'}, ...
                      'silver.plot_histogram', 'image');
  if (! (ismatrix (image) || (ndims (image) == 3 && size (image, 3) == 3)))
    error ('silver:plot_histogram:InvalidShape', ...
           'Expected M-by-N or M-by-N-by-3 input; received size %s.', ...
           mat2str (size (image)));
  endif
  channels = size (image, 3);
  % -----------------------------------------------------------------------

  % 2. Configuration --------------------------------------------------------
  parser = inputParser ();
  parser.FunctionName = 'silver.plot_histogram';
  parser.PartialMatching = false;
  parser.StructExpand = false;
  is_text = @(x) ischar (x) && (isrow (x) || isempty (x));
  addParameter (parser, 'Mode', 'separate', ...
                @(x) ischar (x) && any (strcmpi (x, {'separate', 'grouped'})));
  addParameter (parser, 'Range', []);
  addParameter (parser, 'NumBins', [], ...
                @(x) isempty (x) || (isnumeric (x) && isreal (x) && isscalar (x) ...
                                     && isfinite (x) && x >= 1 && x == fix (x)));
  addParameter (parser, 'Probability', false, @(x) islogical (x) && isscalar (x));
  addParameter (parser, 'Axes', [], @(x) isempty (x) || all (isaxes (x(:))));
  addParameter (parser, 'FigureName', 'Histogram', is_text);
  addParameter (parser, 'FontSize', 10, ...
                @(x) isnumeric (x) && isreal (x) && isscalar (x) && isfinite (x) && x > 0);
  addParameter (parser, 'Visible', true, @(x) islogical (x) && isscalar (x));
  parse (parser, varargin{:});
  opt = parser.Results;
  grouped = channels == 3 && strcmpi (opt.Mode, 'grouped');
  % Grouped channels share one axes; otherwise there is one per channel.
  num_axes = channels;
  if (grouped)
    num_axes = 1;
  endif
  if (! isempty (opt.Axes) && numel (opt.Axes) != num_axes)
    error ('silver:plot_histogram:InvalidAxes', ...
           'Axes must hold %d handle(s); received %d.', num_axes, numel (opt.Axes));
  endif
  % -----------------------------------------------------------------------

  % 3. Range of each channel ------------------------------------------------
  % One column per channel. double avoids integer saturation at the edges.
  data = reshape (double (image), [], channels);
  % Rescaled levels such as 255*(k/255) may differ from k by rounding error,
  % which would move them across a bin edge; they are returned to the integer.
  nearest = round (data);
  rounding = nearest != 0 & abs (data - nearest) < 1e-9;
  data(rounding) = nearest(rounding);
  if (isempty (opt.Range))
    limits = [min(data, [], 1)', max(data, [], 1)'];
    if (grouped)
      limits = repmat ([min(limits(:,1)), max(limits(:,2))], channels, 1);
    endif
  else
    limits = opt.Range;
    if (! isnumeric (limits) || ! isreal (limits) || any (! isfinite (limits(:))) ...
        || ! ismatrix (limits) || ! (numel (limits) == 2 ...
                                     || isequal (size (limits), [channels, 2])))
      error ('silver:plot_histogram:InvalidRange', ...
             'Range must be [lower, upper] or one finite row per channel (%d-by-2).', ...
             channels);
    endif
    limits = double (limits);
    if (numel (limits) == 2)
      limits = repmat (reshape (limits, 1, 2), channels, 1);
    elseif (grouped && any (any (diff (limits, 1, 1) != 0)))
      error ('silver:plot_histogram:InvalidRange', ...
             'Grouped mode needs the same Range for the three channels.');
    endif
    if (any (limits(:,1) >= limits(:,2)))
      error ('silver:plot_histogram:InvalidRange', 'Range must satisfy lower < upper.');
    endif
  endif
  % -----------------------------------------------------------------------

  % 4. Bin edges ------------------------------------------------------------
  edges = cell (1, channels);
  for c = 1:channels
    lower = limits(c,1);
    upper = limits(c,2);
    % In grouped mode the bins are shared, so the three channels decide them.
    if (grouped)
      values = data(:);
    else
      values = data(:,c);
    endif
    levels = floor (upper) - ceil (lower) + 1;
    if (isempty (opt.NumBins) && levels >= 1 && levels <= 256 ...
        && all (values == fix (values)))
      edges{c} = (ceil (lower):floor (upper) + 1) - 0.5;
    elseif (lower == upper)
      edges{c} = [lower - 0.5, upper + 0.5];
    else
      num_bins = opt.NumBins;
      if (isempty (num_bins))
        num_bins = 256;
      endif
      edges{c} = linspace (lower, upper, double (num_bins) + 1);
    endif
  endfor
  % -----------------------------------------------------------------------

  % 5. Main: count the pixels -------------------------------------------------
  counts = cell (1, channels);
  centers = cell (1, channels);
  excluded = zeros (1, channels);
  for c = 1:channels
    num_bins = numel (edges{c}) - 1;
    inside = data(data(:,c) >= limits(c,1) & data(:,c) <= limits(c,2), c);
    % lookup returns the bin whose left edge is the last one <= value; the
    % value equal to the last edge belongs to the last bin.
    index = min (lookup (edges{c}, inside), num_bins);
    counts{c} = accumarray (index(:), 1, [num_bins, 1])';
    if (opt.Probability)
      counts{c} /= rows (data);
    endif
    centers{c} = (edges{c}(1:end-1) + edges{c}(2:end)) / 2;
    excluded(c) = rows (data) - numel (inside);
  endfor
  % -----------------------------------------------------------------------

  % 6. Display ----------------------------------------------------------------
  label = 'Pixels';
  if (opt.Probability)
    label = 'Probability';
  endif
  names = {'Red', 'Green', 'Blue'};
  colors = [0.85, 0.15, 0.15; 0.15, 0.65, 0.20; 0.15, 0.35, 0.85];
  if (channels == 1)
    names = {'Histogram'};
    colors = [0.5, 0.5, 0.5];
  endif
  fig = [];
  ax = reshape (opt.Axes, 1, []);
  bars = [];
  try
    if (isempty (ax))
      visibility = 'on';
      if (! opt.Visible)
        visibility = 'off';
      endif
      fig = figure ('Name', opt.FigureName, 'NumberTitle', 'off', ...
                    'Color', [1,1,1], 'Visible', visibility, ...
                    'Position', [80, 80, 600, 240 + 200 * num_axes]);
      for k = 1:num_axes
        ax(k) = subplot (num_axes, 1, k, 'Parent', fig);
      endfor
    endif
    for k = 1:num_axes
      if (grouped)
        heights = vertcat (counts{:})';
        % A matrix with a single row would be drawn as one series, so the
        % single shared bin is completed with an empty one.
        x = centers{1}(:);
        if (rows (heights) == 1)
          heights(2,:) = 0;
          x(2) = x(1) + diff (edges{1});
        endif
        bars = bar (ax(k), x, heights, 'grouped');
        for c = 1:channels
          set (bars(c), 'FaceColor', colors(c,:), 'EdgeColor', 'none');
        endfor
        title (ax(k), 'Red, green, and blue', 'FontSize', opt.FontSize);
      else
        bars(k) = bar (ax(k), centers{k}, counts{k}, 1, ...
                       'FaceColor', colors(k,:), 'EdgeColor', 'none');
        title (ax(k), names{k}, 'FontSize', opt.FontSize);
      endif
      xlim (ax(k), edges{k}([1, end]));
      ylabel (ax(k), label);
      if (k == num_axes)
        xlabel (ax(k), 'Level');
      endif
    endfor
  catch err
    % Close only the figure created by this call.
    if (! isempty (fig) && ishghandle (fig))
      close (fig);
    endif
    rethrow (err);
  end_try_catch
  % -----------------------------------------------------------------------

  % 7. Outputs ----------------------------------------------------------------
  mode = 'separate';
  if (grouped)
    mode = 'grouped';
  endif
  info = struct ('Mode', mode, 'Range', limits, 'Edges', {edges}, ...
                 'Excluded', excluded, 'Figure', fig, 'Axes', ax, 'Bars', bars);
  if (channels == 1)
    counts = counts{1};
    centers = centers{1};
  elseif (grouped)
    counts = vertcat (counts{:});
    centers = centers{1};
  endif
  % -----------------------------------------------------------------------
endfunction
