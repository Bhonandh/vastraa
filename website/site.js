const appUrl = ['localhost', '127.0.0.1'].includes(location.hostname)
  ? `http://${location.hostname}:8081/`
  : new URL('./app/', document.baseURI).href;

document.querySelectorAll('[data-app-link]').forEach((link) => {
  link.href = appUrl;
});
