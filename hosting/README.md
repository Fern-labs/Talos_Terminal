# Hosting Talos Terminal

The site is plain static files (HTML, CSS, JavaScript), so any static host can serve it. **Cloudflare Pages** is
the recommended host. It's free, it reads the `_headers` file for the security headers described in `SECURITY.md`,
and its Functions can run the small server-side script that the live Community feeds need.

## 1. Put the site on Cloudflare Pages

1. Put the project in a GitHub repository. Keep `LICENSE.txt` and `README.md`: the GPL requires the source to stay
   available.
2. Copy `hosting/_headers.txt` to `_headers` at the project root, next to `index.html`.
3. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Connect to Git** and pick the repository.
   - Framework preset: **None**
   - Build command: leave it empty
   - Build output directory: `/`
4. Deploy. Every push to the main branch redeploys the site.

You can also deploy from your computer without GitHub: `npx wrangler pages deploy . --project-name talos-terminal`.

## 2. Live Community feeds (Reddit top posts and Twitch streams)

The Community page currently only links to Reddit and Twitch. Showing live posts and streams on the page needs two
things: a free app registration with each service, and one small server-side function. The function holds the
secret keys, so they never reach visitors' browsers. It calls Reddit and Twitch and hands the site a short JSON list.
Because the function runs on the site's own domain, the site keeps loading data only from itself, and the
Content-Security-Policy in `_headers` doesn't need to change.

### Reddit: the week's top posts

1. Sign in to Reddit and open **https://www.reddit.com/prefs/apps**. Choose **create another app…**, pick
   **script**, give it a name, and set the redirect URI to your site's address (it isn't used, but it's required).
2. Note the **client ID** (the string under the app name) and the **secret**.
3. Read Reddit's Data API terms. A free, non-commercial fan site falls under the free tier, which is rate-limited.
   The function below caches results so the site makes only a few requests an hour.
4. Server-side flow:
   - Get a token: `POST https://www.reddit.com/api/v1/access_token` with `grant_type=client_credentials`, using
     the client ID and secret as Basic auth.
   - Fetch posts: `GET https://oauth.reddit.com/r/Endfield/top?t=week&limit=5` with the token and a descriptive
     `User-Agent` such as `talos-terminal/1.0 by <your reddit username>`.
   - Keep each post's title, score, comment count, flair and `permalink`.

### Twitch: who's live

1. Open **https://dev.twitch.tv/console**, sign in, choose **Register Your Application**, and set the category to
   **Website Integration**. The OAuth redirect URL can be `https://localhost` (it isn't used).
2. Note the **Client ID**, then choose **New Secret** and note the **Client Secret**.
3. Server-side flow:
   - Get an app token: `POST https://id.twitch.tv/oauth2/token` with `client_id`, `client_secret` and
     `grant_type=client_credentials`.
   - Find the game's ID once: `GET https://api.twitch.tv/helix/games?name=Arknights: Endfield` (URL-encode the
     name). Send the `Client-Id` header and `Authorization: Bearer <token>`.
   - Fetch live channels: `GET https://api.twitch.tv/helix/streams?game_id=<id>&first=12` with the same headers.
   - Keep each stream's `user_name`, `user_login` (the link is `https://www.twitch.tv/<user_login>`), `title`,
     `viewer_count` and `language`.

### The function

On Cloudflare Pages, a file at `functions/api/community.js` runs at `https://<your site>/api/community`. Store the
four secrets in the Pages project under **Settings → Variables and Secrets**, as encrypted values:

| Name | Value |
| --- | --- |
| `REDDIT_CLIENT_ID` | Reddit client ID |
| `REDDIT_SECRET` | Reddit secret |
| `TWITCH_CLIENT_ID` | Twitch Client ID |
| `TWITCH_SECRET` | Twitch Client Secret |

The function should:
- fetch both feeds as described above;
- return `{ "reddit": [...], "twitch": [...], "updated": "<ISO time>" }`, keeping only the fields listed above;
- cache the response for about 5 minutes (Cloudflare's Cache API, or a `Cache-Control: public, max-age=300`
  header), so traffic on your site doesn't turn into traffic on Reddit and Twitch;
- return empty lists, never an error page, if either service fails, so the Community page can fall back to its
  links.

Then the Community page loads `/api/community`. It shows the posts and the live channels above the existing link
cards, writes every value as text (with `TT.esc`, as everywhere else on the site), and keeps the plain links as a
fallback.

Ask Claude to write the function and the Community page changes once the site is on Cloudflare Pages and the two app
registrations exist. The secrets go only into Cloudflare's settings, never into the repository or a chat.

## Other hosts

- **Netlify** also reads `_headers`. Netlify Functions can play the same role as Cloudflare's: put the function
  in `netlify/functions/` and keep the secrets in the site's environment variables.
- **GitHub Pages** can't send custom headers or run server-side code. See `SECURITY.md` for the headers. For the
  live feeds you'd need a separate Cloudflare Worker, and you'd have to add its address to `connect-src` in the
  policy.
