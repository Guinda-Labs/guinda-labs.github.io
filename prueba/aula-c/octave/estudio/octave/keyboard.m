function keyboard (prompt = 'debug> ')
  if strcmp(graphics_toolkit(), 'qt')
    builtin('keyboard', prompt);
    return;
  endif
  % xeus usa nombres cell[n] sin archivo físico: su depurador nativo no puede abrirlos.
  while true
    command = input(prompt, 's');
    if any(strcmp(strtrim(command), {'return','dbcont','quit','exit'})), return; endif
    try
      evalin('caller', command);
    catch problem
      fprintf(2, '%s\n', problem.message);
    end_try_catch
  endwhile
endfunction
