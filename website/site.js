// Set this to the separately hosted HTTPS web app when it is ready.
const APP_URL = '';

let appUrl = '';
if (APP_URL) {
  try {
    const url = new URL(APP_URL);
    if (url.protocol !== 'https:') throw new Error('The production app URL must use HTTPS.');
    appUrl = url.href;
  } catch (error) {
    console.error('Invalid Vastraa web app URL:', error);
  }
} else if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  appUrl = `http://${location.hostname}:8081/`;
}

if (appUrl) {
  document.querySelectorAll('[data-app-link]').forEach((link) => {
    link.href = appUrl;
    link.hidden = false;
  });
  document.querySelectorAll('[data-app-unavailable]').forEach((status) => {
    status.hidden = true;
  });
}
