// Applies the saved theme before first paint, so the page never flashes.
try {
  if (localStorage.getItem('admin-dashboard:theme') === 'light') document.documentElement.dataset.theme = 'light'
} catch (e) {}
