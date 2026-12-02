# Security notes

Talos Terminal is a static site: HTML, CSS, JavaScript and images, with no server code, database, accounts, forms or
cookies. That rules out server-side attacks such as SQL injection, CSRF and session theft. There is nothing to inject
into and nothing to log in to. What matters for a static site is below.

## In the code

- **No HTML from raw data.** Every value placed into HTML built from strings goes through `site/safe.js`:
  `esc()` for text and attributes, `color()` for colours in style attributes (hex or `var(--x)` only) and `url()` for
  links (https or `#section` only). A stray `<`, quote or `javascript:` link in the data can't become markup or script.
- **No eval, no inline scripts, no inline event handlers.** All script is in files, so a strict Content Security
  Policy works.
- **Untrusted inputs are checked.** The URL hash only opens known sections; the saved server choice
  (`localStorage`) is checked against the list of servers; image paths are built from sanitized names.
- **External links** carry `rel="noopener noreferrer"`.
- **Referrer policy** `strict-origin-when-cross-origin` is set in the page.

## On the host (`_headers`)

Cloudflare Pages and Netlify read `_headers` (a copy is in `hosting/_headers.txt`) and send these with every page:

| Header | What it stops |
| --- | --- |
| Content-Security-Policy | Scripts, frames and plugins from anywhere but this site; styles and fonts only from here and Google Fonts |
| frame-ancestors 'none' / X-Frame-Options: DENY | Other sites framing this one (clickjacking) |
| X-Content-Type-Options: nosniff | Files being run as a type they aren't |
| Strict-Transport-Security | Downgrades to plain http |
| Permissions-Policy | Camera, microphone, location and other device access; motion sensors stay allowed for tilt-to-sway |
| Cross-Origin-Opener-Policy / Resource-Policy | Other sites holding a handle to this window or embedding its files |

The site was tested with this policy enforced: no violations.

**GitHub Pages can't send custom headers.** So `index.html` also carries the policy as a
`<meta http-equiv="Content-Security-Policy">` tag. Header-only parts (`frame-ancestors`, `X-Frame-Options`, HSTS and the
others above) don't work from a meta tag; put Cloudflare in front of GitHub Pages if you want those too. If you change
the policy, change it in both `_headers` and `index.html`.

## Privacy

The only third party is Google Fonts, which sees visitors' IP addresses. Some EU courts have treated that as a
privacy issue. To remove it, download the four fonts and serve them from the site, then drop
`fonts.googleapis.com` and `fonts.gstatic.com` from the policy.

## When the site grows

- **Comments, accounts, submissions or a database:** use an established service rather than hand-written server
  code, validate input on the server as well as in the page, and use parameterized queries (that is where SQL
  injection becomes a real risk).
- **Ads or analytics:** each script you add can do anything on the page. Add only reputable ones, list their domains in
  the policy, and add a privacy policy and cookie consent for EU and UK visitors.
- **Never put API keys or passwords in site files**: everything here is public.
- **Repository:** turn on two-factor authentication on the account that hosts the code and deploys the site.
