// Show today's date
document.getElementById('today').textContent =
  new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

// News sources: Chinese EV feeds. Add or remove lines freely.
const FEEDS = [
  'https://cnevpost.com/feed/',
  'https://carnewschina.com/feed/'
];

// Free RSS to JSON converter, so the browser can read the feeds
const API = 'https://api.rss2json.com/v1/api.json?rss_url=';

// Performance table: edit these rows whenever you like
const SPECS = [
  { model: 'Xiaomi SU7 Ultra (2027)', battery: '94 kWh CATL', range: '475 km', notes: 'Trades range for speed' },
  { model: 'Xiaomi SU7 Pro', battery: 'n/a', range: '565.6 km', notes: 'Winter test, minus 15 to minus 8 C' },
  { model: 'Xiaomi YU7', battery: 'n/a', range: '533 km', notes: 'Winter test, Harbin' }
];

function renderSpecs() {
  const body = document.getElementById('specs-body');
  body.innerHTML = SPECS.map(s =>
    `<tr><td>${s.model}</td><td>${s.battery}</td><td>${s.range}</td><td>${s.notes}</td></tr>`
  ).join('');
}

// Make text safe before putting it in the page
function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const FALLBACK_IMG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="100%" height="100%" fill="%2326303c"/><text x="50%" y="50%" fill="%239aa4af" font-size="24" text-anchor="middle">Jaan EV</text></svg>';

function pickImage(item) {
  if (item.thumbnail) return item.thumbnail;
  if (item.enclosure && item.enclosure.link) return item.enclosure.link;
  const m = (item.content || item.description || '').match(/<img[^>]+src="([^"]+)"/);
  return m ? m[1] : FALLBACK_IMG;
}

async function loadNews() {
  const grid = document.getElementById('news-grid');
  try {
    const results = await Promise.all(
      FEEDS.map(url => fetch(API + encodeURIComponent(url)).then(r => r.json()).catch(() => ({ items: [] })))
    );
    const items = results
      .flatMap(r => r.items || [])
      .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate))
      .slice(0, 24);

    grid.innerHTML = items.map(item => `
      <a class="card" href="${esc(item.link)}" target="_blank" rel="noopener">
        <img src="${esc(pickImage(item))}" alt="" loading="lazy" onerror="this.onerror=null;this.src=FALLBACK_IMG">
        <div class="body">
          <h3>${esc(item.title)}</h3>
          <small>${new Date(item.pubDate).toLocaleDateString('en-GB')}</small>
        </div>
      </a>
    `).join('');
  } catch (e) {
    grid.textContent = 'Could not load news right now. Please refresh in a moment.';
  }
}

renderSpecs();
loadNews();
