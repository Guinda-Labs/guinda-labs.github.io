function waitfor (h, varargin)
  if strcmp(graphics_toolkit(), 'qt') || !isgraphics(h) || isempty(ancestor(h,'figure'))
    % @waitfor seguiría resolviendo este wrapper aun con su carpeta al final:
    % la implementación original es un builtin, no otro archivo del path.
    builtin('waitfor', h, varargin{:});
    return;
  endif
  aulac_ui('wait', h, 'property', varargin{:});
endfunction
