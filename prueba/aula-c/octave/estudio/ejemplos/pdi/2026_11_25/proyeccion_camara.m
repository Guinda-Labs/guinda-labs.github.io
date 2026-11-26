% PROYECCION_CAMARA Image of a rectangular prism formed by a gimbal camera.
%
% Input:
%   A form requests X0, Y0, Z0, r1, r2, r3, theta, alpha and lambda. Fields
%   are initialized with the values of section 1; cancelling ends the script.
%   The form requires the qt toolkit or a plotly front end that renders
%   uicontrol objects; with FLTK the values of section 1 are used directly.
%
% Coordinates and units:
%   Global coordinates [X, Y, Z] and image coordinates [x, y] are in meters;
%   the display reports image coordinates in millimeters. Angles are degrees.
%
% Model:
%   Each vertex is projected with eq. 14 (silver.camera_project). The image
%   of a straight edge under central projection is a straight segment, so the
%   prism image is obtained by joining the projected vertices along the twelve
%   edges of the solid. Hidden-edge removal is not performed.
%
% Verification:
%   --test compares the eight vertices against the manual results for the two
%   camera configurations of the class example, checks the reduction of eq. 14
%   to eqs. (3) and (4), and checks the treatment of points behind the lens.
%
% Script marker: permits local function definitions before the entry point.
1;

% 1. Configuration ----------------------------------------------------------
function [camera, prism] = parameters ()
  % PARAMETERS Return the initial camera and the prism used by the display.
  % Field names coincide with the options of silver.camera_project.

  camera.Position = [0.5, 0.5, 2.5];      % [X0, Y0, Z0], m
  camera.Offset = [0.01, 0.01, 0.01];     % [r1, r2, r3], m
  camera.Pan = 50;                        % theta, deg
  camera.Tilt = 220;                      % alpha, deg
  camera.Focal = 0.035;                   % lambda, m

  prism.lower = [0.5, 0.4, 0.0];          % [X, Y, Z] minima, m
  prism.upper = [0.7, 0.6, 0.8];          % [X, Y, Z] maxima, m
endfunction

function camera = request_camera (camera)
  % REQUEST_CAMERA Request the camera attributes through a form.
  % Returns [] if the form is closed or cancelled. The form is built from
  % uicontrol objects; inputdlg is unavailable when Octave runs without its
  % desktop interface. Invalid entries are reported in the form itself.

  labels = {'X0 (m)', 'Y0 (m)', 'Z0 (m)', 'r1 (m)', 'r2 (m)', 'r3 (m)', ...
            'θ (°)', 'α (°)', 'λ (m)'};
  values = [camera.Position, camera.Offset, camera.Pan, camera.Tilt, camera.Focal];
  n = numel (labels);
  row = 30;
  height = n * row + 90;

  % String callbacks are evaluated in the base workspace and reference the
  % form through gcbf; the outcome is stored as application data.
  accept = 'setappdata (gcbf, "action", "accept"); uiresume (gcbf);';
  cancel = 'setappdata (gcbf, "action", "cancel"); uiresume (gcbf);';
  fig = figure ('Name', 'Cámara', 'NumberTitle', 'off', 'MenuBar', 'none', ...
                'ToolBar', 'none', 'Position', [300, 300, 260, height], ...
                'CloseRequestFcn', cancel);
  edits = zeros (n, 1);
  for k = 1:n
    y = height - 20 - k * row;
    uicontrol (fig, 'Style', 'text', 'String', labels{k}, 'Units', 'pixels', ...
               'Position', [15, y, 70, 22], 'HorizontalAlignment', 'left');
    edits(k) = uicontrol (fig, 'Style', 'edit', 'String', sprintf ('%.10g', values(k)), ...
                          'Units', 'pixels', 'Position', [90, y, 155, 24], ...
                          'BackgroundColor', [1, 1, 1], 'HorizontalAlignment', 'left');
  endfor
  status = uicontrol (fig, 'Style', 'text', 'String', '', 'Units', 'pixels', ...
                      'Position', [15, 45, 230, 22], 'ForegroundColor', [0.7, 0, 0], ...
                      'HorizontalAlignment', 'left');
  uicontrol (fig, 'Style', 'pushbutton', 'String', 'Aceptar', 'Units', 'pixels', ...
             'Position', [15, 12, 110, 28], 'Callback', accept);
  uicontrol (fig, 'Style', 'pushbutton', 'String', 'Cancelar', 'Units', 'pixels', ...
             'Position', [135, 12, 110, 28], 'Callback', cancel);

  while (true)
    setappdata (fig, 'action', '');
    uiwait (fig);
    if (! ishghandle (fig) || ! strcmp (getappdata (fig, 'action'), 'accept'))
      if (ishghandle (fig)), delete (fig); endif
      camera = [];
      return;
    endif
    % str2double yields NaN for any entry that is not a single real number.
    values = str2double (get (edits, 'String'))';
    if (all (isfinite (values)) && values(n) > 0)
      break;
    endif
    set (status, 'String', 'Valores reales finitos; λ > 0.');
  endwhile
  delete (fig);
  camera.Position = values(1:3);
  camera.Offset = values(4:6);
  camera.Pan = values(7);
  camera.Tilt = values(8);
  camera.Focal = values(9);
