# Search.learn

Search a topic and see the mainstream account, the alternative theories, and the psychology behind both.

Live at https://search-learn.lezkt1811.workers.dev

- `public/`: the page (`index.html`, `style.css`, `app.js`)
- `worker.js`: the backend, which answers searches at `/api`
- `wrangler.jsonc`: the Cloudflare settings

One Cloudflare Worker named `search-learn` runs all of it. Editing files here does not update the live site by itself.

## Key

The Worker needs one secret, `TAVILY_API_KEY`, from tavily.com. In Cloudflare, open the Worker, then Settings, then Variables and Secrets. Never put the key in this repo.

`GEMINI_API_KEY` is optional. If it's set, Gemini writes the answers and Cloudflare's AI is the backup.

## Limits

- Each new search uses 2 Tavily credits. Repeats on the same device within a day are free.
- Cloudflare's AI has a free daily allowance that every Worker on the account shares.
- Each visitor can run about 6 searches a minute.
- To limit the alternative side to certain sites, add a plain-text variable `ALT_DOMAINS`, such as `reddit.com,archive.org`.
