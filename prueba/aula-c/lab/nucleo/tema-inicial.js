// Aplica la preferencia antes de cargar CSS para evitar el destello del tema predeterminado.
try {
  const tema = localStorage.getItem('aulac-theme');
  if (tema === 'light' || tema === 'dark') document.documentElement.dataset.theme = tema;
} catch {}
