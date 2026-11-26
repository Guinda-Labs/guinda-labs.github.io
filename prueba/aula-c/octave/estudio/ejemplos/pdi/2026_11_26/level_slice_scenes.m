function [scenes] = level_slice_scenes ()
  % LEVEL_SLICE_SCENES Build synthetic uint8 inputs with geometric mask oracles.
  %
  % Usage:
  %   scenes = level_slice_scenes ()
  %
  % Output:
  %   scenes    1-by-3 struct array. Name and Notes are character rows;
  %             Image is uint8 grey or RGB; Bands is K-by-2 in 0..255;
  %             Expected is a 1-by-K cell of logical M-by-N masks.
  %
  % Expected masks use geometric regions and their assigned intensities.
  % No package calls or file I/O participate in constructing the scenes.
  %
  % See also: level_slice_demo, silver.level_slice.

  % 1. Grey levels: disjoint figures and horizontal ramp --------------------
  scenes = repmat (struct ('Name', '', 'Image', [], 'Bands', [], ...
                          'Expected', {{}}, 'Notes', ''), 1, 3);
  [column, row] = meshgrid (1:400, 1:300);
  rectangle = row >= 40 & row <= 160 & column >= 30 & column <= 110;
  triangle = false (300, 400);
  % Apex (row=40, column=200); each new row adds half a column on
  % either side. At row=180 the base spans columns 130..270.
  for r = 40:180
    half_width = floor ((r - 40) / 2);
    triangle(r, (200 - half_width):(200 + half_width)) = true;
  endfor
  disk = (row - 110).^2 + (column - 330).^2 <= 50^2;
  ramp = row >= 260;
  % Columns 1 and 400 encode 0 and 255; rounding defines all intermediate
  % uint8 samples explicitly. No figure extends into the ramp's 41 rows.
  ramp_levels = round (255 * ((1:400) - 1) / 399);
  grey = repmat (uint8 (255), 300, 400);
  grey(rectangle) = uint8 (50);
  grey(triangle) = uint8 (120);
  grey(disk) = uint8 (200);
  grey(260:300,:) = repmat (uint8 (ramp_levels), 41, 1);
  bands = [40,60; 110,130; 190,210; 150,170];
  regions = {rectangle, triangle, disk};
  levels = [50,120,200];
  expected = cell (1, rows (bands));
  for k = 1:rows (bands)
    % The ramp shares the figures' levels, so isolating a figure's level
    % necessarily also selects ramp columns. The fourth band has no figure.
    mask = ramp & repmat (ramp_levels >= bands(k,1) ...
                         & ramp_levels <= bands(k,2), 300, 1);
    for j = 1:numel (levels)
      if (levels(j) >= bands(k,1) && levels(j) <= bands(k,2))
        mask |= regions{j};
      endif
    endfor
    expected{k} = mask;
  endfor
  % [110,130] contains 120 strictly. Ramp column 189 also has level
  % round(255*188/399)=120; the full selected ramp interval is 173..205.
  % Ramp samples at the inclusive endpoints are intentional; figure levels
  % are strictly inside their bands. White background is outside all bands.
  scenes(1).Name = 'Grey levels';
  scenes(1).Image = grey;
  scenes(1).Bands = bands;
  scenes(1).Expected = expected;
  scenes(1).Notes = 'Three figure levels plus their ramp columns; one ramp-only band.';
  % -----------------------------------------------------------------------

  % 2. Shaded sphere: frontal Lambertian illumination ----------------------
  [column, row] = meshgrid (1:300, 1:300);
  % A half-pixel center keeps the sampling symmetric in this even-sized
  % canvas. Radius 120 leaves a black margin of 30 pixels on each side.
  x = (column - 150.5) / 120;
  y = (row - 150.5) / 120;
  radius_squared = x.^2 + y.^2;
  inside = radius_squared <= 1;
  % Visible unit normal n=(x,y,sqrt(1-x^2-y^2)); fixed unit light l=(0,0,1).
  % With no ambient term, I=255*max(0,n dot l)=255*sqrt(1-r^2).
  % Frontal light makes each isophote circular rather than an open arc.
  z = sqrt (max (0, 1 - radius_squared));
  sphere = zeros (300, 300, 'uint8');
  sphere(inside) = uint8 (round (255 * z(inside)));
  bands = [109.5,130.5];
  % The oracle repeats the shading model, including quantization, without
  % reading the image. Half-integer endpoints avoid equality with uint8
  % levels: 110..130 are selected. Before sampling, this is the annulus
  % 1-(130.5/255)^2 < r^2 <= 1-(109.5/255)^2, from rounding 255*z.
  shaded_levels = round (255 * sqrt (max (0, 1 - radius_squared)));
  expected = {inside & shaded_levels >= bands(1) & shaded_levels <= bands(2)};
  scenes(2).Name = 'Shaded sphere';
  scenes(2).Image = sphere;
  scenes(2).Bands = bands;
  scenes(2).Expected = expected;
  scenes(2).Notes = 'Frontal unit light [0,0,1]; quantized Lambertian annulus.';
  % -----------------------------------------------------------------------

  % 3. Color objects: different hues sharing an intensity band --------------
  % Equal 80-by-80 squares occupy separate regions; geometry alone assigns
  % membership. Rows 40..119 hold R/G/B; rows 180..259 hold yellow/grey.
  objects = false (300, 400, 5);
  objects(40:119,30:109,1) = true;
  objects(40:119,160:239,2) = true;
  objects(40:119,290:369,3) = true;
  objects(180:259,95:174,4) = true;
  objects(180:259,225:304,5) = true;
  colors = [255,0,0; 0,255,0; 0,0,255; 255,255,0; 80,80,80];
  % With w=[0.299,0.587,0.114], luminances are:
  % red    = 255*0.299 = 76.245; green = 255*0.587 = 149.685;
  % blue   = 255*0.114 = 29.070; yellow = 255*(0.299+0.587) = 225.930;
  % grey   = 80*(0.299+0.587+0.114) = 80; black background = 0.
  % [70,90] therefore selects red AND grey, excluding green despite its
  % full channel amplitude. None of these levels equals a band endpoint.
  luminances = [76.245,149.685,29.070,225.930,80];
  bands = [70,90; 140,160; 20,40; 220,230];
  rgb = zeros (300, 400, 3, 'uint8');
  for channel = 1:3
    plane = rgb(:,:,channel);
    for j = 1:5
      plane(objects(:,:,j)) = uint8 (colors(j,channel));
    endfor
    rgb(:,:,channel) = plane;
  endfor
  expected = cell (1, rows (bands));
  for k = 1:rows (bands)
    mask = false (300, 400);
    for j = 1:5
      if (luminances(j) >= bands(k,1) && luminances(j) <= bands(k,2))
        mask |= objects(:,:,j);
      endif
    endfor
    expected{k} = mask;
  endfor
  scenes(3).Name = 'Color objects';
  scenes(3).Image = rgb;
  scenes(3).Bands = bands;
  scenes(3).Expected = expected;
  scenes(3).Notes = 'Red and grey share [70,90]; KeepColor preserves their distinct RGB.';
  % -----------------------------------------------------------------------
endfunction