endfunction
% -------------------------------------------------------------------------

% 2. Geometry -----------------------------------------------------------------
function [vertices, edges] = prism_geometry (lower, upper)
  % PRISM_GEOMETRY Vertices and edges of an axis-aligned rectangular prism.
  % Vertex order: Y varies fastest, then X, then Z, as in the manual tables.

  [y, x, z] = ndgrid ([lower(2), upper(2)], [lower(1), upper(1)], ...
                      [lower(3), upper(3)]);
  vertices = [x(:), y(:), z(:)];
  % Two vertices of an axis-aligned prism are joined by an edge if and only
  % if they differ in exactly one coordinate.
  pairs = nchoosek (1:8, 2);
  differs = sum (vertices(pairs(:,1),:) != vertices(pairs(:,2),:), 2);
  edges = pairs(differs == 1, :);
endfunction

function args = camera_arguments (camera)
  % CAMERA_ARGUMENTS Convert a camera structure into name-value pairs.
  args = [fieldnames(camera)'; struct2cell(camera)'];
  args = args(:)';
endfunction
% -------------------------------------------------------------------------

% 3. Tests --------------------------------------------------------------------
function run_tests ()
  % RUN_TESTS Numerical verification of eq. 14 and of the prism geometry.

  % 3.1 Geometry: twelve edges, three incident edges per vertex.
  [vertices, edges] = prism_geometry ([0.5, 0.4, 0.0], [0.7, 0.6, 0.8]);
  assert (size (vertices), [8, 3]);
  assert (rows (edges), 12);
  assert (accumarray (edges(:), 1, [8, 1]), 3 * ones (8, 1));
  fprintf ('[PASS] Geometry: 8 vertices, 12 edges, degree 3 at every vertex.\n');

  % 3.2 Class example, printed parameters. Manual results in mm, rounded to
  % three decimals; the tolerance covers that rounding.
  printed = struct ('Position', [0.5, 0.5, 2.5], 'Offset', [0.01, 0.01, 0.01], ...
                    'Pan', 50, 'Tilt', 220, 'Focal', 0.035);
  expected = [ 1.657, -31.506;  -1.220, -28.340;  -0.849, -30.925;
              -3.768, -27.614;   2.493, -32.583;  -1.795, -27.855;
              -1.314, -31.778;  -5.692, -26.718];
  args = camera_arguments (printed);
  [points, info] = silver.camera_project (vertices, args{:});
  assert (1000 * points, expected, 1e-3);
  assert (all (info.InFront));
  assert (info.Denominator(5), -1.215957, 1e-6);
  fprintf ('[PASS] Printed parameters: 8 vertices within 1e-3 mm of manual results.\n');

  % 3.3 Class example, alternative parameters.
  alternative = struct ('Position', [0.5, 1.0, 4.0], 'Offset', [0.01, 0.01, 0.01], ...
                        'Pan', 30, 'Tilt', 200, 'Focal', 0.035);
  expected = [ 3.068, -18.275;   2.044, -16.390;   1.367, -17.515;
               0.362, -15.624;   3.897, -19.770;   2.585, -17.355;
               1.741, -18.820;   0.458, -16.396];
  args = camera_arguments (alternative);
  points = silver.camera_project (vertices, args{:});
  assert (1000 * points, expected, 1e-3);
  fprintf ('[PASS] Alternative parameters: 8 vertices within 1e-3 mm of manual results.\n');

  % 3.4 Reduction to eqs. (3) and (4): x = lambda X / (lambda - Z).
  lambda = 0.035;
  sample = [0.2, -0.1, 1.5; -0.3, 0.4, 0.9];
  points = silver.camera_project (sample, 'Focal', lambda);
  assert (points, lambda * sample(:,1:2) ./ (lambda - sample(:,3)), 1e-15);
  fprintf ('[PASS] Reduction: eq. 14 coincides with eqs. (3) and (4).\n');

  % 3.5 Points behind the lens are returned as NaN. The warning is suppressed
  % here because the condition is intentional.
  state = warning ('off', 'silver:camera_project:BehindLens');
  [points, info] = silver.camera_project ([0, 0, 1; 0, 0, -1], 'Focal', lambda);
  warning (state);
  assert (info.InFront, [true; false]);
  assert (info.NumHidden, 1);
  assert (all (isfinite (points(1,:))) && all (isnan (points(2,:))));
  fprintf ('[PASS] Visibility: point with D >= 0 returned as NaN.\n');
