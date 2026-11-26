function f = gcbf ()
  [~, f] = gcbo();
  if isempty(f)
    % En plotly los listeners de inicialización de la barra nativa no fijan
    % CallbackObject. Ese listener ya recibe la figura como su argumento h.
    stack = dbstack();
    if numel(stack) > 1 && !isempty(strfind(stack(2).name, 'mouse_tools_cb'))
      candidate = evalin('caller', 'h');
      if isfigure(candidate), f = candidate; endif
    endif
  endif
endfunction
