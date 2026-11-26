function [h, f] = gcbo ()
  context = getappdata(0, '__aulac_callback__');
  if !isempty(context)
    h = context(1); f = context(2);
  else
    % La propiedad nativa sigue siendo válida fuera del puente, también tras clear all.
    h = get(0, 'callbackobject'); f = [];
    if !isempty(h), f = ancestor(h, 'figure'); endif
  endif
endfunction
