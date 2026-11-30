// Shared by the app and generated pages. Never measure authentication token URLs.
(function () {
  var id = 'GTM-TNHFPF6D';
  var url = new URL(window.location.href);
  var sensitive = /^(?:access_token|refresh_token|id_token|token|token_hash|code|error_description)$/i;
  var params = [url.searchParams, new URLSearchParams(url.hash.slice(1))];
  if (params.some(function (part) { return Array.from(part.keys()).some(function (key) { return sensitive.test(key); }); })) return;
  if (window.__pricepineTagManager) return;
  window.__pricepineTagManager = id;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
  document.head.appendChild(script);
})();
