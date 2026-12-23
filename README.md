# Search.learn

Search a topic and see the mainstream account, the alternative theories, and the psychology behind both.

- `index.html`, `style.css`, `app.js`: the site, hosted on GitHub Pages
- `worker.js`: the backend, pasted into a Cloudflare Worker

## Setup

1. Get a Tavily key at tavily.com and a Gemini key at aistudio.google.com. A Groq key works instead of Gemini.
2. In Cloudflare, create a Worker, replace its code with `worker.js`, and deploy.
3. In the Worker's Settings, under Variables and Secrets, add `TAVILY_API_KEY` and `GEMINI_API_KEY` (or `GROQ_API_KEY`) as secrets. Never put keys in this repo.
4. Open the Worker's `workers.dev` address. `tavilyKey` and `aiKey` should both say `true`.
5. Paste that address into `WORKER_URL` at the top of `app.js`.
6. In this repo, go to Settings, then Pages, and deploy from `main`.

The site will be at https://lezkt1811-maker.github.io/Search.learn/

## Good to know

- Each new search uses 2 Tavily credits, so 1,000 free credits a month is about 500 searches. Repeats on the same device within a day are free.
- The Worker only answers requests from `https://lezkt1811-maker.github.io`. For a custom domain, set `ALLOWED_ORIGINS` in the Worker, separating several with commas.
- To limit the alternative side to certain sites, set `ALT_DOMAINS`, such as `reddit.com,archive.org`.
- To change AI models, set `GEMINI_MODELS` or `GROQ_MODEL`.
