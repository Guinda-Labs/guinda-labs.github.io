function aulac_ui (operation, h, mode, varargin)
  % El objeto Octave es la fuente de verdad; el navegador solo envía datos, nunca código.
  if !isgraphics(h), return; endif
  f = ancestor(h, 'figure');
  if isempty(f), error('AULA-C: uiwait necesita una figura'); endif
  % Vaciar los callbacks de inicialización antes de permitir borrar la figura:
  % la barra nativa encola listeners que consultan gcbf al cambiar __mouse_mode__.
  visible = get(f, 'visible');
  previous_callback = getappdata(0, '__aulac_callback__');
  unwind_protect
    % Los listeners nativos de inicialización llaman gcbf aunque no haya Qt.
    % Darles la figura durante drawnow evita consultar un handle vacío.
    setappdata(0, '__aulac_callback__', [f f]);
    set(f, 'visible', 'off');
    drawnow();
  unwind_protect_cleanup
    setappdata(0, '__aulac_callback__', previous_callback);
    if isgraphics(f), set(f, 'visible', visible); endif
  end_unwind_protect
  if strcmp(mode, 'resume')
    setappdata(f, '__aulac_resume__', false);
    timeout = varargin{1};
  else
    timeout = Inf;
    if numel(varargin) >= 2 && ischar(varargin{end-1}) && strcmpi(varargin{end-1}, 'timeout')
      timeout = varargin{end}; varargin(end-1:end) = [];
    endif
    if !isempty(varargin), previous = get(h, varargin{1}); endif
  endif
  began = tic();
  unwind_protect
    while isgraphics(h) && isgraphics(f) && toc(began) < timeout
      if strcmp(mode, 'resume')
        if getappdata(f, '__aulac_resume__'), break; endif
      elseif !isempty(varargin)
        value = get(h, varargin{1});
        if numel(varargin) > 1
          if isequal(value, varargin{2}), break; endif
        elseif !isequal(value, previous)
          break;
        endif
      endif
      fprintf('__AULAC_UI_BEGIN__\n%s__AULAC_UI_END__\n', tree(f, isfinite(timeout)));
      event = input('__aulac_ui__', 's');
      fields = strsplit(event, '|', 'collapsedelimiters', false);
      if numel(fields) != 3, error('AULA-C: evento UI invalido'); endif
      target = str2double(fields{1}); kind = fields{2}; value = unescape(fields{3});
      if strcmp(kind, 'tick'), continue; endif
      if strcmp(kind, 'close') && target == f
        dispatch(f, 'closerequestfcn');
      elseif isgraphics(target) && isequal(ancestor(target,'figure'), f) && strcmp(get(target,'type'),'uicontrol')
        if strcmp(kind, 'string')
          set(target, 'string', value);
        elseif strcmp(kind, 'value')
          values = sscanf(value, '%f,').';
          if isempty(values) || any(!isfinite(values)), error('AULA-C: valor UI invalido'); endif
          set(target, 'value', values);
        elseif !strcmp(kind, 'activate')
          error('AULA-C: tipo UI invalido');
        endif
        dispatch(target, 'callback');
      endif
    endwhile
  unwind_protect_cleanup
    if isgraphics(f) && strcmp(mode,'resume'), setappdata(f, '__aulac_resume__', false); endif
  end_unwind_protect
endfunction

function dispatch (h, property)
  % Conservar el valor antes de ejecutar: el callback puede borrar el objeto.
  callback = get(h, property);
  if isempty(callback), return; endif
  previous = getappdata(0, '__aulac_callback__');
  current = get(0, 'currentfigure');
  f = ancestor(h, 'figure');
  unwind_protect
    setappdata(0, '__aulac_callback__', [h f]);
    set(0, 'currentfigure', f);
    if ischar(callback)
      evalin('base', callback);
    elseif isa(callback, 'function_handle')
      feval(callback, h, []);
    elseif iscell(callback)
      feval(callback{1}, h, [], callback{2:end});
    endif
  unwind_protect_cleanup
    setappdata(0, '__aulac_callback__', previous);
    if isgraphics(current), set(0, 'currentfigure', current); endif
  end_unwind_protect
endfunction

function out = tree (f, poll)
  out = sprintf('figure|%.17g\n', f);
  out = [out sprintf('poll|%d\n', poll)];
  out = [out properties(f, {'name','position','units','closerequestfcn','visible'})];
  out = [out sprintf('pixels|%s\n', numbers(getpixelposition(f)))];
  objects = findall(f);
  for h = reshape(flipud(objects(:)),1,[])
    kind = get(h,'type');
    if !any(strcmp(kind, {'uicontrol','uipanel'})), continue; endif
    out = [out sprintf('object|%.17g\ntype|%s\nparent|%.17g\n', h, kind, get(h,'parent'))];
    out = [out properties(h, {'style','string','value','position','units','backgroundcolor','foregroundcolor','horizontalalignment','enable','visible','tag','callback','min','max','sliderstep','title'})];
    % getpixelposition convierte también unidades normalizadas, puntos y caracteres.
    out = [out sprintf('pixels|%s\n', numbers(getpixelposition(h)))];
  endfor
  out = [out sprintf('end|1\n')];
endfunction

function out = properties (h, names)
  out = '';
  for i = 1:numel(names)
    name = names{i};
    try value = get(h, name); catch, continue; end_try_catch
    if isa(value,'function_handle')
      value = func2str(value);
    elseif iscell(value)
      if !isempty(value) && isa(value{1},'function_handle')
        value = func2str(value{1});
      else
        value = strjoin(value(:).', char(10));
      endif
    elseif isnumeric(value) || islogical(value)
      value = numbers(value);
    endif
    out = [out name '|' escape(value) char(10)];
  endfor
endfunction

function value = numbers (value)
  value = sprintf('%.17g,', value(:));
  if !isempty(value), value(end) = []; endif
endfunction

function value = escape (value)
  value = strrep(value, '%', '%25'); value = strrep(value, '|', '%7C');
  value = strrep(value, char(13), '%0D'); value = strrep(value, char(10), '%0A');
endfunction

function value = unescape (value)
  value = strrep(value, '%0A', char(10)); value = strrep(value, '%0D', char(13));
  value = strrep(value, '%7C', '|'); value = strrep(value, '%25', '%');
endfunction
