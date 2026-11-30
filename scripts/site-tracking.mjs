export const trackingMarkup = '<!-- site-tracking:start --><script src="/site-tracking.js" data-gtm-container="GTM-TNHFPF6D"></script><!-- site-tracking:end -->';
export function withTracking(html) {
  return html.replace(/<!-- site-tracking:start -->[\s\S]*?<!-- site-tracking:end -->/g, '').replace('<head>', '<head>' + trackingMarkup);
}
