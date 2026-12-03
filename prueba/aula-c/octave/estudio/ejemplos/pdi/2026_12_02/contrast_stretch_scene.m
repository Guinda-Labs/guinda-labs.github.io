function [scene] = contrast_stretch_scene ()
  % CONTRAST_STRETCH_SCENE Build a uint8 landscape with a narrow grey range.
  %
  % Usage:
  %   scene = contrast_stretch_scene ()
  %
  % Output:
  %   scene    300-by-400 uint8 grey image whose levels span exactly 96..150.
  %
  % The scene is first drawn with reflectances J in [0,1] (sky, sun, three
  % mountain ridges, a lake, a house, and pines) and then compressed as a sensor
  % with little dynamic range would record it:
  %   f = round (96 + 54*J)
  % Only 55 of the 256 levels can appear. No random numbers or file I/O are
  % used, so every call returns the same array. The result is stored in
  % imagenes/paisaje_niebla.png.
  %
  % See also: contrast_stretch_simple, contrast_stretch_test.

  % 1. Sky and sun ------------------------------------------------------------
  [column, row] = meshgrid (1:400, 1:300);
  % The sky stays below J = 0.88, so the sun is separate from its glow.
  J = 0.76 - 0.16 * (1 - row / 170);
  distance = hypot (row - 60, column - 300);
  J += 0.16 * exp (-(distance / 55).^2);
  J(distance <= 24) = 1;
  % -----------------------------------------------------------------------

  % 2. Mountain ridges --------------------------------------------------------
  % Each ridge is a sum of sinusoids; nearer ridges are lower and darker. Fog
  % gathers in the valleys: J grows by 0.10 over the 90 rows below a crest.
  x = 1:400;
  ridges = [115 + 26*sin(x/47) + 9*sin(x/17 + 1) + 3*sin(x/5); ...
            150 + 20*sin(x/36 + 2) + 8*sin(x/13) + 2*sin(x/4); ...
            178 + 12*sin(x/52 + 4) + 5*sin(x/11 + 2) + 2*sin(x/3)];
  ridge_levels = [0.54, 0.44, 0.34];
  for k = 1:3
    depth = row - repmat (ridges(k,:), 300, 1);
    region = depth >= 0;
    J(region) = ridge_levels(k) + 0.10 * min (depth(region) / 90, 1);
  endfor
  % -----------------------------------------------------------------------

  % 3. Lake and near shore ----------------------------------------------------
  % Ripples are horizontal; their amplitude, 0.03, is less than two grey levels
  % in the compressed image.
  lake = row >= 205;
  ripples = 0.03 * sin (row*1.3 + 2*sin (column/23));
  J(lake) = 0.56 + ripples(lake);
  reflection = lake & abs (column - 300) <= 10 + 8*abs (sin (row*0.9));
  J(reflection) = 0.84 + ripples(reflection);
  shore = row >= 252 + 8*sin (column/60) + 2*sin (column/9);
  % The shore darkens toward the viewer, from J = 0.26 to 0.16.
  J(shore) = 0.26 - 0.10 * min (max ((row(shore) - 245) / 55, 0), 1);
  % -----------------------------------------------------------------------

  % 4. House ------------------------------------------------------------------
  wall = row >= 215 & row <= 270 & column >= 150 & column <= 220;
  roof = row >= 185 & row < 215 & abs (column - 185) <= (row - 185) * 1.5;
  door = row >= 240 & row <= 270 & column >= 178 & column <= 192;
  windows = row >= 226 & row <= 240 & ((column >= 157 & column <= 169) ...
                                       | (column >= 201 & column <= 213));
  J(wall) = 0.80;
  J(roof) = 0.22;
  J(door) = 0.12;
  J(windows) = 0.08;
  % -----------------------------------------------------------------------

  % 5. Pines ------------------------------------------------------------------
  % Each row: base row, center column, height. Three stacked triangles and a
  % trunk; the foliage holds the darkest levels of the scene.
  % Every triangle is darker toward its base.
  pines = [280,50,130; 290,100,95; 285,355,120; 270,262,70];
  for k = 1:rows (pines)
    base = pines(k,1);
    center = pines(k,2);
    height = pines(k,3);
    depth = row - (base - height);
    inside = depth >= 0 & depth <= 0.9 * height;
    tier = mod (depth, 0.3 * height);
    half_width = 0.10 * depth + 0.45 * tier;
    foliage = inside & abs (column - center) <= half_width;
    J(foliage) = 0.10 - 0.06 * tier(foliage) / (0.3 * height);
    trunk = row > base - 0.1 * height & row <= base & abs (column - center) <= 3;
    J(trunk) = 0;
  endfor
  % -----------------------------------------------------------------------

  % 6. Dynamic-range compression ----------------------------------------------
  % J = 0 (trunks) maps to 96 and J = 1 (sun) to 150.
  J = min (max (J, 0), 1);
  scene = uint8 (round (96 + 54 * J));
  % -----------------------------------------------------------------------
endfunction
