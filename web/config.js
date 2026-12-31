// GitHub Pages serves static files. Local and Render servers host their own API.
window.SERVER = location.protocol === 'file:' || location.hostname === 'dantai74.github.io'
  ? 'https://i-tank.onrender.com'
  : ''
