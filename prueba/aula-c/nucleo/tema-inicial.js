// Aplica la preferencia antes de cargar CSS para evitar el destello del tema predeterminado.
try {
  const tema = localStorage.getItem('aulac-theme');
  if (tema === 'light' || tema === 'dark') document.documentElement.dataset.theme = tema;
} catch {}
// Dentro de la app de escritorio (?escritorio=1) la barra pública del sitio no se muestra.
if (new URLSearchParams(location.search).get('escritorio') === '1') document.documentElement.dataset.escritorio = '1';
