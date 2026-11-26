function [image_points, info] = camera_project (world_points, varargin)
  % CAMERA_PROJECT Project world points onto the image plane of a gimbal camera.
  %
  % Usage:
  %   image_points = silver.camera_project (world_points)
  %   [image_points, info] = silver.camera_project (world_points, name, value, ...)
  %
  % Input:
  %   world_points  N-by-3 real finite array; each row is a global point [X, Y, Z].
  %
  % Options (complete names, case insensitive):
  %   Position   [X0, Y0, Z0], gimbal center in global coordinates. Default [0,0,0].
  %   Offset     [r1, r2, r3], gimbal center to image plane center. Default [0,0,0].
  %   Pan        theta in degrees, rotation about the global Z axis. Default 0.
  %   Tilt       alpha in degrees, rotation about the panned x axis. Default 0.
  %   Focal      lambda, positive focal length. Default 0.035.
  %   Verbose    Logical scalar. Default: false; prints camera and per-point data.
  %
  % Outputs:
  %   image_points  N-by-2 array [x, y] on the image plane, in the same length
  %                 unit as the inputs. Rows of hidden points (see below) are NaN.
  %   info          Camera parameters, Denominator (N-by-1), InFront (N-by-1
  %                 logical) and NumHidden.
  %
  % Model (Apuntes de PDI, Unidad I, eq. 14), with dX = X - X0, dY, dZ alike:
  %   D = -dX sin(theta) sin(alpha) + dY cos(theta) sin(alpha) - dZ cos(alpha) + r3 + lambda
  %   x = lambda (dX cos(theta) + dY sin(theta) - r1) / D
  %   y = lambda (dX sin(theta) cos(alpha) + dY cos(theta) cos(alpha) + dZ sin(alpha) - r2) / D
  %   With all parameters equal to zero, eq. 14 reduces to eqs. (3) and (4).
  %
  % Visibility:
  %   D = lambda - z_c, where z_c is the depth of the point along the optical
  %   axis. A real (inverted) image forms only when z_c > lambda, i.e. D < 0.
  %   For D >= 0 eq. 14 yields values that do not correspond to an imaged
  %   point; the corresponding rows are returned as NaN.
  %
  % Example:
  %   P = silver.camera_project ([0.5, 0.4, 0.8], 'Position', [0.5, 0.5, 2.5], ...
  %                              'Offset', [0.01, 0.01, 0.01], 'Pan', 50, ...
  %                              'Tilt', 220, 'Focal', 0.035);
  %   % P = [0.002493, -0.032583] (m)
  %
  % See also: silver.plot_images.

  % 1. Call validator -------------------------------------------------------
  if (nargin () < 1)
    print_usage ();
  endif
  % -----------------------------------------------------------------------

  % 2. Point validators -----------------------------------------------------
  % Row-wise storage preserves vertex indices used as edge references.
  validateattributes (world_points, {'numeric'}, ...
                      {'nonempty', 'real', 'finite', '2d', 'ncols', 3}, ...
                      'silver.camera_project', 'world_points');
  world_points = double (world_points);
  % -----------------------------------------------------------------------

  % 3. Configuration -------------------------------------------------------
  % Require explicit option names so that an unrecognized camera parameter is
  % rejected rather than replaced by its default.
  parser = inputParser ();
  parser.FunctionName = 'silver.camera_project';
  parser.PartialMatching = false;
  parser.StructExpand = false;
  is_flag = @(x) islogical (x) && isscalar (x);
  is_vec3 = @(x) isnumeric (x) && isreal (x) && numel (x) == 3 && all (isfinite (x(:)));
  is_scalar = @(x) isnumeric (x) && isreal (x) && isscalar (x) && isfinite (x);
  addParameter (parser, 'Position', [0, 0, 0], is_vec3);
  addParameter (parser, 'Offset', [0, 0, 0], is_vec3);
  addParameter (parser, 'Pan', 0, is_scalar);
  addParameter (parser, 'Tilt', 0, is_scalar);
  addParameter (parser, 'Focal', 0.035, @(x) is_scalar (x) && x > 0);
  addParameter (parser, 'Verbose', false, is_flag);
  parse (parser, varargin{:});
  opt = parser.Results;
  position = double (opt.Position(:)');
  offset = double (opt.Offset(:)');
  lambda = double (opt.Focal);
  % -----------------------------------------------------------------------

  % 4. Main: equation 14 ----------------------------------------------------
  % Degree-based trigonometric functions are exact at multiples of 90 degrees;
  % the reduced case alpha = theta = 0 therefore reproduces eqs. (3) and (4).
  st = sind (opt.Pan);
  ct = cosd (opt.Pan);
  sa = sind (opt.Tilt);
  ca = cosd (opt.Tilt);
  delta = world_points - position;
  dX = delta(:,1);
  dY = delta(:,2);
  dZ = delta(:,3);
  numerator_x = dX * ct + dY * st - offset(1);
  numerator_y = dX * st * ca + dY * ct * ca + dZ * sa - offset(2);
  denominator = -dX * st * sa + dY * ct * sa - dZ * ca + offset(3) + lambda;
  image_points = lambda * [numerator_x, numerator_y] ./ denominator;
  % -----------------------------------------------------------------------

  % 5. Visibility ------------------------------------------------------------
  % Points with D >= 0 have no image; NaN interrupts any segment that uses them.
  in_front = denominator < 0;
  image_points(! in_front, :) = NaN;
  num_hidden = sum (! in_front);
  if (num_hidden > 0)
    warning ('silver:camera_project:BehindLens', ...
             '%d of %d points are not in front of the lens (D >= 0); returned as NaN.', ...
             num_hidden, rows (world_points));
  endif
  % -----------------------------------------------------------------------

  % 6. Metadata and diagnostics --------------------------------------------
  % Retain D for verification of the sign convention against manual results.
  info = struct ('Position', position, 'Offset', offset, 'Pan', opt.Pan, ...
                 'Tilt', opt.Tilt, 'Focal', lambda, ...
                 'Denominator', denominator, 'InFront', in_front, ...
                 'NumHidden', num_hidden);
  if (opt.Verbose)
    fprintf (['silver.camera_project: position=%s offset=%s pan=%g tilt=%g ', ...
              'focal=%g points=%d hidden=%d\n'], ...
             mat2str (position, 6), mat2str (offset, 6), opt.Pan, opt.Tilt, ...
             lambda, rows (world_points), num_hidden);
    for k = 1:rows (world_points)
      fprintf ('  %s -> x=%+.6f y=%+.6f D=%+.6f\n', ...
               mat2str (world_points(k,:), 6), image_points(k,1), ...
               image_points(k,2), denominator(k));
    endfor
  endif
  % -----------------------------------------------------------------------
endfunction
