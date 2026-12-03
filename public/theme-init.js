// Aplica el modo de color antes del primer pintado (sin parpadeo). Va como archivo
// propio porque la CSP del build no permite scripts en línea. La lógica completa
// está en src/lib/theme.ts: misma clave y mismos valores.
;(function () {
  var choice = null
  try {
    choice = localStorage.getItem('taller-theme')
  } catch (e) {
    // Sin almacenamiento: automático.
  }
  if (choice !== 'light' && choice !== 'dark' && choice !== 'bw') {
    choice = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  document.documentElement.setAttribute('data-theme', choice)
})()
