# Changelog

## Unreleased

### Security

- Media files are served as inert downloads unless they are images, and always with `nosniff` and a sandbox policy.
- JSON-LD on content pages can no longer be broken out of with a crafted title or description.
- Sign-in, code confirmation and code resend are rate limited per address/IP.
- The content security policy now denies framing (`frame-ancestors 'none'`).
- Drafts answer 404 on every path; unpublished ancestors are hidden from breadcrumbs.
- List endpoints cap the page size at 100 and media uploads at 10 MB.
- Editors can only nest content under their own entries; deleting an entry only reparents their own children.
- Security headers now also reach responses that a route creates itself.
