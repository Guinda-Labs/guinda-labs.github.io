function aulac_figuras ()
  % Captura sin alterar CData/ZData ni el espacio base del usuario.
  % El contador vive en el objeto raíz para sobrevivir a clear all en scripts PDI.
  sequence = getappdata(0, '__aulac_capture_sequence__');
  if isempty(sequence), sequence = 0; endif
  fprintf('__AULAC_FIGURES_BEGIN__\n');
  figures = findall(0, 'type', 'figure');
  % Los ejes 2D se capturan sólo si alguna figura lo exige: una imagen o superficie
  % (su captura sustituye todas las pestañas) o barras y parches, que el dibujo nativo
  % omite. Sin ellas, las gráficas conservan su versión interactiva.
  needed = !isempty(findall(0,'type','image')) || !isempty(findall(0,'type','surface'));
  if !needed
    for p = reshape(findall(0,'type','patch'),1,[])
      ax = ancestor(p,'axes');
      if !isempty(ax) && plano(ax), needed = true; break; endif
    endfor
  endif
  for f = reshape(sort(figures),1,[])
    % Los formularios se presentan por stdin y no producen una pestaña de ejes vacía.
    if isempty(findall(f,'type','axes')) && !isempty(findall(f,'type','uicontrol')), continue; endif
    name = regexprep(get(f,'name'), '[|\r\n]', ' ');
    if isempty(name), name = sprintf('Figure %g',f); endif
    % Octave reutiliza el número al cerrar una figura: la identidad dura lo que el objeto.
    if !isappdata(f, '__aulac_capture_id__')
      sequence += 1;
      setappdata(0, '__aulac_capture_sequence__', sequence);
      setappdata(f, '__aulac_capture_id__', sequence);
    endif
    fprintf('__AULAC_FIGURE__%g|%s|%g\n', f, name, getappdata(f, '__aulac_capture_id__'));
    axes_list = findall(f, 'type', 'axes');
    for a = 1:numel(axes_list)
      ax = axes_list(a);
      heading = get(get(ax,'title'),'string');
      heading = texto(heading);
      pos = get(ax,'position');
      colors = get(ax,'xcolor');
      grid_color = get(ax,'gridcolor');
      if strcmp(get(0,'defaultfigurecolor'), [0 0 0]) || sum(get(f,'color')) < 1.5
        set(ax,'color',[0.12 0.12 0.12],'xcolor',[0.88 0.88 0.88],'ycolor',[0.88 0.88 0.88],'zcolor',[0.88 0.88 0.88],'gridcolor',[0.55 0.55 0.55]);
        set(get(ax,'title'),'color',[0.92 0.92 0.92]);
      endif
      children = get(ax,'children');
      kinds = get(children,'type');
      if !iscell(kinds), kinds = {kinds}; endif
      if needed && !isempty(children) && plano(ax) && !any(strcmp(kinds,'image')) && !any(strcmp(kinds,'surface')) ...
         && !any(strcmp(get(ax,'tag'),{'legend','colorbar'}))
        path = sprintf('/drive/.aulac/view/f%g-a%d.txt',f,a);
        eje(ax,path);
        fprintf('__AULAC_AXES__%g|plot|%s|%s|%g,%g,%g,%g|0\n',f,path(8:end),heading,pos);
        continue;
      endif
      for c = reshape(children,1,[])
        kind = get(c,'type');
        path = sprintf('/drive/.aulac/view/f%g-a%d-c%g', f,a,abs(c));
        reduced = 0;
        if strcmp(kind,'image')
          image = get(c,'cdata');
          if size(image,3) == 1
            map = colormap(ax); values = double(image);
            if isa(image,'uint8')
              values = values + 1;
              map = gray(256);
            elseif islogical(image)
              values = values + 1;
              map = gray(2);
            elseif strcmp(get(c,'cdatamapping'),'scaled')
              limits = get(ax,'clim');
              values = 1 + floor((values-limits(1))*rows(map)/max(eps,limits(2)-limits(1)));
            elseif isinteger(image)
              values = 1 + floor((values-double(intmin(class(image)))) * rows(map) / (double(intmax(class(image)))-double(intmin(class(image)))));
            endif
            values = max(1,min(rows(map),values));
            image = reshape(map(values(:),:),[size(image,1),size(image,2),3]);
          endif
          aulac_rawwrite(image,[path '.raw']);
          path = [path '.raw'];
        elseif strcmp(kind,'surface')
          z = get(c,'zdata'); x = get(c,'xdata'); y = get(c,'ydata');
          step = max(1,ceil(max(size(z))/128)); reduced = step > 1;
          rr = unique([1:step:rows(z),rows(z)]); cc = unique([1:step:columns(z),columns(z)]);
          if isvector(x), x = repmat(x(:).',rows(z),1); endif
          if isvector(y), y = repmat(y(:),1,columns(z)); endif
          sample = [x(rr,cc); y(rr,cc); z(rr,cc)];
          path = [path '.txt'];
          folder = fileparts(path); if !exist(folder,'dir'), mkdir(folder); endif
          dlmwrite(path,sample,'precision',9);
          dlmwrite([path '.map'],colormap(ax),'precision',9);
          dlmwrite([path '.axes'],[pos get(ax,'xlim') get(ax,'ylim') get(ax,'zlim')],'precision',9);
        else
          continue;
        endif
        fprintf('__AULAC_AXES__%g|%s|%s|%s|%g,%g,%g,%g|%d\n',f,kind,path(8:end),heading,pos,reduced);
      endfor
    endfor
  endfor
  fprintf('__AULAC_FIGURES_END__\n');
endfunction
function flat = plano (ax)
  flat = isequal(get(ax,'view'),[0 90]);
endfunction
function s = texto (s)
  if iscell(s), s = strjoin(s,' '); endif
  if rows(s) > 1, s = strjoin(cellstr(s).',' '); endif
  s = regexprep(s,'[|\t\r\n]',' ');
endfunction
function s = numeros (v)
  s = sprintf('%.9g ',double(v));
endfunction
function eje (ax, path)
  % Una instrucción por línea: nombre y campos separados por tabulador.
  folder = fileparts(path); if !exist(folder,'dir'), mkdir(folder); endif
  fid = fopen(path,'w');
  box = get(ax,'plotboxaspectratio');
  if strcmp(get(ax,'plotboxaspectratiomode'),'manual') && box(1) == box(2), fprintf(fid,'square\n'); endif
  for d = 'xy'
    fprintf(fid,'%slim\t%s\t%s\t%s\n',d,numeros(get(ax,[d 'lim'])),get(ax,[d 'scale']),get(ax,[d 'dir']));
    ticks = get(ax,[d 'tick']);
    labels = '';
    if strcmp(get(ax,[d 'ticklabelmode']),'manual')
      labels = get(ax,[d 'ticklabel']);
      if ischar(labels), labels = cellstr(labels); endif
      labels = strjoin(cellfun(@texto,reshape(labels,1,[]),'UniformOutput',false),'|');
    endif
    fprintf(fid,'%stick\t%s\t%s\t%s\n',d,numeros(ticks),get(ax,[d 'ticklabelmode']),labels);
    fprintf(fid,'%slabel\t%s\n',d,texto(get(get(ax,[d 'label']),'string')));
    fprintf(fid,'%sgrid\t%s\n',d,get(ax,[d 'grid']));
  endfor
  % children va del objeto más reciente al más antiguo; se dibuja al revés.
  objetos(fid,ax,flipud(get(ax,'children')(:)));
  fclose(fid);
endfunction
function objetos (fid, ax, handles)
  for h = reshape(handles,1,[])
    if strcmp(get(h,'visible'),'off'), continue; endif
    switch get(h,'type')
      case 'hggroup'
        objetos(fid,ax,flipud(get(h,'children')(:)));
      case 'line'
        x = get(h,'xdata'); y = get(h,'ydata');
        step = max(1,ceil(numel(x)/4000));
        order = get(ax,'colororder'); color = get(h,'color'); automatic = any(all(abs(order-color) < 1e-12,2));
        fprintf(fid,'line\t%s\t%s\t%s\t%g\t%s\t%s\t%s\n',numeros(x(1:step:end)),numeros(y(1:step:end)), ...
                numeros(color),get(h,'linewidth'),get(h,'linestyle'),get(h,'marker'),ifelse(automatic,'auto','manual'));
      case 'patch'
        x = get(h,'xdata'); y = get(h,'ydata');
        if isempty(x), continue; endif
        if isvector(x), x = x(:); y = y(:); endif
        fill = get(h,'facecolor'); map = []; index = ones(1,columns(x));
        automatic = ischar(fill) && strcmp(fill,'flat');
        if isnumeric(fill) && numel(fill) == 3
          order = get(ax,'colororder');
          automatic = any(all(abs(order-fill) < 1e-12,2));
        endif
        if ischar(fill) && !strcmp(fill,'none')
          map = colormap(ax); c = double(get(h,'cdata'));
          if isequal(size(c),[columns(x),3]), map = c; index = 1:columns(x);
          else
            if isempty(c), c = 1; endif
            if columns(c) == columns(x), c = c(1,:); elseif numel(c) != columns(x), c = repmat(c(1),1,columns(x)); endif
            limits = get(ax,'clim');
            if strcmp(get(h,'cdatamapping'),'scaled'), c = 1 + floor((c-limits(1))*rows(map)/max(eps,limits(2)-limits(1))); endif
            index = max(1,min(rows(map),round(c)));
          endif
        elseif !ischar(fill)
          map = fill;
        endif
        edge = get(h,'edgecolor');
        if ischar(edge) && !strcmp(edge,'none'), edge = [0 0 0]; endif
        if ischar(edge), edge = []; endif
        % Las caras de altura nula no se ven: omitirlas aligera los histogramas.
        for k = find(max(y,[],1) > min(y,[],1))
          color = [];
          if !isempty(map), color = map(index(k),:); endif
          fprintf(fid,'patch\t%s\t%s\t%s\t%s\t%s\n',numeros(x(:,k)),numeros(y(:,k)),numeros(color),numeros(edge),ifelse(automatic,'auto','manual'));
        endfor
      case 'text'
        p = get(h,'position');
        fprintf(fid,'text\t%s\t%s\t%s\n',numeros(p(1:2)),numeros(get(h,'color')),texto(get(h,'string')));
    endswitch
  endfor
endfunction
