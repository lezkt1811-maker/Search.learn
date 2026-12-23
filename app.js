// Paste your Cloudflare Worker address between the quotes.
const WORKER_URL = "";

const $ = (id) => document.getElementById(id);
const DAY = 24 * 60 * 60 * 1000;

function setStatus(message, isError = false) {
  $("status").textContent = message;
  $("status").classList.toggle("error", isError);
}

// Repeat searches on the same device reuse the saved answer for a day.
const cacheKey = (q) => "searchlearn:" + q.toLowerCase();
function readCache(q) {
  try {
    const hit = JSON.parse(localStorage.getItem(cacheKey(q)));
    return hit && Date.now() - hit.at < DAY ? hit.data : null;
  } catch { return null; }
}
function writeCache(q, data) {
  try { localStorage.setItem(cacheKey(q), JSON.stringify({ at: Date.now(), data })); } catch {}
}

function el(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function showSources(list, sources) {
  list.replaceChildren();
  for (const s of sources) {
    let url;
    try { url = new URL(s.url); } catch { continue; }
    if (!/^https?:$/.test(url.protocol)) continue;
    const a = el("a", s.title);
    a.href = url.href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.append(el("span", url.hostname.replace(/^www\./, "")));
    const li = el("li");
    li.append(a);
    list.append(li);
  }
  if (!list.children.length) list.append(el("li", "No sources found for this side.", "none"));
}

const SEEN_IN = {
  mainstream: "Shows up in the mainstream story",
  alternative: "Shows up in the alternative story",
  both: "Shows up in both",
};

function showSide(side) {
  $("sides").dataset.show = side;
  document.querySelectorAll(".switch button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.side === side)));
}

function render(data) {
  $("main-summary").textContent = data.mainstream.summary;
  $("alt-summary").textContent = data.alternative.summary;
  $("evidence").textContent = data.alternative.evidence;
  $("evidence-box").hidden = !data.alternative.evidence;
  showSources($("main-sources"), data.mainstream.sources);
  showSources($("alt-sources"), data.alternative.sources);
  $("analysis").textContent = data.psychology.analysis;
  $("concepts").replaceChildren(...data.psychology.concepts.map((c) => {
    const d = el("details");
    const s = el("summary");
    s.append(el("strong", c.term), el("span", SEEN_IN[c.seenIn], c.seenIn));
    d.append(s, el("p", c.definition), el("p", c.howItApplies));
    return d;
  }));
  showSide("mainstream");
  $("results").hidden = false;
  setStatus(`Results for “${data.query}”`);
}

async function search(query) {
  $("results").hidden = true;
  const saved = readCache(query);
  if (saved) return render(saved);
  if (!WORKER_URL) return setStatus("Search isn't connected yet. Add your Worker address at the top of app.js.", true);

  $("go").disabled = true;
  $("examples").hidden = true;
  setStatus("Searching both sides. This can take up to a minute.");
  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) throw new Error(data?.error || "The search failed. Try again in a minute.");
    writeCache(query, data);
    render(data);
  } catch (err) {
    setStatus(err instanceof TypeError ? "Couldn't reach the search service. Check your connection and try again." : err.message, true);
  } finally {
    $("go").disabled = false;
  }
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  if ($("go").disabled) return;
  const query = $("query").value.trim().replace(/\s+/g, " ");
  if (!query) return;
  $("query").blur();
  search(query);
});
$("examples").addEventListener("click", (e) => {
  if (e.target.tagName !== "BUTTON") return;
  $("query").value = e.target.textContent;
  $("form").requestSubmit();
});
document.querySelector(".switch").addEventListener("click", (e) => {
  if (e.target.dataset.side) showSide(e.target.dataset.side);
});
