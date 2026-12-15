# PricePine guides-only release

Use the existing PricePine deployment. Do not publish a full rebuild of this branch without comparing catalogue output against production. A full rebuild can lose live dated price comparisons even when price-related source files were not edited.

For an archive-based release, obtain the verified archive of the last successful production deployment, and capture fresh live files in a separate directory: sitemap.xml, ads.txt, robots.txt, the Search Console file, the four public catalogue/price JSON feeds, and HTML for the seven category routes required by the script (save under categories/SLUG.html). Run:

```
node scripts/overlay-guides.mjs DEPLOYED_ARCHIVE NEW_OUTPUT VERIFIED_LIVE_FILES
```

The script does not fetch credentials or publish. It requires every existing sitemap route to be present, compares the catalogue feeds, verification files and seven price-comparison pages to live, and leaves the archive untouched. It adds a homepage link, the guide pages and assets, and augments the existing redirects and sitemap. Preview the resulting deployment in the existing project. Check the Guides hub, each of its 13 links, category comparison dates, existing redirect behavior, ads.txt and Search Console before publishing, then repeat against pricepine.ca. Do not use the local test fixture as the production archive, merge the catalogue/re-indexing draft, or request an AdSense review as part of this release.
