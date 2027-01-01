(function () {
  var params = new URLSearchParams(location.search);
  var route = params.get('__vastraa_route');
  if (!route || (route !== '/vastraa/app' && route.indexOf('/vastraa/app/') !== 0)) return;

  try {
    var url = new URL(route, location.origin);
    if (url.origin === location.origin && (url.pathname === '/vastraa/app' || url.pathname.indexOf('/vastraa/app/') === 0)) {
      history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    }
  } catch (_) {
    // Leave malformed redirect parameters alone.
  }
}());
