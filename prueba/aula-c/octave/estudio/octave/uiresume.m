function uiresume (varargin)
  if strcmp(graphics_toolkit(), 'qt')
    aulac_native('uiresume', varargin{:});
    return;
  endif
  if isempty(varargin), h = gcf(); else h = varargin{1}; endif
  if isgraphics(h), setappdata(h, '__aulac_resume__', true); endif
endfunction
