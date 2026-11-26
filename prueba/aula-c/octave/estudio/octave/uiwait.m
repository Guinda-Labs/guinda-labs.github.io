function uiwait (varargin)
  if strcmp(graphics_toolkit(), 'qt')
    aulac_native('uiwait', varargin{:});
    return;
  endif
  if isempty(varargin), h = gcf(); else h = varargin{1}; endif
  timeout = Inf;
  if numel(varargin) > 1, timeout = varargin{2}; endif
  aulac_ui('wait', h, 'resume', timeout);
endfunction
