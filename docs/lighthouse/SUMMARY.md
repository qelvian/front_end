# Lighthouse

Run against the local PHP preview (http://127.0.0.1:4173), which has no compression or HTTP/2, so the
live host should score the same or better on performance. Each row is the median of
3 runs in a fresh browser. Scores move a few points between runs on a busy machine.

| Form | Route | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- |
| mobile | / | 88 | 100 | 100 | 100 |
| mobile | /product | 100 | 100 | 100 | 100 |
| mobile | /privacy | 100 | 100 | 100 | 100 |
| mobile | /terms | 91 | 100 | 100 | 100 |
| mobile | /unsubscribe | 98 | 100 | 100 | 63 (noindex) |
| desktop | / | 100 | 100 | 100 | 100 |
| desktop | /product | 90 | 100 | 100 | 100 |
| desktop | /privacy | 90 | 100 | 100 | 100 |
| desktop | /terms | 100 | 100 | 100 | 100 |
| desktop | /unsubscribe | 100 | 100 | 100 | 63 (noindex) |

/unsubscribe is marked noindex on purpose, so its SEO score is not held to 90.
The 404 page answers with status 404; Lighthouse does not score pages that return 404.
