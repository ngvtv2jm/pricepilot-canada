export const trackingMarkup = '<!-- site-tracking:start --><script src="/site-tracking.js"></script><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TNHFPF6D"></script><!-- site-tracking:end -->';
export function withTracking(html) {
  return html.replace(/<!-- site-tracking:start -->[\s\S]*?<!-- site-tracking:end -->/g, '').replace('<head>', '<head>' + trackingMarkup);
}
