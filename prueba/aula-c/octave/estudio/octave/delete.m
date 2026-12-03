function delete (varargin)
  % En el navegador los avisos de las propiedades gráficas se atienden con retraso;
  % si su objeto ya se borró, fallan fuera de la celda y cuelgan el núcleo. Se
  % atienden antes de borrar. El resto equivale a delete de Octave 10.3.
  if nargin == 0
    print_usage ();
  elseif iscellstr (varargin)
    for arg = varargin
      files = glob (arg{1});
      if isempty (files)
        warning ('Octave:delete:no-such-file', 'delete: no such file: %s', arg{1});
      endif
      for i = 1:numel (files)
        [err, msg] = unlink (files{i});
        if err
          warning ('Octave:delete:unlink-error', 'delete: %s: %s', files{i}, msg);
        endif
      endfor
    endfor
  elseif isscalar (varargin) && all (ishghandle (varargin{1}(:)))
    if !isempty (varargin{1})
      pause (0);
    endif
    % Un aviso pudo borrar alguno de los objetos.
    h = varargin{1}(:);
    __go_delete__ (h(ishghandle (h)));
  else
    error ('Octave:delete:unsupported-object', ...
           'delete: first argument must be a filename or graphics handle');
  endif
endfunction