endfunction
% -------------------------------------------------------------------------

% 4. Display ------------------------------------------------------------------
function main ()
  % MAIN Project the configured prism and display its image in millimeters.

  % The form is built from uicontrol objects. The qt toolkit draws them
  % itself. The plotly toolkit draws only axes; its front end renders the
  % uicontrol objects of the figure and supplies uiwait/uiresume, so the
  % same form applies. FLTK provides neither; the values of section 1 are
  % then used and are edited there.
  [camera, prism] = parameters ();
  has_qt = any (strcmp (available_graphics_toolkits (), 'qt'));
  if (has_qt || strcmp (graphics_toolkit (), 'plotly'))
    if (has_qt && ! strcmp (graphics_toolkit (), 'qt'))
      graphics_toolkit ('qt');
    endif
    camera = request_camera (camera);
    if (isempty (camera))
      fprintf ('proyeccion_camara: form cancelled; no projection computed.\n');
      return;
    endif
  else
    fprintf (['proyeccion_camara: toolkit %s has no uicontrol; using the ', ...
              'parameters of section 1 (edit them to change the camera).\n'], ...
             graphics_toolkit ());
  endif
  [vertices, edges] = prism_geometry (prism.lower, prism.upper);
  args = camera_arguments (camera);
  [points, info] = silver.camera_project (vertices, args{:}, 'Verbose', true);
  points = 1000 * points;

  % NaN columns separate the segments so a single line object holds all edges.
  n = rows (edges);
  xs = [points(edges(:,1),1), points(edges(:,2),1), NaN(n,1)]';
  ys = [points(edges(:,1),2), points(edges(:,2),2), NaN(n,1)]';

  fig = figure ('Name', 'Imagen del prisma en el plano de la camara');
  ax = axes ('Parent', fig);
  hold (ax, 'on');
  % Upper face (Z = max), traversed in cyclic vertex order to form a polygon.
  top = find (vertices(:,3) == prism.upper(3));
  top = top([1, 2, 4, 3]);
  if (all (info.InFront(top)))
    patch (ax, points(top,1), points(top,2), [0.62, 0.88, 0.80], ...
           'EdgeColor', 'none');
  endif
  plot (ax, xs(:), ys(:), 'k-', 'LineWidth', 1.2);
  plot (ax, points(:,1), points(:,2), 'o', 'MarkerSize', 5, ...
        'MarkerFaceColor', [0.85, 0.35, 0.19], 'MarkerEdgeColor', 'none');
  for k = 1:rows (vertices)
    text (ax, points(k,1), points(k,2), ...
          sprintf ('  (%.1f, %.1f, %.1f)', vertices(k,:)), 'FontSize', 8);
  endfor
  hold (ax, 'off');
  axis (ax, 'equal');
  grid (ax, 'on');
  xlabel (ax, 'x (mm)');
  ylabel (ax, 'y (mm)');
  title (ax, sprintf (['X_0=%g, Y_0=%g, Z_0=%g m;  r=%s m;  ', ...
                       '\\theta=%g^\\circ, \\alpha=%g^\\circ, \\lambda=%g m'], ...
                      camera.Position, mat2str (camera.Offset), ...
                      camera.Pan, camera.Tilt, camera.Focal));
endfunction
% -------------------------------------------------------------------------

% 5. Script entry point -------------------------------------------------------
% Project root on the path so the silver package resolves from any directory.
% When the script text is evaluated without its file (e.g. by a kernel that
% receives the source), mfilename is empty; the current folder is then
% taken as the script's folder.
script_directory = fileparts (mfilename ('fullpath'));
if (isempty (script_directory))
  script_directory = pwd ();
endif
addpath (fileparts (script_directory));
if (any (strcmp (argv (), '--test')))
  run_tests ();
else
  main ();
endif
