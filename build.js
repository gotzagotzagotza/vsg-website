const { marked } = require('marked');
const fm = require('front-matter');
const fs = require('fs');
const path = require('path');

// ---- Helpers ----

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function writeFile(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function isoDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return isNaN(d) ? String(dateStr) : d.toISOString().slice(0, 10);
}

function formatMonthYear(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

function readMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.md'))
    .map(f => {
      const raw = readFile(path.join(dir, f));
      const parsed = fm(raw);
      const slug = f.replace('.md', '');
      return { slug, ...parsed.attributes, body: marked(parsed.body) };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

// ---- Base template ----

function baseTemplate({ title, description = '', body, activePage = '', canonical = '', noindex = false, og = null }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}${title !== 'Virtual Studio Groups' ? ' — Virtual Studio Groups' : ''}</title>
  <meta name="description" content="${description || 'Virtual Studio Groups — an international online community of artists.'}">
  ${canonical ? `<link rel="canonical" href="${canonical}">` : ''}
  ${noindex ? `<meta name="robots" content="noindex, nofollow">` : ''}
  ${og ? `<meta property="og:type" content="article">
  <meta property="og:title" content="${og.title}">
  <meta property="og:description" content="${og.description}">
  <meta property="og:url" content="${og.url}">${og.image ? `
  <meta property="og:image" content="${og.image}">
  <meta name="twitter:card" content="summary_large_image">` : ''}${og.author ? `
  <meta property="article:author" content="${og.author}">` : ''}` : ''}
  <link rel="icon" type="image/png" href="/assets/images/vsg_logo_black-1.png">
  <link rel="stylesheet" href="/assets/css/style.css?v=3">
  <link rel="alternate" type="application/rss+xml" title="Virtual Studio Groups Magazine" href="/feed.xml">
</head>
<body>

<header class="site-header">
  <div class="header-inner">
    <a href="/" class="site-logo">
      <img src="/assets/images/vsg_logo_black-1.png" alt="VSG logo">
      <span class="site-logo-text">Virtual Studio Groups</span>
    </a>
    <button class="nav-toggle" aria-label="Toggle navigation" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
    <nav class="main-nav">
      <a href="/"${activePage === 'home' ? ' class="active"' : ''}>Home</a>
      <a href="/community/"${activePage === 'community' ? ' class="active"' : ''}>Community</a>
      <a href="/artists/"${activePage === 'artists' ? ' class="active"' : ''}>Artists</a>
      <a href="/magazine/"${activePage === 'magazine' ? ' class="active"' : ''}>Magazine</a>
      <a href="/projects/"${activePage === 'projects' ? ' class="active"' : ''}>Projects</a>
      <a href="/events/"${activePage === 'events' ? ' class="active"' : ''}>Exhibitions</a>
      <a href="/salons/"${activePage === 'salons' ? ' class="active"' : ''}>Salons</a>
      <a href="/network/"${activePage === 'network' ? ' class="active"' : ''}>Network</a>
      <a href="/videos/"${activePage === 'videos' ? ' class="active"' : ''}>Videos</a>
      <a href="/resources/"${activePage === 'resources' ? ' class="active"' : ''}>Resources</a>
      <a href="/support/"${activePage === 'support' ? ' class="active"' : ''}>Support</a>
    </nav>
  </div>
</header>

<main>
${body}
</main>

<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-about">
      <img src="/assets/images/vsg_logo_black-1.png" alt="VSG" style="height:28px;width:auto;margin-bottom:0.5rem">
      <p>Virtual Studio Groups is an international online community of artists — meeting every Sunday, making work, thinking together.</p>
    </div>
    <nav class="footer-nav">
      <h4>Navigate</h4>
      <ul>
        <li><a href="/community/">Community</a></li>
        <li><a href="/meetings/">Meeting Notes</a></li>
        <li><a href="/artists/">Artists</a></li>
        <li><a href="/magazine/">Magazine</a></li>
        <li><a href="/projects/">Projects</a></li>
        <li><a href="/events/">Exhibitions</a></li>
        <li><a href="/salons/">Salons</a></li>
        <li><a href="/network/">Network</a></li>
        <li><a href="/resources/">Resources</a></li>
      </ul>
    </nav>
    <div class="footer-contact">
      <h4>Contact</h4>
      <ul>
        <li><a href="mailto:virtualstudiogroups@gmail.com">virtualstudiogroups@gmail.com</a></li>
        <li><a href="https://www.instagram.com/virtual_studio_groups/" target="_blank" rel="noopener">@virtual_studio_groups</a></li>
        <li><a href="https://www.youtube.com/@virtualstudiogroups/videos" target="_blank" rel="noopener">YouTube</a></li>
        <li><a href="https://forms.gle/usHJPEGHajfUXFjh8" target="_blank" rel="noopener">Submit to Magazine</a></li>
      </ul>
    </div>
    <div class="footer-subscribe">
      <h4>Stay Connected</h4>
      <p style="font-size:0.85rem;line-height:1.5;margin-bottom:1rem;opacity:0.8">New articles and exhibition reports delivered to your inbox.</p>
      <a href="https://vsgartmagazine.substack.com" target="_blank" rel="noopener" class="btn btn-primary" style="font-size:0.8rem;padding:0.5rem 1rem">Subscribe on Substack</a>
      <p style="margin-top:1.25rem;margin-bottom:0.5rem;font-size:0.85rem;line-height:1.5;opacity:0.8">Like what we do?</p>
      <a href="/support/" class="btn btn-primary" style="font-size:0.8rem;padding:0.5rem 1rem;background:var(--accent)">Support VSG on Ko-fi →</a>
      <p style="margin-top:0.75rem;font-size:0.75rem;opacity:0.75"><a href="/feed.xml" style="color:inherit">RSS feed</a></p>
    </div>
  </div>
  <div class="footer-bottom">
    <p>© Virtual Studio Groups ${new Date().getFullYear()}</p>
    <p>Founded during the pandemic — active since 2021 — 10+ countries</p>
  </div>
  <p class="footer-notice" style="font-family:var(--font-mono);font-size:0.75rem;letter-spacing:0.04em;color:var(--gray-text);max-width:var(--max-width);margin:1rem auto 0">Readers in Spain: this site may be unreachable for a few hours during LaLiga football matches, when Spanish internet providers block shared Cloudflare addresses. Nothing is wrong with the site — please try again after the match, or through a VPN.</p>
</footer>

<script src="/assets/js/main.js"></script>
<script src="/assets/js/gallery.js"></script>
</body>
</html>`;
}

// ---- Article card component ----

function articleCard({ title, date, section, excerpt, cover, url }) {
  const imgHtml = cover
    ? `<img src="${cover}" alt="${title}" loading="lazy">`
    : '';
  return `<article class="article-card">
  <div class="article-card-image">
    ${imgHtml}
  </div>
  <div class="article-card-section">${section}</div>
  <h3 class="article-card-title"><a href="${url}">${title}</a></h3>
  <p class="article-card-excerpt">${excerpt || ''}</p>
  <time class="article-card-date" datetime="${isoDate(date)}">${formatDate(date)}</time>
</article>`;
}

// ---- HOME PAGE ----

function buildHome(exhibitions, projects, events, presentations, reflections) {
  const allArticles = [
    ...exhibitions.map(a => ({ ...a, _sectionSlug: 'exhibitions-and-encounters' })),
    ...projects.map(a => ({ ...a, _sectionSlug: 'projects-and-research' })),
    ...presentations.map(a => ({ ...a, _sectionSlug: 'artist-presentations' })),
    ...reflections.map(a => ({ ...a, _sectionSlug: 'reflections' })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);

  const latestEvent = events[0];

  const articleCards = allArticles.map(a => articleCard({
    title: a.title,
    date: a.date,
    section: a.section,
    excerpt: a.excerpt,
    cover: a.cover || a.card_image || null,
    url: `/magazine/${a._sectionSlug}/${a.slug}/`
  })).join('\n');

  const eventHtml = latestEvent ? `
<div class="section-block" style="background:var(--gray-light)">
  <div class="container">
    <p class="section-label">Recent Exhibition</p>
    <h2 class="section-title">${latestEvent.title}</h2>
    <p class="section-intro">${latestEvent.description}</p>
    <p style="font-family:var(--font-mono);font-size:0.8rem;color:var(--gray-text)">${latestEvent.location} &nbsp;·&nbsp; ${formatMonthYear(latestEvent.date_start)}</p>
    ${latestEvent.article_link ? `<a href="${latestEvent.article_link}" class="btn btn-outline" style="margin-top:1.5rem">Read exhibition review</a>` : ''}
  </div>
</div>` : '';

  const body = `
<section class="home-hero">
  <div class="home-hero-inner">
    <div class="home-hero-text">
      <h1>An international community of <em>artists</em>, meeting online</h1>
      <p>Virtual Studio Groups is a space for artistic growth, peer feedback, and collective knowledge-sharing — without the constraints of physical location. We meet every Sunday. We are artists from 10+ countries.</p>
      <div class="home-hero-meta">
        <div class="stat">
          <span class="stat-number">10+</span>
          <span class="stat-label">Countries</span>
        </div>
        <div class="stat">
          <span class="stat-number">2021</span>
          <span class="stat-label">Founded</span>
        </div>
        <div class="stat">
          <span class="stat-number">3</span>
          <span class="stat-label">Exhibitions</span>
        </div>
      </div>
    </div>
    <div class="home-hero-image">
      <img src="/assets/images/vsg-poster-zoom.jpg" alt="Virtual Studio Groups" loading="eager">
    </div>
  </div>
</section>

<div class="section-block">
  <div class="container">
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:2rem">
      <div>
        <p class="section-label">VSG Digital Art Magazine</p>
        <h2 class="section-title">Latest Articles</h2>
      </div>
      <a href="/magazine/" style="font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.08em;text-transform:uppercase;color:var(--black)">All articles →</a>
    </div>
    <div class="grid-3">
      ${articleCards}
    </div>
  </div>
</div>

${eventHtml}

<div class="section-block">
  <div class="container" style="max-width:700px">
    <p class="section-label">About VSG</p>
    <h2 class="section-title">Peer support for artists, everywhere</h2>
    <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;color:var(--gray-text);margin:1rem 0 1.5rem">The Virtual Studio Groups project evolved from our virtual residency program, initiated during the pandemic. With a decade-long history of art residency in Belgrade and a vast artist network, the project grew organically.</p>
    <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;color:var(--gray-text);margin-bottom:1.75rem">We meet every Sunday evening. No hierarchy, no predetermined outcomes. Just artists, talking honestly about their work.</p>
    <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;color:var(--gray-text);margin-bottom:1.75rem">Virtual Studio Groups is more than a meeting. Through artist presentations, interviews, publications, exhibition projects, and our online magazine, we create space for visibility, reflection, collaboration, and long-term artistic development. Every conversation, every connection, every article adds to a growing archive and network that benefits everyone in it.</p>
    <a href="/community/" class="btn btn-primary">Learn more</a>
  </div>
</div>
`;

  return baseTemplate({
    title: 'Virtual Studio Groups',
    description: 'Virtual Studio Groups — an international online community of artists meeting every Sunday.',
    body,
    activePage: 'home'
  });
}

// ---- COMMUNITY PAGE ----

function buildCommunity(aboutContent, meetings) {
  const values = [
    { n: '01', title: 'Artists Lead', text: 'We believe in artist-led spaces. Everyone creates, suggests, and shapes what happens here.' },
    { n: '02', title: 'Trust and Care First', text: 'Trust, kindness, and genuine support are at the heart of everything we do. They must be offered first if they are to be received.' },
    { n: '03', title: 'Share Generously', text: 'We grow by sharing ideas, feedback, knowledge, and encouragement — without holding back.' },
    { n: '04', title: 'Communicate Openly and Honestly', text: 'Open, honest communication is the foundation of strong relationships. We listen deeply and speak with integrity and compassion.' },
    { n: '05', title: 'Embrace Process and Change', text: 'We value exploration over polished results, and we welcome change with energy and creativity. Growth comes through experimentation, mistakes, and new paths.' },
    { n: '06', title: 'Stay Open, Curious, and Celebrate Diversity', text: 'We celebrate individuality. Every artist\'s background, style, and perspective adds strength to our community.' },
    { n: '07', title: 'Support Each Other\'s Journeys', text: 'We believe in each other\'s potential and well-being, personally and professionally. We watch out for one another and celebrate each unique path.' }
  ];

  const valuesHtml = values.map(v => `
<div class="culture-value">
  <div class="culture-value-number">${v.n}</div>
  <h3>${v.title}</h3>
  <p>${v.text}</p>
</div>`).join('');

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">Community</p>
    <h1>Open, peer-to-peer, international</h1>
    <p class="intro">Virtual Studio Groups is built by artists, for artists — a space for honest dialogue, peer feedback, and collective knowledge-sharing, without the constraints of physical location.</p>
  </div>
</div>

<div class="section-block">
  <div class="container">
    <div class="grid-2" style="gap:5rem">
      <div>
        <p class="section-label">About VSG</p>
        <h2 class="section-title" style="font-size:1.5rem">How it works</h2>
        <div class="article-text" style="margin-top:1.5rem">
          ${aboutContent}
        </div>
      </div>
      <div>
        <img src="/assets/images/vsg-poster-zoom.jpg" alt="Virtual Studio Groups" loading="lazy" style="width:100%;height:auto;margin-bottom:1.5rem">
        <div style="border:1px solid var(--gray-mid);padding:1.5rem">
          <h3 style="font-size:1rem;font-weight:700;margin-bottom:0.75rem">Meeting details</h3>
          <p style="font-size:0.875rem;color:var(--gray-text);line-height:1.6">Every <strong>Sunday evening, 8 PM</strong> (European time). Online via video call. Open to artists, curators, cultural professionals, and art writers.</p>
          <p style="font-size:0.875rem;color:var(--gray-text);line-height:1.6;margin-top:0.75rem">Sessions are peer-to-peer — no hierarchy, no predetermined agenda. Everything adapts to the needs of participants.</p>
        </div>
      </div>
    </div>
  </div>
</div>

<div class="section-block" style="background:var(--gray-light)">
  <div class="container">
    <p class="section-label">Culture Code</p>
    <h2 class="section-title">Our values</h2>
    <p class="section-intro">Our community is built by artists, for artists. How we act, how we grow, and how we make each other feel — that's our true culture.</p>
    <div class="culture-values">
      ${valuesHtml}
    </div>
  </div>
</div>

<div class="section-block">
  <div class="container" style="max-width:760px">
    <div style="display:flex;gap:1.75rem;align-items:flex-start">
      <a href="/magazine/reflections/the-value-we-make-together/" style="flex-shrink:0;display:block">
        <img src="/assets/images/reflections/barceloneta-port-vell-gordana-zikic.jpeg" alt="Barcelona, Port Vell" style="width:100px;height:100px;object-fit:cover;display:block">
      </a>
      <div>
        <p style="font-family:var(--font-serif);font-size:1.1rem;line-height:1.85;margin-bottom:1.25rem">A community like VSG doesn't grow linearly. Every artist who joins, speaks honestly, and shares generously adds value not just for themselves — but for every other member in the group. Every conversation that becomes part of our archive, every connection made across time zones, every question asked in a Sunday session compounds into something larger than any single practice. This is what we are building together: a network whose depth and intelligence grows with every person who takes it seriously. Your presence here is not a small thing.</p>
        <a href="/magazine/reflections/the-value-we-make-together/" style="font-family:var(--font-mono);font-size:0.8rem;letter-spacing:0.08em;text-transform:uppercase;color:inherit;border-bottom:1px solid currentColor">Read more: The Value We Make Together →</a>
      </div>
    </div>
  </div>
</div>

<div class="section-block">
  <div class="container">
    <div class="join-block">
      <h2>Join the community</h2>
      <p>VSG is open to artists, curators, cultural professionals, and art writers. To join the Sunday meetings or get on the waiting list, write to us directly.</p>
      <a href="mailto:virtualstudiogroups@gmail.com" class="btn btn-primary">virtualstudiogroups@gmail.com</a>
    </div>
  </div>
</div>

<div class="section-block" style="background:var(--gray-light)">
  <div class="container">
    <p class="section-label">Sister Network</p>
    <h2 class="section-title">AIR Exchange Network</h2>
    <p class="section-intro" style="max-width:640px;margin:0 auto 3rem">A monthly conversation for people who run residencies and artist-run spaces.</p>

    <div class="air-exchange-block">
      <div class="air-exchange-poster">
        <img src="/assets/images/air-exchange-poster-zoom.jpg" alt="AIR Exchange Network" loading="lazy" style="width:100%;height:auto;display:block">
      </div>
      <div>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.8;color:var(--gray-text);margin-bottom:1rem">Running a space is often lonely. You make hundreds of small decisions, usually without anyone to ask, and a year later you find that someone else solved the same problem. We started this circle so that we can ask each other. Once a month, on the first Wednesday, we meet online, tell each other how it is going and try to help.</p>
        <p class="section-label" style="margin:1.75rem 0 0.5rem">How it feels</p>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.8;color:var(--gray-text);margin-bottom:1rem">We are a small, friendly group. Nobody has to prepare anything or present anything, and you can listen if you prefer. We aim to leave each meeting with something you can use, even if it is a name, an idea or just the feeling that you are not the only one.</p>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.8;color:var(--gray-text);margin-bottom:1rem">If you miss a month, there is no need to catch up. Just come when you can.</p>
        <p class="section-label" style="margin:1.75rem 0 0.5rem">When</p>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.8;color:var(--gray-text);margin-bottom:1rem">The first Wednesday of every month at 19:00 CET (Barcelona), for about an hour, on Zoom. That is 18:00 UK, 20:00 Greece, 21:00 Turkey, 15:00 Argentina, 13:00 New York and 10:00 Los Angeles (winter times). The meeting may be recorded and written up, and nothing with your name goes out without your approval.</p>
        <p style="font-family:var(--font-serif);font-size:0.9rem;line-height:1.8;color:var(--gray-text);margin-bottom:1rem"><em>In summer (from late March to late October), Turkey and Argentina do not change their clocks, so the meeting is at 20:00 in Turkey and 14:00 in Argentina. The other times stay the same.</em></p>
        <div class="air-exchange-meta">
          <span class="air-exchange-meta-item">Contact: virtualstudiogroups@gmail.com</span>
        </div>
        <a href="https://airexchangenetwork.wordpress.com" class="btn btn-primary" style="margin-top:1.75rem;display:inline-block" target="_blank" rel="noopener">Visit AIR Exchange Network →</a>
      </div>
      <div>
        <div style="border:1px solid var(--gray-mid);padding:2rem;background:white">
          <p class="section-label" style="margin-bottom:1rem">Who comes</p>
          <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.65;color:var(--gray-text);margin:0">People who run a residency, an artist-run space, a studio group, a project space or a collective, at any stage. Some of us have been doing this for more than ten years and some of us are only thinking about starting. All of us have something to give and something to ask.</p>
        </div>
      </div>
    </div>

    <div style="max-width:820px;margin:3.5rem auto 0">
      <p class="section-label" style="margin-bottom:0.5rem">What we talk about</p>
      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.8;color:var(--gray-text);margin-bottom:1rem">These questions come up again and again. They are always open, in any meeting.</p>
      <ul style="list-style:none;padding:0;margin:1.25rem 0 1.5rem;display:flex;flex-direction:column;gap:1rem">
            <li style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.65;color:var(--gray-text);padding-left:1rem;border-left:2px solid var(--accent)"><strong style="color:var(--black)">Space and place.</strong> How do we find a space and keep it? What can we do if we don't have a building? Could an empty shop work as a venue? When artists come to stay, where do they sleep, and who pays?</li>
            <li style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.65;color:var(--gray-text);padding-left:1rem;border-left:2px solid var(--accent)"><strong style="color:var(--black)">Money.</strong> Where does funding come from, and what do we have to give up for it? How can we keep our independence? What does a show or an exchange really cost?</li>
            <li style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.65;color:var(--gray-text);padding-left:1rem;border-left:2px solid var(--accent)"><strong style="color:var(--black)">People.</strong> How do we choose the artists we host and invite? What do we put in an open call and in our house rules so that nobody is surprised? What do we do when communication stops?</li>
            <li style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.65;color:var(--gray-text);padding-left:1rem;border-left:2px solid var(--accent)"><strong style="color:var(--black)">Being seen.</strong> Where do we publish an open call? How do our artists become known beyond our city? Are fairs worth the cost? How long should a show stay up for people to see it?</li>
            <li style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.65;color:var(--gray-text);padding-left:1rem;border-left:2px solid var(--accent)"><strong style="color:var(--black)">Working with others.</strong> How do we start an exchange with another space, in another country? Who can help us: other spaces, consulates, funders, networks?</li>
            <li style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.65;color:var(--gray-text);padding-left:1rem;border-left:2px solid var(--accent)"><strong style="color:var(--black)">Staying power.</strong> How much time can one person give, and for how long? When do we rest? What happens when it is time to hand a space on?</li>
      </ul>
      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.8;color:var(--gray-text);margin-bottom:1rem">We begin each meeting from one of these as a guide, so that there is a thread to follow, and the conversation goes wherever it needs to. If you have a different question, or something that is on your mind, bring it.</p>
    </div>
  </div>
</div>

<div class="section-block">
  <div class="container">
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:2rem">
      <div>
        <p class="section-label">Meeting Notes</p>
        <h2 class="section-title">What we talked about</h2>
      </div>
      <a href="/meetings/" style="font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.08em;text-transform:uppercase;color:var(--black)">All meetings →</a>
    </div>
    ${meetings.length > 0
      ? '<div class="meeting-list">' + meetings.slice(0, 5).map(m => `<a href="/meetings/${m.slug}/" class="meeting-item">
  <time class="meeting-date">${formatDate(m.date)}</time>
  <div class="meeting-title">${m.title}</div>
  ${m.excerpt ? '<p class="meeting-excerpt">' + m.excerpt + '</p>' : ''}
</a>`).join('') + '</div>'
      : '<p style="font-family:var(--font-mono);font-size:0.8rem;color:var(--gray-text)">Meeting notes coming soon. VSG meets every Sunday evening.</p>'
    }
  </div>
</div>
`;

  return baseTemplate({
    title: 'Community',
    description: 'About Virtual Studio Groups — an international online artist community meeting every Sunday.',
    body,
    activePage: 'community'
  });
}

// ---- ARTISTS PAGE ----

function buildArtists(artists) {
  const cards = artists.map(a => {
    const photoHtml = a.photo
      ? `<img src="${a.photo}" alt="${a.name}" loading="lazy">`
      : `<div class="artist-photo-placeholder">${a.name.split(' ')[0][0]}${a.name.split(' ').slice(-1)[0][0]}</div>`;

    const instagramLink = a.instagram
      ? `<a href="https://www.instagram.com/${a.instagram}/" target="_blank" rel="noopener">@${a.instagram}</a>`
      : '';

    const websiteLink = a.website
      ? `<a href="https://${a.website}" target="_blank" rel="noopener">Website</a>`
      : '';

    const countryHtml = a.country && !a.country.startsWith('[MISSING')
      ? `<div class="artist-country">${a.country}</div>`
      : '';

    return `<div class="artist-card">
  <div class="artist-photo">${photoHtml}</div>
  <div class="artist-name">${a.name}</div>
  ${countryHtml}
  <div class="artist-links">
    ${instagramLink}
    ${websiteLink}
  </div>
</div>`;
  }).join('\n');

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">Artists</p>
    <h1>The VSG Community</h1>
    <p class="intro">Artists, curators, and cultural professionals from 10+ countries. Each bringing their own practice, their own questions, their own way of seeing.</p>
    <p style="margin-top:0.75rem;font-family:var(--font-mono);font-size:0.75rem;color:var(--gray-text)">
      YouTube artist interviews: <a href="https://www.youtube.com/@virtualstudiogroups/videos" target="_blank" rel="noopener">youtube.com/@virtualstudiogroups</a>
    </p>
  </div>
</div>

<div class="section-block">
  <div class="container">
    <div class="artists-grid">
      ${cards}
    </div>
  </div>
</div>
`;

  return baseTemplate({
    title: 'Artists',
    description: 'Meet the artists of Virtual Studio Groups — an international community from 10+ countries.',
    body,
    activePage: 'artists'
  });
}

// ---- BOOK PAGE ----

function buildBookPage(book) {
  const body = `
<div class="article-body">
  <div class="article-header">
    <p class="section-label"><a href="/magazine/books-and-ideas/" style="color:inherit">Books &amp; Ideas</a></p>
    <h1>${book.title}</h1>
    <div class="article-meta">
      <span class="article-meta-item">${book.author}</span>
    </div>
  </div>
  <div class="article-text">
    ${book.body}
  </div>
</div>
`;
  return baseTemplate({
    title: book.title,
    description: book.excerpt || '',
    body,
    activePage: 'magazine'
  });
}

// ---- COLOR HUB ----

function buildColorHub() {
  const body = `
<div class="magazine-section">
  <div class="container">
    <div class="section-tabs">
      <a href="/magazine/" class="section-tab">All</a>
      <a href="/magazine/exhibitions-and-encounters/" class="section-tab">Exhibitions &amp; Encounters</a>
      <a href="/magazine/books-and-ideas/" class="section-tab">Books &amp; Ideas</a>
      <a href="/magazine/projects-and-research/" class="section-tab">Projects &amp; Research</a>
      <a href="/magazine/reflections/" class="section-tab">Reflections</a>
      <a href="/magazine/artist-presentations/" class="section-tab">Artist Presentations</a>
      <a href="/magazine/color/" class="section-tab active">Color</a>
    </div>

    <div style="max-width:760px;margin-top:2.5rem">

      <p style="font-family:var(--font-serif);font-size:1.1rem;line-height:1.8;margin-bottom:3rem">Color is a recurring subject in VSG — in practice, in conversation, and in the questions members keep returning to. Not color theory as a system to master, but color as something that resists mastery: culturally loaded, historically shifting, materially unpredictable. This page collects the threads — conversations, books, resources — that have come up across VSG sessions.</p>

      <h2 style="font-family:var(--font-mono);font-size:0.8rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--gray-text);margin-bottom:1.5rem;border-bottom:1px solid var(--border);padding-bottom:0.5rem">Conversations</h2>

      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;margin-bottom:0.5rem"><a href="/magazine/artist-presentations/yann-kai-weight-of-what-you-make/" style="color:inherit;border-bottom:1px solid currentColor">The Weight of What You Make</a></p>
      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;color:var(--gray-text);margin-bottom:3rem">A VSG session with Yann Courte and Kai Rennes — on color in painting and photography, the tension between control and accident, and what it means to commit to a visual language over years.</p>

      <h2 style="font-family:var(--font-mono);font-size:0.8rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--gray-text);margin-bottom:1.5rem;border-bottom:1px solid var(--border);padding-bottom:0.5rem">Books</h2>

      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;margin-bottom:0.75rem;font-style:italic">Michel Pastoureau — A Cultural History of Color series</p>
      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;color:var(--gray-text);margin-bottom:1.5rem">Each volume by the French medieval historian Michel Pastoureau traces a single color across Western history — art, heraldry, religion, fashion, language, and science. Not a color theory textbook, but a cultural archaeology: how colors acquired their meanings, lost them, and acquired new ones. Recommended for anyone interested in why colors mean what they mean. <a href="/magazine/books-and-ideas/blue-history-of-a-color/" style="color:inherit;border-bottom:1px solid currentColor">Blue</a> is usually the entry point.</p>

      <ul style="list-style:none;padding:0;margin:0 0 2rem 0;font-family:var(--font-serif);font-size:0.95rem;line-height:2">
        <li><a href="/magazine/books-and-ideas/blue-history-of-a-color/" style="color:inherit;border-bottom:1px solid currentColor">Blue: The History of a Color</a> — where Western color culture begins, and why blue was invisible for so long</li>
        <li><a href="/magazine/books-and-ideas/red-history-of-a-color/" style="color:inherit;border-bottom:1px solid currentColor">Red: The History of a Color</a> — the oldest color in human culture, and the most socially charged</li>
        <li><a href="/magazine/books-and-ideas/green-history-of-a-color/" style="color:inherit;border-bottom:1px solid currentColor">Green: The History of a Color</a> — unstable, ambivalent, the color of the marginal</li>
        <li><a href="/magazine/books-and-ideas/yellow-history-of-a-color/" style="color:inherit;border-bottom:1px solid currentColor">Yellow: The History of a Color</a> — from gold to betrayal, the most ambiguous in the series</li>
        <li><a href="/magazine/books-and-ideas/black-history-of-a-color/" style="color:inherit;border-bottom:1px solid currentColor">Black: The History of a Color</a> — on the color that absorbs all others, and what that meant</li>
        <li><a href="/magazine/books-and-ideas/white-history-of-a-color/" style="color:inherit;border-bottom:1px solid currentColor">White: The History of a Color</a> — purity, mourning, emptiness — the color that means everything and nothing</li>
        <li><a href="/magazine/books-and-ideas/pink-history-of-a-color/" style="color:inherit;border-bottom:1px solid currentColor">Pink: The History of a Color</a> — a recent addition to the series, on the youngest color in Western culture</li>
      </ul>

      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;margin-bottom:2.5rem"><a href="/magazine/books-and-ideas/the-gray-book/" style="color:inherit;border-bottom:1px solid currentColor"><strong>The Gray Book</strong></a> by Aris Fioretos — not a color history, but a philosophical essay written in the mode of gray itself: the color of vagueness, suspension, and literary language. A companion to Pastoureau rather than a continuation.</p>

      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;margin-bottom:2.5rem"><a href="/magazine/books-and-ideas/interaction-of-color/" style="color:inherit;border-bottom:1px solid currentColor"><strong>Interaction of Color</strong></a> by Josef Albers — the classic 1963 text on color perception, first published at Yale. Not theory to read but experiments to do: the same color appears different depending on what surrounds it, and Albers builds the whole book from that single unsettling fact. One of the foundational books for anyone working with color. This 50th anniversary edition expands the original color studies.</p>

      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;margin-bottom:0.75rem"><a href="/magazine/books-and-ideas/dictionary-of-color-combinations/" style="color:inherit;border-bottom:1px solid currentColor"><strong>Dictionary of Color Combinations</strong></a> and <a href="/magazine/books-and-ideas/dictionary-of-color-combinations-vol2/" style="color:inherit;border-bottom:1px solid currentColor"><strong>Vol. 2</strong></a> by Sanzo Wada — 348 and 237 color combinations drawn from early twentieth-century Japanese art, fashion, kimono, and graphic design. A working reference, not a history. Came up in the VSG color session alongside Kai Rennes's work and the <em>Chromosphere</em> podcast.</p>

      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;margin-bottom:3rem"><a href="/magazine/books-and-ideas/rgb-colorspace-atlas/" style="color:inherit;border-bottom:1px solid currentColor"><strong>RGB Colorspace Atlas</strong></a> by Tauba Auerbach — three cube-shaped books mapping the entire RGB color space as a continuous printed gradient. Every digital color combination possible, made physical. One of the most extraordinary artist's books made around the subject of color.</p>

      <h2 style="font-family:var(--font-mono);font-size:0.8rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--gray-text);margin:3rem 0 1.5rem;border-bottom:1px solid var(--border);padding-bottom:0.5rem">Resources</h2>

      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;margin-bottom:0.5rem"><strong>Chromosphere</strong></p>
      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;color:var(--gray-text);margin-bottom:2.5rem">A podcast on color in art and design. Came up in the VSG color session as a practical listening companion — accessible without being shallow. Available wherever you listen to podcasts.</p>

      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;margin-bottom:1rem"><strong>Sanzo Wada — Dictionary of Color Combinations (video overviews)</strong></p>

      <p style="font-family:var(--font-serif);font-size:0.9rem;line-height:1.6;color:var(--gray-text);margin-bottom:1rem">Volume 1</p>
      <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;margin-bottom:1.5rem">
        <iframe src="https://www.youtube.com/embed/d4qjACFO1H8" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>

      <p style="font-family:var(--font-serif);font-size:0.9rem;line-height:1.6;color:var(--gray-text);margin-bottom:1rem">Volume 2</p>
      <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;margin-bottom:2rem">
        <iframe src="https://www.youtube.com/embed/YNRP0q5x9vA" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>

      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;color:var(--gray-text);margin-bottom:2.5rem">An interactive version of the Wada combinations is available at <a href="https://sanzo-wada.dmbk.io" target="_blank" rel="noopener" style="color:inherit;border-bottom:1px solid currentColor">sanzo-wada.dmbk.io</a> — useful for exploring before buying, or for working with the combinations directly on screen.</p>

      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;margin-bottom:0.5rem"><strong><a href="https://www.img2color.com" target="_blank" rel="noopener" style="color:inherit;border-bottom:1px solid currentColor">img2color.com</a></strong></p>
      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;color:var(--gray-text);margin-bottom:2.5rem">Upload any image and extract its color palette. Useful for identifying exact colors in a photograph, a painting, or a reference image — and for building palettes from work you already have.</p>

      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;margin-bottom:0.5rem"><strong><a href="https://colorhunt.co/palettes/sea" target="_blank" rel="noopener" style="color:inherit;border-bottom:1px solid currentColor">Color Hunt — Sea palettes</a></strong></p>
      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;color:var(--gray-text);margin-bottom:2.5rem">A large collection of curated color palettes, browsable by theme. The sea collection is a good starting point — four-color combinations drawn from coastal, oceanic, and water-adjacent tones.</p>

      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;margin-bottom:0.5rem"><strong><a href="https://en.wikipedia.org/wiki/Grisaille" target="_blank" rel="noopener" style="color:inherit;border-bottom:1px solid currentColor">Grisaille</a></strong></p>
      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7;color:var(--gray-text);margin-bottom:3rem">A painting technique executed entirely in shades of grey or another neutral tone — used both as an autonomous aesthetic choice and as underpainting before colour glazing. Grisaille trains the eye to read value and form independently of hue, making it a useful practice for anyone working with colour who wants to understand what colour is actually doing in an image.</p>

      <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.75;color:var(--gray-text);margin-bottom:3rem">VSG will return to color as a dedicated session theme. Members interested in contributing references or organizing around this topic, get in touch.</p>

    </div>
  </div>
</div>
`;
  return baseTemplate({
    title: 'Color',
    description: 'Color as a recurring subject in VSG — conversations, books, and resources on how color works in art and culture.',
    body,
    activePage: 'magazine'
  });
}

// ---- MAGAZINE INDEX ----

function buildMagazineIndex(exhibitions, booksAndIdeas, projectsResearch, reflections, presentations) {
  const sectionUrl = s => {
    const map = {
      'Exhibitions and Encounters': 'exhibitions-and-encounters',
      'Books & Ideas': 'books-and-ideas',
      'Projects & Research': 'projects-and-research',
      'Reflections': 'reflections',
      'Artist Presentations': 'artist-presentations'
    };
    return map[s] || slugify(s);
  };

  const allArticles = [
    ...exhibitions.map(a => ({ ...a, _sectionSlug: 'exhibitions-and-encounters' })),
    ...projectsResearch.map(a => ({ ...a, _sectionSlug: 'projects-and-research' })),
    ...reflections.map(a => ({ ...a, _sectionSlug: 'reflections' })),
    ...presentations.map(a => ({ ...a, _sectionSlug: 'artist-presentations' })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const allCards = allArticles.map(a => articleCard({
    title: a.title,
    date: a.date,
    section: a.section,
    excerpt: a.excerpt,
    cover: a.cover || a.card_image || null,
    url: `/magazine/${a._sectionSlug}/${a.slug}/`
  })).join('\n');

  const booksHtml = booksAndIdeas.slice(0, 3).map(b => `
<div class="book-card">
  <div class="book-title">${b.title}</div>
  <div class="book-author">${b.author}</div>
  <p class="book-desc">${b.excerpt}</p>
</div>`).join('');

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">VSG Digital Art Magazine</p>
    <h1>Art, process, and ideas — by artists, for artists</h1>
    <p class="intro">An evolving platform for exhibition reviews, artistic research, book recommendations, and reflections on practice. Contributions welcome from all artists.</p>
  </div>
</div>

<div class="section-block" style="background:var(--accent);color:#fff;padding:1.5rem 0">
  <div class="container" style="display:flex;align-items:center;justify-content:space-between;gap:1.5rem;flex-wrap:wrap">
    <p style="font-family:var(--font-serif);font-size:1rem;margin:0">Get new articles straight to your inbox — free.</p>
    <div style="display:flex;gap:0.75rem;flex-wrap:wrap">
      <a href="https://vsgartmagazine.substack.com" target="_blank" rel="noopener" style="font-family:var(--font-mono);font-size:0.78rem;letter-spacing:0.06em;text-transform:uppercase;color:#fff;border:1px solid rgba(255,255,255,0.6);padding:0.6rem 1.1rem;white-space:nowrap">Subscribe on Substack</a>
      <a href="/support/" style="font-family:var(--font-mono);font-size:0.78rem;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);background:#fff;padding:0.6rem 1.1rem;white-space:nowrap">Support VSG →</a>
    </div>
  </div>
</div>

<div class="magazine-section">
  <div class="container">
    <div class="section-tabs">
      <a href="/magazine/" class="section-tab active">All</a>
      <a href="/magazine/exhibitions-and-encounters/" class="section-tab">Exhibitions & Encounters</a>
      <a href="/magazine/books-and-ideas/" class="section-tab">Books & Ideas</a>
      <a href="/magazine/projects-and-research/" class="section-tab">Projects & Research</a>
      <a href="/magazine/reflections/" class="section-tab">Reflections</a>
      <a href="/magazine/artist-presentations/" class="section-tab">Artist Presentations</a>
      <a href="/magazine/color/" class="section-tab">Color</a>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2rem">
      <p style="font-size:0.875rem;color:var(--gray-text)">${allArticles.length + booksAndIdeas.length} articles</p>
      <a href="https://forms.gle/usHJPEGHajfUXFjh8" class="submit-cta" target="_blank" rel="noopener">Submit / Contribute</a>
    </div>

    <div class="grid-3">
      ${allCards}
    </div>

    <hr class="divider-bold" style="margin-top:3rem">

    <div class="magazine-header" style="margin-top:3rem">
      <h2>Books & Ideas</h2>
      <a href="/magazine/books-and-ideas/">All books →</a>
    </div>
    <div style="max-width:720px">
      ${booksHtml}
    </div>
  </div>
</div>

<div class="section-block" style="background:var(--gray-light)">
  <div class="container">
    <div class="magazine-contribute-block">
      <div class="magazine-contribute-poster">
        <img src="/assets/images/magazine-cover.jpg" alt="VSG Digital Art Magazine — Submit your reflections" loading="lazy">
      </div>
      <div class="magazine-contribute-text">
        <p class="section-label">Contribute</p>
        <h2 class="section-title">Share your work or research</h2>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.8;color:var(--gray-text);margin:1rem 0 1.5rem">We are opening a space for reflection and collective thinking. This is an invitation to all artists to share their thoughts in writing — on exhibitions, books, projects, or practice. Any length. Any language.</p>
        <a href="https://forms.gle/usHJPEGHajfUXFjh8" class="btn btn-primary" target="_blank" rel="noopener">Submit your reflections</a>
      </div>
    </div>
  </div>
</div>
`;

  return baseTemplate({
    title: 'Magazine',
    description: 'VSG Digital Art Magazine — exhibition reviews, books, projects and reflections by artists.',
    body,
    activePage: 'magazine'
  });
}

// ---- MAGAZINE SECTION PAGES ----

function buildMagazineSection({ sectionTitle, sectionSlug, articles, intro }) {
  const articleCards = articles.map(a => articleCard({
    title: a.title,
    date: a.date,
    section: a.section,
    excerpt: a.excerpt,
    cover: a.cover || a.card_image || null,
    url: `/magazine/${sectionSlug}/${a.slug}/`
  })).join('\n');

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">VSG Magazine</p>
    <h1>${sectionTitle}</h1>
    ${intro ? `<p class="intro">${intro}</p>` : ''}
  </div>
</div>

<div class="magazine-section">
  <div class="container">
    <div class="section-tabs">
      <a href="/magazine/" class="section-tab">All</a>
      <a href="/magazine/exhibitions-and-encounters/" class="section-tab${sectionSlug === 'exhibitions-and-encounters' ? ' active' : ''}">Exhibitions & Encounters</a>
      <a href="/magazine/books-and-ideas/" class="section-tab${sectionSlug === 'books-and-ideas' ? ' active' : ''}">Books & Ideas</a>
      <a href="/magazine/projects-and-research/" class="section-tab${sectionSlug === 'projects-and-research' ? ' active' : ''}">Projects & Research</a>
      <a href="/magazine/reflections/" class="section-tab${sectionSlug === 'reflections' ? ' active' : ''}">Reflections</a>
      <a href="/magazine/artist-presentations/" class="section-tab${sectionSlug === 'artist-presentations' ? ' active' : ''}">Artist Presentations</a>
      <a href="/magazine/color/" class="section-tab">Color</a>
    </div>

    <div style="margin-top:1rem;margin-bottom:2rem;text-align:right">
      <a href="https://forms.gle/usHJPEGHajfUXFjh8" class="submit-cta" target="_blank" rel="noopener">Submit / Contribute</a>
    </div>

    ${articles.length > 0 ? `<div class="grid-3">${articleCards}</div>` : '<p style="color:var(--gray-text);font-family:var(--font-mono);font-size:0.8rem">No articles yet in this section.</p>'}
  </div>
</div>
`;

  return baseTemplate({
    title: sectionTitle,
    description: `${sectionTitle} — VSG Digital Art Magazine`,
    body,
    activePage: 'magazine'
  });
}

// ---- BOOKS & IDEAS SECTION ----

function buildBooksAndIdeas(books) {
  const booksHtml = books.map(b => `
<div class="book-card">
  <div class="book-title">${b.title}</div>
  <div class="book-author">${b.author}</div>
  <p class="book-desc">${b.body.replace(/<[^>]+>/g, '')}</p>
</div>`).join('');

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">VSG Magazine</p>
    <h1>Books & Ideas</h1>
    <p class="intro">This section invites recommendations and reflections on books, texts, or ideas that have influenced artistic thinking. By sharing what we read and think about, we connect our individual practices to wider worlds of knowledge and imagination.</p>
  </div>
</div>

<div class="magazine-section">
  <div class="container">
    <div class="section-tabs">
      <a href="/magazine/" class="section-tab">All</a>
      <a href="/magazine/exhibitions-and-encounters/" class="section-tab">Exhibitions & Encounters</a>
      <a href="/magazine/books-and-ideas/" class="section-tab active">Books & Ideas</a>
      <a href="/magazine/projects-and-research/" class="section-tab">Projects & Research</a>
      <a href="/magazine/reflections/" class="section-tab">Reflections</a>
      <a href="/magazine/artist-presentations/" class="section-tab">Artist Presentations</a>
      <a href="/magazine/color/" class="section-tab">Color</a>
    </div>

    <div style="margin-top:1rem;margin-bottom:2.5rem;text-align:right">
      <a href="https://forms.gle/usHJPEGHajfUXFjh8" class="submit-cta" target="_blank" rel="noopener">Submit a book recommendation</a>
    </div>

    <div style="max-width:760px">
      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;color:var(--gray-text);margin-bottom:2.5rem">Books shape how we see. Here we share what we're reading — not reviews, but honest encounters with books that have changed how we think about making, being, and existing as artists in the world.</p>
      ${booksHtml}
    </div>
  </div>
</div>
`;

  return baseTemplate({
    title: 'Books & Ideas',
    description: 'Book recommendations from the VSG artist community — what we\'re reading and why.',
    body,
    activePage: 'magazine'
  });
}

// ---- REFLECTIONS SECTION ----

function buildReflections(reflections) {
  const articleCards = reflections.map(a => articleCard({
    title: a.title,
    date: a.date,
    section: a.section,
    excerpt: a.excerpt,
    cover: a.cover || a.card_image || null,
    url: `/magazine/reflections/${a.slug}/`
  })).join('\n');

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">VSG Magazine — Reflections</p>
    <h1>How do contemporary artists think?</h1>
    <p class="intro">A living archive — built in real time, one artist at a time. Every response is a timestamp: what artists think now, how they work now, what they are making now.</p>
  </div>
</div>

<div class="section-block" style="background:var(--gray-light)">
  <div class="container">
    <div class="reflections-intro-grid">
      <div class="reflections-intro-image">
        <img src="/assets/images/reflections-poster.jpg" alt="How do contemporary artists think? A living archive built in real time." loading="lazy">
      </div>
      <div class="reflections-intro-text">
        <p class="section-label">The Archive</p>
        <h2 class="section-title">Three questions. Every artist. No deadline.</h2>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.8;color:var(--gray-text);margin-bottom:1.5rem">
          This section exists because no one is systematically recording how working artists actually think — not critics, not institutions, not algorithms. We are. Each contribution is a document: a single artist's perspective, at a specific moment in time, answering the same three questions every contributor answers.
        </p>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.8;color:var(--gray-text);margin-bottom:2rem">
          In ten years, this will be a genuine archive of contemporary artistic thought. The first responses matter most. They are the foundation.
        </p>

        <div class="reflections-questions">
          <div class="reflection-question">
            <span class="reflection-q-number">01</span>
            <p class="reflection-q-text">What is good artwork?</p>
          </div>
          <div class="reflection-question">
            <span class="reflection-q-number">02</span>
            <p class="reflection-q-text">What does it mean to be a successful artist today?</p>
          </div>
          <div class="reflection-question">
            <span class="reflection-q-number">03</span>
            <p class="reflection-q-text">What is the project you are working on right now?</p>
          </div>
        </div>

        <div style="margin-top:2.5rem;padding:1.5rem;border:1px solid var(--gray-mid);background:white">
          <p style="font-family:var(--font-mono);font-size:0.75rem;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:0.75rem">Contribute your reflection</p>
          <p style="font-family:var(--font-serif);font-size:0.9rem;color:var(--gray-text);line-height:1.6;margin-bottom:1.25rem">Open to any working artist. Answer in your own language. Any length. No image required — though you are welcome to include one. Your response will be published here with your name and the date.</p>
          <a href="https://forms.gle/usHJPEGHajfUXFjh8" class="btn btn-primary" target="_blank" rel="noopener">Submit your reflection</a>
        </div>
      </div>
    </div>
  </div>
</div>

<div class="magazine-section">
  <div class="container">
    <div class="section-tabs">
      <a href="/magazine/" class="section-tab">All</a>
      <a href="/magazine/exhibitions-and-encounters/" class="section-tab">Exhibitions & Encounters</a>
      <a href="/magazine/books-and-ideas/" class="section-tab">Books & Ideas</a>
      <a href="/magazine/projects-and-research/" class="section-tab">Projects & Research</a>
      <a href="/magazine/reflections/" class="section-tab active">Reflections</a>
      <a href="/magazine/artist-presentations/" class="section-tab">Artist Presentations</a>
      <a href="/magazine/color/" class="section-tab">Color</a>
    </div>

    ${reflections.length > 0
      ? `<div class="grid-3">${articleCards}</div>`
      : `<div style="padding:3rem 0;text-align:center">
          <p style="font-family:var(--font-mono);font-size:0.8rem;letter-spacing:0.06em;text-transform:uppercase;color:var(--gray-text);margin-bottom:0.75rem">No responses yet</p>
          <p style="font-family:var(--font-serif);font-size:1rem;color:var(--gray-text)">Be among the first artists in this archive.</p>
          <a href="https://forms.gle/usHJPEGHajfUXFjh8" class="btn btn-primary" style="margin-top:1.25rem;display:inline-block" target="_blank" rel="noopener">Submit your reflection</a>
        </div>`
    }
  </div>
</div>
`;

  return baseTemplate({
    title: 'Reflections',
    description: 'A living archive of how contemporary artists think — three questions, answered by artists from around the world.',
    body,
    activePage: 'magazine'
  });
}

// ---- ARTICLE PAGE ----

function buildArticle(article, sectionSlug) {
  const coverHtml = article.cover
    ? `<div class="article-cover"><img src="${article.cover}" alt="${article.title}">${article.cover_caption ? `<p style="font-family:var(--font-mono);font-size:0.75rem;letter-spacing:0.04em;color:var(--gray-text);margin-top:0.6rem">${article.cover_caption}</p>` : ''}</div>`
    : '';

  // Auto-gallery: scan for main gallery and named sub-galleries
  // Main: assets/images/gallery/[slug]/  → label "Exhibition Photos"
  // Sub:  assets/images/gallery/[slug]-[name]/ → label derived from [name]
  const galleryBase = path.join('assets', 'images', 'gallery');
  let galleryHtml = '';
  if (fs.existsSync(galleryBase)) {
    const allDirs = fs.readdirSync(galleryBase)
      .filter(d => d === article.slug || d.startsWith(article.slug + '-'))
      .sort();
    let offset = 0;
    const grids = allDirs.map(dir => {
      const dirPath = path.join(galleryBase, dir);
      const images = fs.readdirSync(dirPath)
        .filter(f => /\.(jpe?g|png|webp)$/i.test(f))
        .sort();
      if (images.length === 0) return '';
      const suffix = dir === article.slug ? '' : dir.slice(article.slug.length + 1);
      const label = suffix === ''
        ? 'Exhibition Photos'
        : suffix.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      const imgs = images.map((f, i) => {
        return `<figure class="gallery-thumb" data-index="${offset + i}">
  <img src="/assets/images/gallery/${dir}/${f}" alt="" loading="lazy">
</figure>`;
      }).join('\n');
      offset += images.length;
      return `<div class="article-gallery">
  <p class="section-label" style="margin-bottom:1.5rem">${label}</p>
  <div class="gallery-grid">${imgs}</div>
</div>`;
    }).filter(Boolean).join('\n\n');

    if (grids) {
      galleryHtml = grids + `
<div id="lightbox" class="lightbox" role="dialog" aria-modal="true" aria-hidden="true">
  <button class="lightbox-close" aria-label="Close">&times;</button>
  <button class="lightbox-prev" aria-label="Previous">&#8592;</button>
  <button class="lightbox-next" aria-label="Next">&#8594;</button>
  <div class="lightbox-img-wrap"><img id="lightbox-img" src="" alt=""></div>
  <div class="lightbox-counter"></div>
</div>`;
    }
  }

  const videoHtml = article.video
    ? `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;margin:2em 0">
        <iframe src="https://www.youtube.com/embed/${article.video.split('/').pop().split('?')[0]}"
          style="position:absolute;top:0;left:0;width:100%;height:100%;border:none"
          allowfullscreen loading="lazy" title="${article.title}"></iframe>
      </div>`
    : '';

  const instagramHtml = article.instagram
    ? `<div class="instagram-embed">
        <blockquote class="instagram-media" data-instgrm-captioned
          data-instgrm-permalink="${article.instagram}"
          data-instgrm-version="14">
        </blockquote>
        <script async src="//www.instagram.com/embed.js"></script>
      </div>`
    : '';

  const body = `
<div class="article-body">
  <div class="article-header">
    <p class="section-label"><a href="/magazine/${sectionSlug}/" style="color:inherit">${article.section}</a></p>
    <h1>${article.title}</h1>
    ${article.deck ? `<p class="article-deck" style="font-family:var(--font-serif);font-size:1.15rem;line-height:1.6;font-style:italic;color:var(--gray-text);margin-top:0.75rem;max-width:640px">${article.deck}</p>` : ''}
    <div class="article-meta">
      ${article.author ? `<span class="article-meta-item">By ${article.author}</span>` : ''}
      <time class="article-meta-item" datetime="${isoDate(article.date)}">${article.date_label ? `${article.date_label} ` : ''}${formatDate(article.date)}</time>
      ${article.original_date ? `<span class="article-meta-item">Originally published ${formatDate(article.original_date)}</span>` : ''}
    </div>
  </div>

  ${coverHtml}
  ${videoHtml}

  <div class="article-text">
    ${article.body}
  </div>

  ${instagramHtml}
</div>

${galleryHtml}
`;

  return baseTemplate({
    title: article.title,
    description: article.excerpt || '',
    body,
    activePage: 'magazine',
    canonical: article.canonical || '',
    noindex: !!article.unlisted,
    og: article.unlisted ? null : {
      title: article.title,
      description: article.deck || article.excerpt || '',
      url: `https://virtualstudiogroups.com/magazine/${sectionSlug}/${article.slug}/`,
      image: (article.cover || article.card_image) ? `https://virtualstudiogroups.com${article.cover || article.card_image}` : '',
      author: article.author || ''
    }
  });
}

// ---- MEETINGS LIST PAGE ----

function buildMeetings(meetings) {
  const items = meetings.map(m => `<a href="/meetings/${m.slug}/" class="meeting-item">
  <time class="meeting-date">${formatDate(m.date)}</time>
  <div class="meeting-title">${m.title}</div>
  ${m.excerpt ? '<p class="meeting-excerpt">' + m.excerpt + '</p>' : ''}
</a>`).join('');

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">Community</p>
    <h1>Meeting Notes</h1>
    <p class="intro">VSG meets every Sunday evening. These are summaries of what we talked about — for members who missed a session, and for anyone curious about how the community works.</p>
  </div>
</div>

<div class="section-block">
  <div class="container" style="max-width:760px">
    ${meetings.length > 0
      ? '<div class="meeting-list">' + items + '</div>'
      : '<p style="font-family:var(--font-mono);font-size:0.8rem;color:var(--gray-text)">Meeting notes coming soon.</p>'
    }
  </div>
</div>
`;

  return baseTemplate({
    title: 'Meeting Notes',
    description: 'VSG meeting summaries — what we talked about each Sunday.',
    body,
    activePage: 'community'
  });
}

function buildMeetingPage(meeting) {
  const body = `
<div class="article-body">
  <div class="article-header">
    <p class="section-label"><a href="/meetings/" style="color:inherit">Meeting Notes</a></p>
    <h1>${meeting.title}</h1>
    <div class="article-meta">
      <time class="article-meta-item" datetime="${meeting.date}">${formatDate(meeting.date)}</time>
    </div>
  </div>
  <div class="article-text">
    ${meeting.body}
  </div>
</div>
`;

  return baseTemplate({
    title: meeting.title,
    description: meeting.excerpt || 'VSG meeting notes',
    body,
    activePage: 'community'
  });
}

// ---- PROJECTS PAGE ----

function buildProjects(reflections) {
  const dreamImages = [
    '635c6c47-85ba-4bdf-8be9-b057a20dfe49_1_102_o.jpeg',
    '6d42ff9d-de87-4f2d-88ed-dea288cf8751_1_201_a.jpeg',
    '59d2247f-c08d-4d91-9073-af018a9c40ad_1_201_a.jpeg',
    '4db3371a-0dd4-4d85-b6c2-98413a5a72e1_1_102_o.jpeg',
    'f19a01dc-d7fa-4f77-92cc-97a04258fade.jpeg',
    'd5407804-cceb-4627-a48a-80d38cfad056.jpeg',
    '35c03956-6a12-4b66-a432-cf1560820de1.jpeg',
    '46eb8a1a-ebac-40e6-978d-af75b55d493f.jpeg',
    '9667d997-be52-4b2a-ae34-d06f9ba580ce.jpeg',
    '08bd1034-f7bc-41f0-bbc7-46e544ee5e8a.jpeg',
    '27ae890f-5916-41f7-a484-f97e47b8f850.jpeg',
    '8611317f-29e6-4912-9136-bb75e8a54747.jpeg',
    '89e179ce-d384-4f5b-aff3-6f26b7bc13b4_1_102_o.jpeg',
    '4e061fc0-a265-4163-b0c4-4bbccb85b2c0_1_201_a.jpeg',
    '33afc3ab-a200-4deb-a640-fddb9a00b193.jpeg',
    '5d65206e-14f6-409a-909e-7f1c7896e51b_1_102_o.jpeg',
    'ab6254b1-1137-4834-a95c-86b76d4b7ff1.jpeg',
    '868c658e-88b6-4c33-8ae8-0ba4321df2eb_1_201_a.jpeg',
    'eef98f48-fc68-4616-ad22-53a89602672f_1_102_o.jpeg',
    '20-river-reishi.jpeg',
    'b9f2caf1-b116-4bc8-9eb8-34d4181a0404.jpg',
    'b3ffd139-99b2-4cc6-9ea9-4b954f57e13a.jpg',
  ];

  const dreamArtists = [
    'Gordana Žikić','Bosko Begovic','Theresa Wilshusen','Ilija Dincic',
    'Raymond Watson','Cassandra Stubbington','Ylva Eklöf','Paula Elion',
    'Predrag Damjanovic','Elena Greta Falcini','Kai Rennes','Juan David Gallindo',
    'Juan Antonio Cerezuela','Juan Pablo Meneses','Katarina Rasic','Zey Öztaşdelen',
    'Genevieve Leavold','Åsa Ekman','Seb Bradshaw','River Reishi','Rosie Hearne'
  ];

  const dreamGrid = dreamImages.map((img, i) => {
    const artist = dreamArtists[i] || '';
    return `<div class="dream-item" title="${artist}">
  <img src="/assets/images/dreams/${img}" alt="${artist ? 'Dream image by ' + artist : 'Dream archive image'}" loading="lazy">
</div>`;
  }).join('\n');

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">Projects</p>
    <h1>Ongoing projects of Virtual Studio Groups</h1>
    <p class="intro">Collaborative projects that grow from our community — archives, exhibitions, and open invitations to participate.</p>
  </div>
</div>

<div class="section-block" style="background:var(--accent);color:#fff;padding:2rem 0">
  <div class="container" style="display:flex;align-items:center;justify-content:space-between;gap:1.5rem;flex-wrap:wrap">
    <div style="display:flex;align-items:center;gap:2rem;flex-wrap:wrap">
      <div style="background:#fff;padding:0.5rem 0.9rem;flex-shrink:0;display:flex;align-items:center"><img src="/assets/images/exhibitions/swab-offsite-2026/swab-logo.png" alt="Swab Barcelona" style="height:40px;width:auto;display:block"></div>
      <div>
        <p style="font-family:var(--font-mono);font-size:0.8rem;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.4rem">8–11 October 2026 · Barcelona</p>
        <p style="font-family:var(--font-serif);font-size:1.1rem;margin-bottom:0.25rem"><strong>What a Place Holds</strong> — VSG at Swab Barcelona</p>
        <p style="font-family:var(--font-serif);font-size:0.95rem;line-height:1.7">Fifteen works that take their material from a site, stay with one place for years, or use space nobody built for art. Within Porous Practices by CasCaDas ArtSpace, in Swab's OFF-Site programme. Enter it here, or by QR code at Stand OFF3.</p>
      </div>
    </div>
    <a href="/projects/swab-offsite-2026/" style="font-family:var(--font-mono);font-size:0.8rem;letter-spacing:0.08em;text-transform:uppercase;color:#fff;border:1px solid rgba(255,255,255,0.6);padding:0.65rem 1.25rem;white-space:nowrap;flex-shrink:0">View Exhibition →</a>
  </div>
</div>

<div class="section-block">
  <div class="container">
    <div class="grid-2" style="gap:4rem;align-items:start">
      <div>
        <p class="section-label">Open Archive</p>
        <h2 class="section-title">DREAMS</h2>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;color:var(--gray-text);margin-bottom:1rem">This project began with the exhibition <a href="/magazine/exhibitions-and-encounters/juxtapose-2025/"><em>Dreams</em></a>, Juxtapose Art Fair, Aarhus, Denmark, June 2025 — a collective wall of dream images.</p>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;color:var(--gray-text);margin-bottom:1rem">Now it continues as an open, ongoing archive. We invite artists to send us their dream images: at least one, or a series. The only requirement is a <strong>square format</strong> (so it can be printed on Instax photo paper and added to the collective wall in future exhibitions).</p>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;color:var(--gray-text);margin-bottom:1.5rem">Each image can stand alone as a glimpse into one artist's interior landscape — yet together they form a collective dream. This is a living project, always expanding, like dreams themselves: unfinished, open-ended, and constantly transforming.</p>

        <div style="border:1px solid var(--gray-mid);padding:1.5rem;margin-bottom:1.5rem">
          <h3 style="font-size:0.875rem;font-weight:700;margin-bottom:0.75rem;font-family:var(--font-mono);letter-spacing:0.06em;text-transform:uppercase">How to participate</h3>
          <ul style="font-size:0.875rem;color:var(--gray-text);padding-left:1.25em;line-height:1.75">
            <li>Send at least one square-format image (or more, as a series).</li>
            <li>The image can be anything you consider a dream: a photo of an artwork, a spontaneous photo shot, a digital collage, an object, something symbolic, abstract, or deeply personal.</li>
            <li>Please include a link to your website or Instagram.</li>
          </ul>
        </div>

        <a href="mailto:virtualstudiogroups@gmail.com" class="btn btn-primary">Send your dream image</a>

        <p style="margin-top:1.5rem;font-family:var(--font-serif);font-style:italic;font-size:0.875rem;color:var(--gray-text)">In time, this growing collection may evolve into new exhibitions, seasonal themes (Nightmare, Recurring Dream, Forgotten Dream, Collective Dream), or even a printed book — a tactile dream object. A wall of dreams, slowly unfolding.</p>
      </div>
      <div>
        <div class="dreams-grid">
          ${dreamGrid}
        </div>
      </div>
    </div>
  </div>
</div>

<div class="section-block">
  <div class="container">
    <p class="section-label">Exhibitions</p>
    <h2 class="section-title" style="margin-bottom:2rem">Where VSG has shown</h2>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1.5rem" class="exh-past-grid">

      <a href="/projects/swab-offsite-2026/" style="display:block;color:inherit;border:1px solid var(--gray-mid);padding:1.5rem;text-decoration:none">
        <p style="font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--gray-text);margin-bottom:0.75rem">8–11 October 2026 · Barcelona</p>
        <p style="font-family:var(--font-serif);font-size:1.15rem;margin-bottom:0.5rem"><strong>What a Place Holds</strong></p>
        <p style="font-family:var(--font-serif);font-size:0.9rem;line-height:1.7;color:var(--gray-text);margin-bottom:1rem">Swab Barcelona, OFF-Site, within Porous Practices by CasCaDas ArtSpace. Nineteen works, online.</p>
        <span style="font-family:var(--font-mono);font-size:0.75rem;letter-spacing:0.06em;color:var(--accent)">Enter the exhibition →</span>
      </a>

      <a href="/projects/tryst-2026/" style="display:block;color:inherit;border:1px solid var(--gray-mid);padding:1.5rem;text-decoration:none">
        <p style="font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--gray-text);margin-bottom:0.75rem">7–9 August 2026 · Torrance, California</p>
        <p style="font-family:var(--font-serif);font-size:1.15rem;margin-bottom:0.5rem"><strong>VSG at TRYST</strong></p>
        <p style="font-family:var(--font-serif);font-size:0.9rem;line-height:1.7;color:var(--gray-text);margin-bottom:1rem">The physical booth at the TRYST International Alternative Art Fair. Seventeen artists, with photographs and film from the fair.</p>
        <span style="font-family:var(--font-mono);font-size:0.75rem;letter-spacing:0.06em;color:var(--accent)">See the booth →</span>
      </a>

      <a href="/projects/works-beyond-the-walls/" style="display:block;color:inherit;border:1px solid var(--gray-mid);padding:1.5rem;text-decoration:none">
        <p style="font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--gray-text);margin-bottom:0.75rem">7–9 August 2026 · Online</p>
        <p style="font-family:var(--font-serif);font-size:1.15rem;margin-bottom:0.5rem"><strong>Works Beyond the Walls</strong></p>
        <p style="font-family:var(--font-serif);font-size:0.9rem;line-height:1.7;color:var(--gray-text);margin-bottom:1rem">The online component shown alongside the TRYST booth, for artists who could not travel.</p>
        <span style="font-family:var(--font-mono);font-size:0.75rem;letter-spacing:0.06em;color:var(--accent)">Enter the exhibition →</span>
      </a>

    </div>
  </div>
</div>


<div class="section-block" style="background:var(--gray-light)">
  <div class="container">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:3rem;align-items:start;margin-bottom:3rem">
      <div>
        <a href="/magazine/reflections/" style="display:block">
          <img src="/assets/images/reflections-poster.jpg" alt="Reflections Archive — How do contemporary artists think?" loading="lazy" style="width:100%;display:block">
        </a>
      </div>
      <div>
        <p class="section-label">Ongoing Project</p>
        <h2 class="section-title" style="margin-bottom:1.25rem">Reflections Archive</h2>
        <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.75;color:var(--gray-text);margin-bottom:1.5rem">Three questions. Every artist answers the same three questions. Together, the responses form a living archive of how contemporary artists actually think — built in real time, one artist at a time.</p>
        <div style="margin-bottom:2rem">
          <p style="font-family:var(--font-mono);font-size:0.8rem;color:var(--gray-text);margin-bottom:0.5rem">01 &nbsp; What is good artwork?</p>
          <p style="font-family:var(--font-mono);font-size:0.8rem;color:var(--gray-text);margin-bottom:0.5rem">02 &nbsp; What does it mean to be a successful artist today?</p>
          <p style="font-family:var(--font-mono);font-size:0.8rem;color:var(--gray-text)">03 &nbsp; What project are you working on right now?</p>
        </div>
        <div style="display:flex;gap:1rem;flex-wrap:wrap">
          <a href="/magazine/reflections/" class="btn btn-primary">Read the archive</a>
          <a href="https://forms.gle/usHJPEGHajfUXFjh8" class="btn btn-secondary" target="_blank" rel="noopener">Contribute your reflection</a>
        </div>
      </div>
    </div>
    ${reflections.length > 0
      ? '<div class="grid-3">' + reflections.slice(0, 3).map(a => articleCard({
          title: a.title,
          date: a.date,
          section: a.section,
          excerpt: a.excerpt,
          cover: a.cover || a.card_image || null,
          url: '/magazine/reflections/' + a.slug + '/'
        })).join('') + '</div>'
      : ''
    }
  </div>
</div>
`;

  return baseTemplate({
    title: 'Projects',
    description: 'Ongoing projects of Virtual Studio Groups — the DREAMS archive and future collaborations.',
    body,
    activePage: 'projects'
  });
}

// ---- EVENTS PAGE ----

function buildEvents(events) {
  const upcoming = events.filter(e => e.status === 'upcoming');
  const past = events.filter(e => e.status === 'past');

  function dateRange(e) {
    const d = new Date(e.date_start);
    if (!e.date_end) return formatDate(e.date_start);
    return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })} – ${new Date(e.date_end).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  }

  // Hero for a single upcoming/featured exhibition
  function featuredHero(e) {
    const range = dateRange(e);
    const imgHtml = e.image
      ? `<img src="${e.image}" alt="${e.title}" style="width:100%;height:100%;object-fit:contain;object-position:center;display:block;padding:0.75rem;box-sizing:border-box">`
      : `<div style="width:100%;height:100%;background:var(--gray-mid)"></div>`;
    const onlineTag = e.online_link
      ? `<a href="${e.online_link}" class="exh-online-tag">● Online Exhibition</a>`
      : '';
    const ctaBtn = e.online_link
      ? `<a href="${e.online_link}" class="exh-cta-btn">Enter the online exhibition →</a>`
      : (e.article_link ? `<a href="${e.article_link}" class="exh-cta-btn">Read more →</a>` : '');
    return `
<div style="background:var(--gray-light);border-bottom:1px solid var(--gray-mid)">
  <div class="container" style="padding-top:0;padding-bottom:0">
    <div class="exh-hero-grid">
      <div class="exh-hero-img" style="background:#fff;display:flex;align-items:center;justify-content:center">${imgHtml}</div>
      <div class="exh-hero-text">
        ${onlineTag}
        <p class="exh-hero-venue">${e.venue} · ${e.location}</p>
        <h2 style="font-family:var(--font-serif);font-size:clamp(1.4rem,3vw,2rem);font-weight:400;line-height:1.2;margin-bottom:1rem">${e.title}</h2>
        <p class="exh-hero-date">${range}</p>
        <p class="exh-hero-desc">${e.description}</p>
        ${ctaBtn}
      </div>
    </div>
  </div>
</div>`;
  }

  // Card for past exhibitions
  function pastCard(e) {
    const range = dateRange(e);
    const imgHtml = e.image
      ? `<div style="aspect-ratio:4/3;background:var(--gray-light);display:flex;align-items:center;justify-content:center;overflow:hidden"><img src="${e.image}" alt="${e.title}" loading="lazy" style="width:100%;height:100%;object-fit:${e.image_fit || 'cover'};display:block;padding:0.75rem;box-sizing:border-box"></div>`
      : `<div style="aspect-ratio:4/3;background:var(--gray-light)"></div>`;
    const onlineTag = e.online_link
      ? `<span style="display:inline-block;font-family:var(--font-mono);font-size:0.62rem;letter-spacing:0.1em;text-transform:uppercase;background:var(--accent);color:#fff;padding:0.15rem 0.5rem;margin-left:0.5rem;vertical-align:middle">Online</span>`
      : '';
    const inner = `
  ${imgHtml}
  <div style="padding:1rem 0 0.5rem">
    <p style="font-family:var(--font-sans);font-size:0.95rem;font-weight:600;margin-bottom:0.25rem">${e.title}${onlineTag}</p>
    <p style="font-family:var(--font-mono);font-size:0.72rem;color:var(--gray-text);margin-bottom:0.2rem">${e.venue} · ${e.location}</p>
    <p style="font-family:var(--font-mono);font-size:0.7rem;color:var(--gray-text)">${range}${e.artists_count ? ` · ${e.artists_count} artists` : ''}</p>
  </div>`;
    const href = e.article_link || e.online_link;
    return href
      ? `<a href="${href}" style="display:block;color:inherit;border:1px solid var(--gray-mid);padding:0;text-decoration:none;transition:border-color 0.15s" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--gray-mid)'">${inner}</a>`
      : `<div style="border:1px solid var(--gray-mid)">${inner}</div>`;
  }

  const featuredHtml = upcoming.length > 0
    ? upcoming.map(featuredHero).join('')
    : '';

  const pastHtml = past.length > 0
    ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1.5rem">
        ${past.map(pastCard).join('')}
       </div>`
    : '<p style="font-family:var(--font-mono);font-size:0.8rem;color:var(--gray-text)">No past exhibitions yet.</p>';

  const body = `
<style>
.exh-hero-grid { display: grid; grid-template-columns: 1fr 1fr; min-height: 420px; }
.exh-hero-img { min-height: 200px; }
.exh-hero-text { padding: 3rem 2.5rem; display: flex; flex-direction: column; justify-content: center; }
.exh-online-tag { display:inline-block;font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;background:var(--accent);color:#fff;padding:0.25rem 0.7rem;margin-bottom:1rem;text-decoration:none; }
.exh-hero-venue { font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--gray-text);margin-bottom:0.75rem; }
.exh-hero-date { font-family:var(--font-mono);font-size:0.78rem;letter-spacing:0.06em;color:var(--gray-text);margin-bottom:1.25rem; }
.exh-hero-desc { font-family:var(--font-serif);font-size:0.95rem;line-height:1.75;color:var(--gray-text);margin-bottom:2rem; }
.exh-cta-btn { display:inline-block;font-family:var(--font-mono);font-size:0.78rem;letter-spacing:0.08em;text-transform:uppercase;background:var(--accent);color:#fff;padding:0.75rem 1.5rem;min-height:48px;line-height:1.8;align-self:flex-start;text-decoration:none; }
@media (max-width: 720px) {
  .exh-hero-grid { grid-template-columns: 1fr; min-height: 0; }
  .exh-hero-img { min-height: 0; height: auto; padding: 0.75rem; box-sizing: border-box; }
  .exh-hero-img img { width: 100% !important; max-width: 100%; height: auto !important; max-height: 60vh; object-fit: contain !important; padding: 0 !important; }
  .exh-hero-text { padding: 1.5rem 1.25rem 2rem; }
  .exh-online-tag { font-size:0.85rem; padding:0.35rem 0.9rem; margin-bottom:1.25rem; }
  .exh-hero-venue { font-size:0.85rem; color:#444; }
  .exh-hero-date { font-size:0.9rem; color:#444; }
  .exh-hero-desc { font-size:1rem; color:#333; }
  .exh-cta-btn { font-size:0.95rem; padding:0.9rem 1.75rem; }
  .exh-past-grid { grid-template-columns: 1fr 1fr !important; }
}
@media (max-width: 480px) {
  .exh-past-grid { grid-template-columns: 1fr !important; }
}
</style>

<div class="page-hero">
  <div class="container">
    <p class="section-label">Exhibitions</p>
    <h1>Exhibitions</h1>
    <p class="intro">From Denmark to Spain, from Stockholm to Los Angeles — VSG artists meet online but exhibit worldwide.</p>
  </div>
</div>

${featuredHtml ? `
<div class="section-block" style="padding:0">
  <div class="container" style="padding-top:0;padding-bottom:0">
    <p class="section-label" style="padding-top:2rem">Current &amp; Upcoming</p>
  </div>
  ${featuredHtml}
</div>` : ''}

<div class="section-block">
  <div class="container">
    <p class="section-label" style="margin-bottom:1.5rem">Past Exhibitions</p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1.5rem" class="exh-past-grid">
      ${past.map(pastCard).join('')}
    </div>
  </div>
</div>
`;

  return baseTemplate({
    title: 'Exhibitions',
    description: 'VSG exhibitions — from Denmark to Spain, from Stockholm to Los Angeles. Group shows, art fairs, and hybrid exhibitions worldwide.',
    body,
    activePage: 'events'
  });
}

// ---- NETWORK PAGE ----

function buildNetwork() {
  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">Network</p>
    <h1>Partners &amp; Collaborations</h1>
    <p class="intro">VSG exists within a wider ecosystem of artist-run spaces, residencies, and peer networks. These are the organisations we are most closely connected to — through shared founding, ongoing exchange, and a common belief in what art communities can be.</p>
  </div>
</div>

<div class="section-block">
  <div class="container">
    <div class="network-org">
      <div class="network-org-header">
        <div style="display:flex;align-items:center;gap:1.5rem">
          <img src="/assets/images/bair-logo.jpg" alt="BAIR logo" style="width:80px;height:80px;object-fit:contain;flex-shrink:0">
          <div>
            <p class="section-label">Co-founded by VSG · Belgrade, Serbia · Est. 2012</p>
            <h2 class="section-title">Belgrade Artist in Residence (BAIR)</h2>
          </div>
        </div>
        <a href="https://belgradeartistinresidence.wordpress.com" class="btn btn-outline" target="_blank" rel="noopener">Visit BAIR →</a>
      </div>

      <p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.8;color:var(--gray-text);margin-bottom:1.5rem">Belgrade Artist in Residence is a self-directed, tailor-made residency hosted by Center424 — an artist-run non-profit at the heart of Belgrade's independent art scene. Since 2012, BAIR has offered artists from around the world a residency that adapts to how artists actually work today.</p>

      <p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.8;color:var(--gray-text);margin-bottom:2rem">BAIR is hybrid: a physical base in Belgrade, extended by an active virtual community that keeps the exchange alive long after the residency ends. That virtual community is Virtual Studio Groups. VSG is not an add-on to the residency — it is built into its structure.</p>

      <div class="network-pillars">
        <div class="network-pillar">
          <div class="network-pillar-n">01</div>
          <h3>In-person residency in Belgrade</h3>
          <p>Studio time, city immersion, curatorial support, and on-ground community in Serbia's most active arts neighbourhood.</p>
        </div>
        <div class="network-pillar">
          <div class="network-pillar-n">02</div>
          <h3>Virtual Studio Groups (VSG)</h3>
          <p>Weekly two-hour sessions with approximately sixty curated international artists. Feedback, collaboration, and continuity — from anywhere in the world.</p>
        </div>
        <div class="network-pillar">
          <div class="network-pillar-n">03</div>
          <h3>Exchange with The Local AIR, Valencia</h3>
          <p>An ongoing partnership providing reciprocal opportunities for artists between Belgrade and Valencia, Spain.</p>
        </div>
      </div>

      <div class="network-meta">
        <p>BAIR is artist-run and self-supported. Artists cover program fees and living costs; the team provides conceptual guidance, project feedback, documentation support, and invitation letters for grant applications.</p>
        <p style="margin-top:0.75rem"><strong>Apply or enquire:</strong> <a href="mailto:belgradeair@gmail.com">belgradeair@gmail.com</a></p>
      </div>
    </div>
  </div>
</div>

<div class="section-block" style="background:var(--gray-light)">
  <div class="container">
    <div class="network-org">
      <div class="network-org-header">
        <div style="display:flex;align-items:center;gap:1.5rem">
          <img src="/assets/images/the-local-air-logo.jpg" alt="The Local AIR logo" style="width:80px;height:80px;object-fit:contain;flex-shrink:0">
          <div>
            <p class="section-label">Exhibition partner · Valencia, Spain</p>
            <h2 class="section-title">The Local AIR Valencia</h2>
          </div>
        </div>
        <a href="https://thelocalairvalencia.weebly.com" class="btn btn-outline" target="_blank" rel="noopener">Visit The Local AIR →</a>
      </div>

      <p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.8;color:var(--gray-text);margin-bottom:1.5rem">The Local AIR Valencia is an artist-run workshop, gallery, and artist residency in Valencia, Spain. Founded and directed by Dr. Theresa Wilshusen — a multidisciplinary artist, curator, and VSG member — it promotes artistic and cultural exchange by connecting the local community in Valencia with international artists.</p>

      <p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.8;color:var(--gray-text);margin-bottom:1.5rem">In February 2026, The Local AIR Valencia hosted <em>El agua nos llama</em> — the first VSG group exhibition in Spain. Fifteen artists, fifteen relationships with water. The space has also shown solo work by individual VSG members, and the connection between our communities continues to grow.</p>

      <div class="network-meta">
        <p>The residency is self-directed and free to apply. Artists have access to a shared studio, accommodation, exhibition opportunities in the gallery, and connection to Valencia's emerging art scene.</p>
        <p style="margin-top:0.75rem"><strong>Director &amp; curator:</strong> Dr. Theresa Wilshusen</p>
      </div>
    </div>
  </div>
</div>

<div class="section-block">
  <div class="container">
    <div class="network-org">
      <div class="network-org-header">
        <div>
          <p class="section-label">Sister Network · International · Est. 2023</p>
          <h2 class="section-title">AIR Exchange Network</h2>
        </div>
        <a href="https://airexchangenetwork.wordpress.com" class="btn btn-outline" target="_blank" rel="noopener">Visit AIR Exchange →</a>
      </div>

      <p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.8;color:var(--gray-text);margin-bottom:1.5rem">A monthly conversation for people who run residencies and artist-run spaces.</p>

      <p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.8;color:var(--gray-text);margin-bottom:1.5rem">Running a space is often lonely. You make hundreds of small decisions, usually without anyone to ask, and a year later you find that someone else solved the same problem. We started this circle so that we can ask each other. Once a month, on the first Wednesday, we meet online, tell each other how it is going and try to help.</p>

      <div class="network-meta">
        <p>The first Wednesday of every month at 19:00 CET (Barcelona), for about an hour, on Zoom. Read more about the circle on the <a href="/community/">Community page</a>.</p>
        <p style="margin-top:0.75rem"><strong>Contact:</strong> <a href="mailto:virtualstudiogroups@gmail.com">virtualstudiogroups@gmail.com</a></p>
      </div>
    </div>
  </div>
</div>

<div class="section-block" style="background:var(--gray-light)">
  <div class="container">
    <div class="network-org">
      <div class="network-org-header">
        <div>
          <p class="section-label">Magazine collaboration &middot; Stockholm, Sweden</p>
          <h2 class="section-title">Tarantula: Authors and Art</h2>
        </div>
        <a href="https://tarantulaauthorsandart.substack.com" class="btn btn-outline" target="_blank" rel="noopener">Visit Tarantula &rarr;</a>
      </div>

      <p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.8;color:var(--gray-text);margin-bottom:1.5rem">A magazine published from Stockholm by writer and editor Maja Milanovic. Featured Gordana Zikic as its October 2025 artist. Milanovic's essay <em>It's Never Too Late to Say Goodbye (or Hello)</em> appears in VSG Magazine.</p>

      <div class="network-meta">
        <p><strong>Read the essay:</strong> <a href="/magazine/reflections/never-too-late-to-say-goodbye/">It's Never Too Late to Say Goodbye (or Hello)</a></p>
        <p style="margin-top:0.75rem"><strong>Read the interview:</strong> <a href="https://tarantulaauthorsandart.substack.com/p/invisibilia-weaving-ancient-practices" target="_blank" rel="noopener">Invisibilia: Weaving Ancient Practices, Memory, and Modern Expression</a></p>
      </div>
    </div>
  </div>
</div>

<div class="section-block">
  <div class="container">
    <div class="join-block">
      <h2>Interested in collaborating?</h2>
      <p>If you run an artist-run space, residency, or peer network and are interested in exchange — we would like to hear from you.</p>
      <a href="mailto:virtualstudiogroups@gmail.com" class="btn btn-primary">virtualstudiogroups@gmail.com</a>
    </div>
  </div>
</div>
`;

  return baseTemplate({
    title: 'Network',
    description: 'VSG partner organisations and collaborations — Belgrade Artist in Residence (BAIR), The Local AIR Valencia, AIR Exchange Network, and Tarantula: Authors and Art.',
    body,
    activePage: 'network'
  });
}

// ---- RESOURCES PAGE ----

function buildResources() {
  const sections = [
    {
      title: 'Artist Residencies',
      items: [
        { name: 'Resartis', url: 'https://resartis.org', desc: 'The global network of artist residencies. Search hundreds of open calls, programs, and opportunities worldwide.' },
        { name: 'TransArtists', url: 'https://www.transartists.org', desc: 'Information on artist residencies and exchanges — one of the most comprehensive databases available.' },
        { name: 'ArtConnect', url: 'https://www.artconnect.com', desc: 'Platform connecting artists with opportunities: residencies, open calls, exhibitions, and grants.' },
        { name: 'CuratorSpace', url: 'https://www.curatorspace.com/opportunities', desc: 'Open calls for artists — exhibitions, commissions, residencies, awards and art fairs, searchable and updated daily.' },
      ]
    },
    {
      title: 'Funding & Grants',
      items: [
        { name: 'Creative Europe', url: 'https://culture.ec.europa.eu/creative-europe', desc: 'EU funding programme for the cultural and creative sectors. Supports projects, mobility, and co-productions.' },
        { name: 'Artsy Open Calls', url: 'https://www.artsy.net/articles/artsy-editorial-open-calls', desc: 'Regularly updated list of open calls for artists — exhibitions, prizes, residencies, and publications.' },
        { name: 'ArtCurator', url: 'https://artcurator.org/en/grants/', desc: 'Curated database of international grants for artists, with deadlines, eligibility and funding details checked on the organisers\' own websites.' },
        { name: 'On the Move', url: 'https://on-the-move.org/news', desc: 'The information network for cultural mobility: open calls, travel and mobility funding, and residencies for artists and cultural professionals.' },
      ]
    },
    {
      title: 'Artist Communities & Networks',
      items: [
        { name: 'Virtual Studio Groups', url: 'https://virtualstudiogroups.com', desc: 'Our own peer community — Sunday meetings, artist interviews, and collective projects. You are already here.' },
        { name: 'Belgrade Artist in Residence (BAIR)', url: 'https://belgradeartistinresidence.wordpress.com', desc: 'Collaborator. Self-directed, tailor-made residency in Belgrade, Serbia, running since 2012, and the place where VSG began.' },
        { name: 'Tarantula: Authors and Art', url: 'https://tarantulaauthorsandart.substack.com', desc: 'Collaborator. A magazine published from Stockholm by writer and editor Maja Milanovic, with interviews and essays on artists and writers.' },
        { name: 'AIR Exchange Network', url: 'https://airexchangenetwork.wordpress.com', desc: 'Sister site to VSG. A peer circle for residency organizers and artist-run space directors — monthly online meetings.' },
        { name: 'The Local AIR Valencia', url: 'https://thelocalairvalencia.weebly.com', desc: 'Artist-run workshop, gallery, and residency in Valencia, Spain. Founded by Dr. Theresa Wilshusen. Host of VSG\'s first exhibition in Spain.' },
      ]
    }
  ];

  const sectionsHtml = sections.map(s => `
<div class="resources-section">
  <h2>${s.title}</h2>
  ${s.items.map(item => `
  <div class="resource-item">
    <div>
      <div class="resource-name"><a href="${item.url}" target="_blank" rel="noopener">${item.name}</a></div>
      <div class="resource-desc">${item.desc}</div>
    </div>
    <a href="${item.url}" class="resource-link" target="_blank" rel="noopener">Visit →</a>
  </div>`).join('')}
</div>`).join('');

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">Resources</p>
    <h1>Useful links for artists</h1>
    <p class="intro">A curated list of tools, platforms, and organisations that VSG members find genuinely useful — residencies, funding, open calls, and communities.</p>
  </div>
</div>

<div class="section-block">
  <div class="container" style="max-width:800px">
    ${sectionsHtml}
  </div>
</div>
`;

  return baseTemplate({
    title: 'Resources',
    description: 'Curated links for artists — residencies, grants, open calls, and communities.',
    body,
    activePage: 'resources'
  });
}

// ---- SUPPORT PAGE ----

function buildSalonsPage() {
  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">Salons</p>
    <h1>Salons</h1>
    <p class="intro">Open conversations for anyone curious about art and ideas. Each salon begins with a short, prepared talk by Gordana Zikic, Bosko Begovic, or both — and then opens into discussion with everyone in the room. Online, small groups, about 90 minutes.</p>
  </div>
</div>

<div class="section-block">
  <div class="container" style="max-width:720px">
    <p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.85;margin:0 0 1.25rem">The topics come from what we write in VSG Magazine and from fourteen years of running artist residencies: how artists live and choose uncertainty; color, material and the sacred; ancient knowledge and new machines; attention, time and memory; and who decides what art is worth.</p>
    <p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.85;margin:0 0 1.25rem">The first series, <em>Thresholds</em>, begins in January 2027. First salon: <em>Who Decides What Art Is Worth?</em> — date coming soon.</p>
    <p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.85;margin:0 0 2.5rem">Our Sunday sessions for artists remain free, as always. Salons are a separate, ticketed programme open to everyone.</p>

    <div class="salons-signup" style="border:1px solid var(--gray-mid);padding:1.25rem 1.5rem">
      <p class="section-label" style="margin-bottom:0.5rem">Stay informed</p>
      <p style="font-family:var(--font-serif);font-size:1rem;line-height:1.7;margin:0">Signup opening soon — write to <a href="mailto:virtualstudiogroups@gmail.com?subject=Salons" style="color:inherit;border-bottom:1px solid currentColor">virtualstudiogroups@gmail.com</a> to be told first.</p>
    </div>
  </div>
</div>
`;

  return baseTemplate({
    title: 'Salons',
    description: 'VSG Salons — open online conversations about art and ideas, led by Gordana Zikic and Bosko Begovic. Small groups, about 90 minutes. First series, Thresholds, begins January 2027.',
    body,
    activePage: 'salons'
  });
}

function buildSupportPage() {
  const monthlyTiers = [
    { name: 'Friend', price: '€5', highlight: false },
    { name: 'Supporter', price: '€15', highlight: true },
    { name: 'Patron', price: '€40', highlight: false }
  ];

  // Each row: [perk label, which tiers include it as booleans matching monthlyTiers order]
  const perkRows = [
    ['A short video visit to a VSG artist\'s studio, made just for our supporters, every three months', [true, true, true]],
    ['A digital artwork by Gordana Zikic, artist and co-founder of VSG, once a year', [false, true, true]],
    ['An invitation to a <a href="/salons/" style="color:inherit;border-bottom:1px solid currentColor">Salon</a> or a special online event, or to join a live VSG Sunday session as a guest', [false, false, true]]
  ];

  const checkCell = (included, highlight) => {
    const classes = ['support-table-check', included ? 'support-table-yes' : '', highlight ? 'support-table-highlight' : ''].filter(Boolean).join(' ');
    return `<td class="${classes}">${included ? '✓' : '—'}</td>`;
  };

  const tableHeaderCells = monthlyTiers.map(t => `
    <th class="${t.highlight ? 'support-table-highlight' : ''}">
      <span class="support-table-tier-name">${t.name}</span>
      <span class="support-table-tier-price">${t.price}<span class="support-table-tier-period">/mo</span></span>
    </th>`).join('');

  const tableRows = perkRows.map(([label, included]) => `
    <tr>
      <td class="support-table-perk">${label}</td>
      ${included.map((inc, i) => checkCell(inc, monthlyTiers[i].highlight)).join('')}
    </tr>`).join('');

  const ctaRow = `
    <tr class="support-table-cta-row">
      <td></td>
      ${monthlyTiers.map(t => `<td class="${t.highlight ? 'support-table-highlight' : ''}"><a href="https://ko-fi.com/gotzagotza" target="_blank" rel="noopener" class="btn btn-primary" style="font-size:0.75rem;padding:0.5rem 0.9rem">Support ${t.price}/mo</a></td>`).join('')}
    </tr>`;

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">Support</p>
    <h1>Support Virtual Studio Groups</h1>
    <p class="intro">VSG is built by artists, for artists — a free, peer-run community with no institutional funding. If you read the magazine, follow our exhibitions, or simply think this is worth keeping alive, here are a few ways to help.</p>
  </div>
</div>

<div class="section-block">
  <div class="container" style="max-width:900px">
    <div class="support-grid">
      <div class="support-card">
        <p class="section-label">Free</p>
        <h2>Subscribe to the Newsletter</h2>
        <p class="support-card-desc">New magazine articles, exhibition reports, and artist presentations — delivered to your inbox. No cost, unsubscribe any time.</p>
        <a href="https://vsgartmagazine.substack.com" target="_blank" rel="noopener" class="btn btn-primary">Subscribe on Substack</a>
      </div>
      <div class="support-card">
        <p class="section-label">One-Time</p>
        <h2>Buy VSG a Coffee</h2>
        <p class="support-card-desc">Any amount, any time — goes towards the website, Zoom and future exhibitions. You'll get a thank-you from us, and can be listed as a VSG supporter if you'd like.</p>
        <a href="https://ko-fi.com/gotzagotza" target="_blank" rel="noopener" class="btn btn-primary">Support on Ko-fi</a>
      </div>
    </div>

    <p class="section-label" style="margin-top:3.5rem;margin-bottom:0.5rem">Monthly Support</p>
    <p style="font-family:var(--font-serif);font-size:0.9rem;color:var(--gray-text);margin-bottom:1.75rem">For readers and friends who want to support VSG every month. This is not an artist membership: taking part in VSG, including the Sunday sessions, is always free. Each level includes everything in the one below it.</p>

    <div class="support-table-wrap">
      <table class="support-table">
        <thead><tr><th></th>${tableHeaderCells}</tr></thead>
        <tbody>
          ${tableRows}
          ${ctaRow}
        </tbody>
      </table>
    </div>

    <p style="margin-top:2rem;font-family:var(--font-serif);font-style:italic;font-size:0.875rem;color:var(--gray-text)">A printed piece, for larger annual support, is in the works — coming soon.</p>
  </div>
</div>
`;

  return baseTemplate({
    title: 'Support VSG',
    description: 'Support Virtual Studio Groups — subscribe to the free newsletter or become a Ko-fi supporter.',
    body,
    activePage: 'support'
  });
}

// ---- VIDEOS PAGE ----

function buildVideosPage(videoCategories) {
  function escHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function youtubeId(embedUrl) {
    const m = String(embedUrl || '').match(/embed\/([a-zA-Z0-9_-]+)/);
    return m ? m[1] : null;
  }

  function slugify(str) {
    return String(str).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  const activeCategories = videoCategories.filter(cat => cat.videos && cat.videos.length);

  let cardIndex = 0;
  const categoriesHtml = activeCategories
    .map((cat, catIdx) => {
      const cardsHtml = cat.videos.map(v => {
        const id = 'video-card-' + (cardIndex++);
        const ytId = youtubeId(v.embed);
        const poster = v.poster || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '');
        return `
    <div class="video-card" id="${id}">
      <div class="video-card-media" data-embed="${escHtml(v.embed)}" tabindex="0" role="button" aria-label="Play ${escHtml(v.title)}">
        ${poster ? `<img src="${escHtml(poster)}" alt="${escHtml(v.title)}" loading="lazy">` : ''}
        <span class="video-play-btn" aria-hidden="true">▶</span>
      </div>
      <div class="video-card-info">
        <p class="video-card-title">${escHtml(v.title)}</p>
        ${v.person ? `<p class="video-card-person">${escHtml(v.person)}</p>` : ''}
        ${v.description ? `<p class="video-card-desc">${escHtml(v.description)}</p>` : ''}
      </div>
    </div>`;
      }).join('');

      return `
<div class="video-category" id="video-cat-${slugify(cat.category)}"${catIdx > 0 ? ' hidden' : ''}>
  <h2 class="video-category-title">${escHtml(cat.category)} <span class="video-category-count">(${cat.videos.length})</span></h2>
  <div class="video-grid">${cardsHtml}</div>
</div>`;
    }).join('');

  const tabsHtml = activeCategories.map((cat, i) => {
    const slug = slugify(cat.category);
    return `<button class="video-tab${i === 0 ? ' active' : ''}" data-target="video-cat-${slug}">${escHtml(cat.category)}</button>`;
  }).join('');

  const hasVideos = activeCategories.length > 0;

  const body = `
<div class="page-hero">
  <div class="container">
    <p class="section-label">Videos</p>
    <h1>The VSG video archive</h1>
    <p class="intro">Artist interviews, Sunday meeting presentations, resident artist conversations from Belgrade AIR, and art fair tours — from our YouTube channel.</p>
  </div>
</div>

<div class="section-block">
  <div class="container">
    ${hasVideos ? `<div class="video-tabs">${tabsHtml}</div>` : ''}
    ${hasVideos ? categoriesHtml : '<p style="font-family:var(--font-serif);color:var(--gray-text)">Videos coming soon.</p>'}
  </div>
</div>

<script>
document.querySelectorAll('.video-card-media').forEach(function(el) {
  function play() {
    var embed = el.getAttribute('data-embed');
    if (!embed) return;
    el.innerHTML = '<iframe src="' + embed + '?autoplay=1" frameborder="0" allow="autoplay; fullscreen" allowfullscreen style="width:100%;height:100%;display:block"></iframe>';
  }
  el.addEventListener('click', play);
  el.addEventListener('keydown', function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
});
document.querySelectorAll('.video-tab').forEach(function(tab) {
  tab.addEventListener('click', function() {
    document.querySelectorAll('.video-tab').forEach(function(t) { t.classList.remove('active'); });
    document.querySelectorAll('.video-category').forEach(function(c) { c.hidden = true; });
    tab.classList.add('active');
    document.getElementById(tab.getAttribute('data-target')).hidden = false;
  });
});
</script>
`;

  return baseTemplate({
    title: 'Videos',
    description: 'The VSG video archive — artist interviews, Sunday meeting presentations, Belgrade AIR conversations, and art fair tours.',
    body,
    activePage: 'videos'
  });
}

// ---- RSS FEED ----

function buildRSS(allArticles) {
  const siteUrl = 'https://virtualstudiogroups.com';
  const sectionSlugs = {
    'Exhibitions and Encounters': 'exhibitions-and-encounters',
    'Books and Ideas': 'books-and-ideas',
    'Projects & Research': 'projects-and-research',
    'Reflections': 'reflections',
    'Artist Presentations': 'artist-presentations'
  };

  const sorted = [...allArticles].sort((a, b) => new Date(b.date) - new Date(a.date));

  const items = sorted.map(a => {
    const slug = sectionSlugs[a.section] || 'magazine';
    const url = `${siteUrl}/magazine/${slug}/${a.slug}/`;
    const date = new Date(a.date).toUTCString();
    const desc = (a.excerpt || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const title = a.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // Make image src absolute for RSS readers
    const fullHtml = (a.body || '').replace(/src="\/assets\//g, `src="${siteUrl}/assets/`);
    const cdata = `<![CDATA[${fullHtml}]]>`;
    return `  <item>
    <title>${title}</title>
    <link>${url}</link>
    <guid isPermaLink="true">${url}</guid>
    <pubDate>${date}</pubDate>
    <description>${desc}</description>
    <content:encoded>${cdata}</content:encoded>
  </item>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Virtual Studio Groups — Magazine</title>
    <link>${siteUrl}</link>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Articles, artist presentations, exhibitions and reflections from Virtual Studio Groups — an international online artist community.</description>
    <language>en</language>
    <image>
      <url>${siteUrl}/assets/images/vsg_logo_black-1.png</url>
      <title>Virtual Studio Groups</title>
      <link>${siteUrl}</link>
    </image>
${items}
  </channel>
</rss>`;
}

// ---- MAIN BUILD ----

// ---- WORKS BEYOND THE WALLS — hybrid exhibition online component ----

function buildExhibitionPage(artists, meta) {
  const artistsJson = JSON.stringify(artists);

  const gridCards = artists.map((a, i) => {
    const thumb = a.thumb
      ? `<img src="${a.thumb}" alt="${a.work}" loading="lazy">`
      : a.kind === 'images' && a.images && a.images[0]
      ? `<img src="${a.images[0].src}" alt="${a.images[0].caption || a.work}" loading="lazy">`
      : a.kind === 'video' && a.video && a.video.poster
        ? `<img src="${a.video.poster}" alt="${a.work}" loading="lazy">`
        : `<div class="wbtw-thumb-placeholder">${a.name.split(' ').map(w => w[0]).join('')}</div>`;
    const videoBadge = a.kind === 'video' ? `<span class="wbtw-video-badge">▶ Video</span>` : '';
    return `<button class="wbtw-card" data-index="${i}" aria-label="Open ${a.name} — ${a.work}">
  <div class="wbtw-card-image">${thumb}${videoBadge}</div>
  <div class="wbtw-card-info">
    <span class="wbtw-card-num">${String(i + 1).padStart(2, '0')}</span>
    <span class="wbtw-card-name">${a.name}</span>
    <em class="wbtw-card-work">${a.work}</em>
  </div>
</button>`;
  }).join('\n');

  const body = `
<style>
/* ── Page hero ── */
.wbtw-hero { padding: 4rem 0 3rem; border-bottom: 1px solid var(--gray-mid); }
.wbtw-hero .section-label { font-family: var(--font-mono); font-size: 0.75rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--gray-text); margin-bottom: 0.75rem; }
.wbtw-hero h1 { font-family: var(--font-serif); font-size: clamp(1.75rem, 4vw, 2.5rem); font-weight: 400; margin-bottom: 1.25rem; }
.wbtw-hero .intro { font-family: var(--font-serif); font-size: 1rem; line-height: 1.8; color: var(--gray-text); max-width: 640px; }

/* ── Grid ── */
.wbtw-section { padding: 3rem 0 5rem; }
.wbtw-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
@media (max-width: 900px) { .wbtw-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 540px) { .wbtw-grid { grid-template-columns: 1fr; } }

.wbtw-card { background: none; border: 1px solid var(--gray-mid); padding: 0; cursor: pointer; text-align: left; display: block; width: 100%; transition: border-color 0.15s; }
.wbtw-card:hover, .wbtw-card:focus-visible { border-color: var(--accent); outline: none; }
.wbtw-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.wbtw-card-image { aspect-ratio: 1; overflow: hidden; background: var(--gray-light); position: relative; }
.wbtw-card-image img { width: 100%; height: 100%; object-fit: cover; display: block; }
.wbtw-thumb-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 1.5rem; color: var(--gray-mid); }
.wbtw-video-badge { position: absolute; top: 0.6rem; left: 0.6rem; background: var(--accent); color: #fff; font-family: var(--font-mono); font-size: 0.65rem; letter-spacing: 0.06em; padding: 0.2rem 0.5rem; }
.wbtw-card-info { padding: 0.75rem 1rem; display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; gap: 0 0.6rem; }
.wbtw-card-num { font-family: var(--font-mono); font-size: 0.7rem; color: var(--gray-text); grid-row: 1; align-self: center; }
.wbtw-card-name { font-family: var(--font-sans); font-size: 0.9rem; font-weight: 600; grid-row: 1; }
.wbtw-card-work { font-family: var(--font-serif); font-size: 0.82rem; color: var(--gray-text); grid-column: 2; grid-row: 2; display: block; }

/* ── Overlay ── */
.wbtw-overlay { position: fixed; inset: 0; z-index: 2000; background: #fff; display: none; flex-direction: column; }
.wbtw-overlay.open { display: flex; }
.wbtw-overlay-header { display: flex; align-items: center; justify-content: space-between; padding: 0.75rem 1.25rem; border-bottom: 1px solid var(--gray-mid); flex-shrink: 0; min-height: 52px; }
.wbtw-overlay-nav { display: flex; align-items: center; gap: 0.5rem; }
.wbtw-nav-btn { background: none; border: 1px solid var(--gray-mid); padding: 0.4rem 0.9rem; font-family: var(--font-mono); font-size: 0.75rem; cursor: pointer; letter-spacing: 0.06em; transition: border-color 0.15s, background 0.15s; min-width: 44px; min-height: 44px; }
.wbtw-nav-btn:hover, .wbtw-nav-btn:focus-visible { border-color: var(--accent); background: var(--gray-light); outline: none; }
.wbtw-nav-btn:focus-visible { outline: 2px solid var(--accent); }
.wbtw-close-btn { background: none; border: 1px solid var(--gray-mid); padding: 0.4rem 0.9rem; font-family: var(--font-mono); font-size: 0.85rem; cursor: pointer; min-width: 44px; min-height: 44px; }
.wbtw-close-btn:hover, .wbtw-close-btn:focus-visible { border-color: var(--accent); background: var(--gray-light); outline: none; }
.wbtw-artist-counter { font-family: var(--font-mono); font-size: 0.75rem; color: var(--gray-text); letter-spacing: 0.06em; }
.wbtw-split { display: flex; flex: 1; overflow: hidden; }

/* ── Stage (left/artwork side) ── */
.wbtw-stage { flex: 0 0 60%; position: relative; background: var(--white); overflow: hidden; display: flex; align-items: center; justify-content: center; }
.wbtw-stage-img { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s; pointer-events: none; }
.wbtw-stage-img.active { opacity: 1; pointer-events: auto; }
@media (prefers-reduced-motion: reduce) { .wbtw-stage-img { transition: none; } }
.wbtw-stage-img img { width: 100%; height: 100%; object-fit: contain; display: block; }
.wbtw-stage video, .wbtw-stage iframe { width: 100%; height: 100%; display: block; }
.wbtw-stage video.wbtw-local-video { width: auto; height: auto; max-width: min(100%, 420px); max-height: 100%; }
.wbtw-img-nav { position: absolute; inset: 0; display: flex; align-items: stretch; pointer-events: none; }
.wbtw-img-zone { flex: 1; cursor: pointer; pointer-events: auto; position: relative; background: none; border: none; padding: 0; }
.wbtw-img-zone:focus-visible { outline: 2px solid var(--accent); outline-offset: -4px; }
.wbtw-img-arrow { position: absolute; top: 50%; transform: translateY(-50%); width: 26px; height: 26px; border-radius: 50%; background: rgba(0,0,0,0.22); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 300; opacity: 0.5; transition: opacity 0.15s, background 0.15s; }
.wbtw-img-zone:hover .wbtw-img-arrow, .wbtw-img-zone:focus-visible .wbtw-img-arrow { opacity: 0.9; background: rgba(0,0,0,0.45); }
#wbtw-img-prev .wbtw-img-arrow { left: 0.5rem; }
#wbtw-img-next .wbtw-img-arrow { right: 0.5rem; }
@media (max-width: 720px) {
  .wbtw-img-arrow { opacity: 0.55; width: 24px; height: 24px; font-size: 0.7rem; }
}
.wbtw-dots { position: absolute; bottom: 0.75rem; left: 50%; transform: translateX(-50%); display: flex; gap: 0.4rem; }
.wbtw-img-caption { position: absolute; bottom: 0; left: 0; right: 0; padding: 0.6rem 1rem; background: rgba(0,0,0,0.55); font-family: var(--font-mono); font-size: 0.7rem; color: rgba(255,255,255,0.85); letter-spacing: 0.04em; }
.wbtw-caption-bar { display: none; }
.wbtw-dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,0.4); border: none; cursor: pointer; padding: 0; transition: background 0.15s; }
.wbtw-dot.active { background: #fff; }
.wbtw-dot:focus-visible { outline: 2px solid #fff; }

/* ── Info panel (right side) ── */
.wbtw-panel { flex: 0 0 40%; overflow-y: auto; padding: 2rem 2.5rem; border-left: 1px solid var(--gray-mid); }
.wbtw-panel-num { font-family: var(--font-mono); font-size: 0.7rem; color: var(--gray-text); letter-spacing: 0.1em; margin-bottom: 0.5rem; }
.wbtw-panel-name { font-family: var(--font-sans); font-size: 1.4rem; font-weight: 700; margin-bottom: 0.2rem; }
.wbtw-panel-country { font-family: var(--font-mono); font-size: 0.75rem; color: var(--gray-text); margin-bottom: 1.25rem; }
.wbtw-panel-work { font-family: var(--font-serif); font-style: italic; font-size: 1rem; margin-bottom: 0.25rem; }
.wbtw-panel-type { font-family: var(--font-mono); font-size: 0.72rem; color: var(--gray-text); letter-spacing: 0.06em; margin-bottom: 1.5rem; }
.wbtw-panel-quote { font-family: var(--font-serif); font-style: italic; font-size: 1rem; line-height: 1.65; color: var(--accent-dark); border-left: 2px solid var(--accent); padding-left: 1rem; margin-bottom: 1.5rem; }
.wbtw-panel-statement p { font-family: var(--font-serif); font-size: 0.9rem; line-height: 1.75; color: var(--gray-text); margin-bottom: 1rem; }
.wbtw-panel-note { font-family: var(--font-mono); font-size: 0.72rem; color: var(--gray-text); border-top: 1px solid var(--gray-mid); padding-top: 1rem; margin-top: 0.5rem; margin-bottom: 1rem; }
.wbtw-panel-links { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1rem; }
.wbtw-panel-links a { font-family: var(--font-mono); font-size: 0.75rem; letter-spacing: 0.06em; color: inherit; border-bottom: 1px solid currentColor; padding-bottom: 1px; }
.wbtw-panel-links a:hover { color: var(--accent); }

/* ── Companion exhibition band ── */
.companion { background: var(--accent); color: #fff; padding: 2.25rem 0; }
.companion-inner { display: flex; align-items: center; justify-content: space-between; gap: 2rem; flex-wrap: wrap; }
.companion-label { font-family: var(--font-mono); font-size: 0.75rem; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 0.6rem; }
.companion-title { font-family: var(--font-serif); font-size: clamp(1.25rem, 3vw, 1.75rem); font-weight: 400; line-height: 1.25; margin-bottom: 0.5rem; }
.companion-text { font-family: var(--font-serif); font-size: 1rem; line-height: 1.7; max-width: 620px; margin-bottom: 0; }
.companion-cta { font-family: var(--font-mono); font-size: 0.85rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent); background: #fff; padding: 1rem 1.75rem; white-space: nowrap; flex-shrink: 0; text-decoration: none; font-weight: 600; }
.companion-cta:hover, .companion-cta:focus-visible { background: var(--gray-light); }
@media (max-width: 720px) { .companion-cta { width: 100%; text-align: center; } }

/* ── Documentation: videos + installation photographs ── */
.doc-section { border-top: 1px solid var(--gray-mid); padding: 3.5rem 0; }
.doc-label { font-family: var(--font-mono); font-size: 0.72rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--gray-text); margin-bottom: 1.25rem; }
.doc-intro { font-family: var(--font-serif); font-size: 1rem; line-height: 1.85; color: var(--gray-text); max-width: 720px; margin-bottom: 2.5rem; }
.doc-videos { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-bottom: 3rem; }
.doc-video { border: 1px solid var(--gray-mid); }
.doc-video-frame { position: relative; aspect-ratio: 16/9; background: var(--gray-light); cursor: pointer; overflow: hidden; }
.doc-video-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
.doc-play { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); background: var(--accent); color: #fff; border: none; font-family: var(--font-mono); font-size: 0.85rem; padding: 0.6rem 1.2rem; cursor: pointer; }
.doc-video-cap { padding: 0.75rem 1rem; font-family: var(--font-mono); font-size: 0.78rem; line-height: 1.5; color: var(--gray-text); }
.doc-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; }
@media (max-width: 900px) { .doc-grid { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 540px) { .doc-grid { grid-template-columns: repeat(2, 1fr); } }
.doc-shot { aspect-ratio: 1; overflow: hidden; background: var(--gray-light); border: none; padding: 0; cursor: pointer; }
.doc-shot img { width: 100%; height: 100%; object-fit: cover; display: block; transition: opacity 0.15s; }
.doc-shot:hover img, .doc-shot:focus-visible img { opacity: 0.82; }
.doc-shot:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.doc-lightbox { position: fixed; inset: 0; z-index: 2100; background: rgba(0,0,0,0.93); display: none; align-items: center; justify-content: center; }
.doc-lightbox.open { display: flex; }
.doc-lightbox img { max-width: 94vw; max-height: 88vh; object-fit: contain; display: block; }
.doc-lb-close, .doc-lb-prev, .doc-lb-next { position: absolute; background: rgba(255,255,255,0.12); color: #fff; border: none; font-family: var(--font-mono); font-size: 1rem; cursor: pointer; min-width: 48px; min-height: 48px; }
.doc-lb-close { top: 1rem; right: 1rem; }
.doc-lb-prev { left: 1rem; top: 50%; transform: translateY(-50%); }
.doc-lb-next { right: 1rem; top: 50%; transform: translateY(-50%); }
.doc-lb-count { position: absolute; bottom: 1rem; left: 50%; transform: translateX(-50%); font-family: var(--font-mono); font-size: 0.75rem; color: rgba(255,255,255,0.7); }

/* ── Dark hero two-col → single col on mobile ── */
@media (max-width: 600px) {
  [style*="grid-template-columns:1fr 1fr"] { grid-template-columns: 1fr !important; }
}
/* ── Mobile / touch stacking ── */
@media (max-width: 720px) {
  .wbtw-overlay { overflow-y: auto; }
  .wbtw-split { flex-direction: column; overflow: visible; flex: 0 0 auto; }
  .wbtw-stage { flex: 0 0 90vw; width: calc(100% - 32px); margin: 0 16px; min-height: 220px; }
  .wbtw-img-caption { display: none; }
  .wbtw-caption-bar { display: block; font-family: var(--font-mono); font-size: 0.7rem; color: var(--gray-text); letter-spacing: 0.04em; padding: 0.5rem 1.25rem; border-top: 1px solid var(--gray-mid); }
  .wbtw-panel { flex: 0 0 auto; overflow-y: visible; border-left: none; border-top: 1px solid var(--gray-mid); padding: 1.25rem 1rem; }
  .wbtw-nav-btn, .wbtw-close-btn { min-width: 48px; min-height: 48px; }
}
</style>

<div style="background:var(--accent);color:#fff;padding:3rem 0 2.5rem">
  <div class="container">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:2rem;flex-wrap:wrap;margin-bottom:2rem">
      <div style="flex:1 1 320px">
        <p style="font-family:var(--font-mono);font-size:0.8rem;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:1rem">${meta.kicker}</p>
        <h1 style="font-family:var(--font-serif);font-size:clamp(2rem,5vw,3.25rem);font-weight:400;line-height:1.15;margin-bottom:0.5rem">${meta.title}</h1>
        <p style="font-family:var(--font-mono);font-size:0.95rem;line-height:1.6;letter-spacing:0.04em;margin-bottom:0">${meta.subtitle}</p>
      </div>
      ${(meta.logos || (meta.logo ? [meta.logo] : [])).map(l => `<div style="background:#fff;padding:0.5rem 1rem;flex-shrink:0;display:flex;align-items:center;margin-top:0.25rem"><img src="${l.src}" alt="${l.alt}" style="height:${l.height || 44}px;width:auto;display:block"></div>`).join('')}
    </div>
    <div style="border-top:1px solid rgba(255,255,255,0.15);padding-top:1.75rem;max-width:720px">
      ${meta.intro.map(t => `<p style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.85;margin:0 0 0.75rem">${t}</p>`).join('\n      ')}
      <p style="font-family:var(--font-mono);font-size:0.85rem;line-height:1.6;letter-spacing:0.05em;margin:0">${meta.credit}</p>
    </div>
  </div>
</div>
<div style="background:var(--gray-light);border-bottom:1px solid var(--gray-mid);padding:0.9rem 0">
  <div class="container" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem">
    <span style="font-family:var(--font-mono);font-size:0.75rem;letter-spacing:0.08em;color:var(--gray-text)">${artists.length ? `${artists.length} artist${artists.length !== 1 ? 's' : ''} · Select any card to view work and statement` : 'Artists announced soon'}</span>
    <span style="font-family:var(--font-mono);font-size:0.75rem;letter-spacing:0.08em;color:var(--accent)">${meta.statusLabel}</span>
  </div>
</div>

${meta.curatorial && meta.curatorial.length ? `
<div style="border-bottom:1px solid var(--gray-mid);padding:3.5rem 0">
  <div class="container" style="max-width:720px">
    ${meta.curatorialLabel ? `<p style="font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--gray-text);margin-bottom:1.25rem">${meta.curatorialLabel}</p>` : ''}
    ${meta.curatorial.map(t => `<p style="font-family:var(--font-serif);font-size:1rem;line-height:1.85;color:var(--gray-text);margin:0 0 1.1rem">${t}</p>`).join('\n    ')}
  </div>
</div>` : ''}

${meta.companion ? `
<div class="companion">
  <div class="container companion-inner">
    <div>
      <p class="companion-label">${meta.companion.label}</p>
      <p class="companion-title">${meta.companion.title}</p>
      <p class="companion-text">${meta.companion.text}</p>
    </div>
    <a href="${meta.companion.href}" class="companion-cta">${meta.companion.cta}</a>
  </div>
</div>` : ''}

<div class="wbtw-section">
  <div class="container">
    <div class="wbtw-grid" id="wbtw-grid">
      ${gridCards}
    </div>
    ${meta.footerNote ? `<p style="font-family:var(--font-mono);font-size:0.95rem;color:#111;font-weight:500;margin-top:3rem;padding-top:1.5rem;border-top:1px solid var(--gray-mid);max-width:640px">${meta.footerNote}</p>` : ''}
  </div>
</div>

${meta.documentation ? `
<div class="doc-section">
  <div class="container">
    <p class="doc-label">${meta.documentation.label || 'Documentation'}</p>
    ${meta.documentation.intro ? `<p class="doc-intro">${meta.documentation.intro}</p>` : ''}
    ${(meta.documentation.videos || []).length ? `<div class="doc-videos">${meta.documentation.videos.map(v => `
      <div class="doc-video">
        <div class="doc-video-frame" data-embed="${v.embed}"><img src="${v.poster}" alt="${v.title}" loading="lazy"><button class="doc-play" aria-label="Play ${v.title}">\u25b6 Play</button></div>
        <p class="doc-video-cap"><strong>${v.title}</strong>${v.note ? `<br>${v.note}` : ''}</p>
      </div>`).join('')}</div>` : ''}
    ${(meta.documentation.images || []).length ? `<div class="doc-grid">${meta.documentation.images.map((src,i) => `<button class="doc-shot" data-shot="${i}" aria-label="Installation photograph ${i+1}"><img src="${src}" alt="Installation view ${i+1}" loading="lazy"></button>`).join('')}</div>` : ''}
  </div>
</div>

<div class="doc-lightbox" id="doc-lightbox" role="dialog" aria-modal="true" aria-label="Installation photographs">
  <button class="doc-lb-close" id="doc-lb-close" aria-label="Close">\u2715</button>
  <button class="doc-lb-prev" id="doc-lb-prev" aria-label="Previous">\u2190</button>
  <img id="doc-lb-img" src="" alt="">
  <button class="doc-lb-next" id="doc-lb-next" aria-label="Next">\u2192</button>
  <span class="doc-lb-count" id="doc-lb-count"></span>
</div>
<script>
(function(){
  var shots = ${JSON.stringify((meta.documentation && meta.documentation.images) || [])};
  document.querySelectorAll('.doc-video-frame').forEach(function(f){
    f.addEventListener('click', function(){
      f.innerHTML = '<iframe src="' + f.dataset.embed + '?autoplay=1" frameborder="0" allow="autoplay; fullscreen" allowfullscreen style="width:100%;height:100%;display:block"></iframe>';
    });
  });
  if (!shots.length) return;
  var lb = document.getElementById('doc-lightbox'), img = document.getElementById('doc-lb-img'),
      count = document.getElementById('doc-lb-count'), cur = 0;
  function show(i){ cur = (i + shots.length) % shots.length; img.src = shots[cur];
    count.textContent = (cur+1) + ' / ' + shots.length; lb.classList.add('open'); document.body.style.overflow='hidden'; }
  function hide(){ lb.classList.remove('open'); document.body.style.overflow=''; img.src=''; }
  document.querySelectorAll('.doc-shot').forEach(function(b){
    b.addEventListener('click', function(){ show(parseInt(b.dataset.shot,10)); });
  });
  document.getElementById('doc-lb-close').addEventListener('click', hide);
  document.getElementById('doc-lb-prev').addEventListener('click', function(e){ e.stopPropagation(); show(cur-1); });
  document.getElementById('doc-lb-next').addEventListener('click', function(e){ e.stopPropagation(); show(cur+1); });
  lb.addEventListener('click', function(e){ if (e.target === lb) hide(); });
  document.addEventListener('keydown', function(e){
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') hide();
    else if (e.key === 'ArrowLeft') show(cur-1);
    else if (e.key === 'ArrowRight') show(cur+1);
  });
})();
</script>` : ''}

<!-- Lightbox overlay -->
<div class="wbtw-overlay" id="wbtw-overlay" role="dialog" aria-modal="true" aria-label="Artist works viewer">
  <div class="wbtw-overlay-header">
    <div class="wbtw-overlay-nav">
      <button class="wbtw-nav-btn" id="wbtw-prev-artist" aria-label="Previous artist">← Prev</button>
      <span class="wbtw-artist-counter" id="wbtw-counter" aria-live="polite"></span>
      <button class="wbtw-nav-btn" id="wbtw-next-artist" aria-label="Next artist">Next →</button>
    </div>
    <button class="wbtw-close-btn" id="wbtw-close" aria-label="Close viewer">✕ Close</button>
  </div>
  <div class="wbtw-split">
    <div class="wbtw-stage" id="wbtw-stage" aria-label="Artwork display"></div>
    <div class="wbtw-panel" id="wbtw-panel" tabindex="-1"></div>
  </div>
  <div class="wbtw-caption-bar" id="wbtw-caption-bar"></div>
</div>

<script>
(function() {
  var artists = ${artistsJson};
  var overlay = document.getElementById('wbtw-overlay');
  var stage = document.getElementById('wbtw-stage');
  var captionBar = document.getElementById('wbtw-caption-bar');
  var panel = document.getElementById('wbtw-panel');
  var counter = document.getElementById('wbtw-counter');
  var currentArtist = 0;
  var currentImage = 0;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Open from grid
  document.getElementById('wbtw-grid').addEventListener('click', function(e) {
    var btn = e.target.closest('.wbtw-card');
    if (!btn) return;
    openArtist(parseInt(btn.dataset.index, 10));
  });

  document.getElementById('wbtw-close').addEventListener('click', closeOverlay);
  document.getElementById('wbtw-prev-artist').addEventListener('click', function() { openArtist((currentArtist - 1 + artists.length) % artists.length); });
  document.getElementById('wbtw-next-artist').addEventListener('click', function() { openArtist((currentArtist + 1) % artists.length); });

  document.addEventListener('keydown', function(e) {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') { closeOverlay(); }
    else if (e.key === 'ArrowLeft') { stepImage(-1); }
    else if (e.key === 'ArrowRight') { stepImage(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); openArtist((currentArtist - 1 + artists.length) % artists.length); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); openArtist((currentArtist + 1) % artists.length); }
  });

  function openArtist(idx) {
    currentArtist = idx;
    currentImage = 0;
    var a = artists[idx];
    counter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(artists.length).padStart(2, '0');
    if (!overlay.classList.contains('open')) {
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    renderStage(a);
    renderPanel(a);
    overlay.scrollTop = 0;
    panel.scrollTop = 0;
    panel.focus({ preventScroll: true });
  }

  function closeOverlay() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function stepImage(dir) {
    var a = artists[currentArtist];
    if (a.kind !== 'images' || !a.images || a.images.length < 2) return;
    currentImage = (currentImage + dir + a.images.length) % a.images.length;
    setActiveImage(currentImage);
  }

  function renderStage(a) {
    stage.innerHTML = '';
    captionBar.textContent = '';
    if (a.kind === 'video' && a.video && a.video.file) {
      // Self-hosted file — native controls, plays inline on iPad/iPhone
      stage.innerHTML = '<video class="wbtw-local-video" controls playsinline preload="metadata"'
        + (a.video.poster ? ' poster="' + a.video.poster + '"' : '')
        + ' aria-label="' + escHtml(a.name) + ' \u2014 ' + escHtml(a.work) + '">'
        + '<source src="' + a.video.file + '" type="video/mp4">'
        + 'Your browser cannot play this video.'
        + '</video>';
      captionBar.textContent = a.video.caption || '';
    } else if (a.kind === 'video' && a.video) {
      // Poster + iframe on demand
      var poster = a.video.poster
        ? '<img src="' + a.video.poster + '" alt="' + escHtml(a.work) + ' — video poster" style="width:100%;height:100%;object-fit:cover;display:block;cursor:pointer" id="wbtw-poster">'
        : '';
      var playBtn = '<button style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:var(--accent);color:#fff;border:none;font-size:1.5rem;padding:0.75rem 1.5rem;cursor:pointer;font-family:var(--font-mono)" id="wbtw-play-btn" aria-label="Play video">▶ Play</button>';
      stage.innerHTML = '<div style="position:relative;width:100%;height:100%">' + poster + playBtn + '</div>';
      stage.querySelector('#wbtw-play-btn').addEventListener('click', function() {
        stage.innerHTML = '<iframe src="' + a.video.embed + '?autoplay=1" frameborder="0" allow="autoplay; fullscreen" allowfullscreen style="width:100%;height:100%;display:block" title="' + escHtml(a.name) + ' — ' + escHtml(a.work) + '"></iframe>';
      });
    } else if (a.kind === 'images' && a.images && a.images.length) {
      var imgs = a.images.map(function(img, i) {
        return '<div class="wbtw-stage-img' + (i === 0 ? ' active' : '') + '" data-img="' + i + '" role="img" aria-label="' + escHtml(img.caption || a.work) + '">'
          + '<img src="' + img.src + '" alt="' + escHtml(img.caption || a.work) + '">'
          + '</div>';
      }).join('');

      var dots = a.images.length > 1 ? '<div class="wbtw-dots" role="tablist" aria-label="Image navigation">'
        + a.images.map(function(_, i) {
          return '<button class="wbtw-dot' + (i === 0 ? ' active' : '') + '" data-dot="' + i + '" role="tab" aria-label="Image ' + (i+1) + '" aria-selected="' + (i === 0) + '"></button>';
        }).join('') + '</div>' : '';

      var zones = a.images.length > 1
        ? '<div class="wbtw-img-nav"><button class="wbtw-img-zone" aria-label="Previous image" id="wbtw-img-prev"><span class="wbtw-img-arrow">&#8592;</span></button><button class="wbtw-img-zone" aria-label="Next image" id="wbtw-img-next"><span class="wbtw-img-arrow">&#8594;</span></button></div>'
        : '';

      var caption = '<div class="wbtw-img-caption" id="wbtw-caption">' + escHtml(a.images[0].caption || '') + '</div>';
      stage.innerHTML = imgs + zones + dots + caption;
      captionBar.textContent = a.images[0].caption || '';

      if (a.images.length > 1) {
        stage.querySelector('#wbtw-img-prev').addEventListener('click', function() { stepImage(-1); });
        stage.querySelector('#wbtw-img-next').addEventListener('click', function() { stepImage(1); });
        stage.querySelectorAll('.wbtw-dot').forEach(function(dot) {
          dot.addEventListener('click', function() { setActiveImage(parseInt(dot.dataset.dot, 10)); });
        });
      }
    } else {
      // No media supplied yet — say so rather than showing an empty stage
      stage.innerHTML = '<p style="font-family:var(--font-mono);font-size:0.8rem;letter-spacing:0.06em;color:var(--gray-text);text-align:center;padding:2rem">'
        + escHtml(a.placeholder || 'Work to follow') + '</p>';
    }
  }

  function setActiveImage(idx) {
    currentImage = idx;
    var a = artists[currentArtist];
    stage.querySelectorAll('.wbtw-stage-img').forEach(function(el, i) {
      el.classList.toggle('active', i === idx);
    });
    stage.querySelectorAll('.wbtw-dot').forEach(function(dot, i) {
      dot.classList.toggle('active', i === idx);
      dot.setAttribute('aria-selected', i === idx);
    });
    var cap = stage.querySelector('#wbtw-caption');
    if (cap && a.images[idx]) cap.textContent = a.images[idx].caption || '';
    if (a.images[idx]) captionBar.textContent = a.images[idx].caption || '';
  }

  function renderPanel(a) {
    var html = '';
    html += '<p class="wbtw-panel-num">' + String(currentArtist + 1).padStart(2, '0') + ' / ' + String(artists.length).padStart(2, '0') + '</p>';
    html += '<p class="wbtw-panel-name">' + escHtml(a.name) + '</p>';
    if (a.country) html += '<p class="wbtw-panel-country">' + escHtml(a.country) + '</p>';
    html += '<p class="wbtw-panel-work">' + escHtml(a.work) + '</p>';
    var typeLabel = [a.type, a.materials].filter(Boolean).join(' · ');
    if (typeLabel) html += '<p class="wbtw-panel-type">' + escHtml(typeLabel) + '</p>';
    if (a.quote) html += '<blockquote class="wbtw-panel-quote">' + escHtml(a.quote) + '</blockquote>';
    if (a.statement && a.statement.length) {
      html += '<div class="wbtw-panel-statement">' + a.statement.map(function(p) { return '<p>' + escHtml(p) + '</p>'; }).join('') + '</div>';
    }
    if (a.note) html += '<p class="wbtw-panel-note">' + a.note + '</p>';
    var links = [];
    if (a.website) links.push('<a href="' + escHtml(a.website) + '" target="_blank" rel="noopener">Website</a>');
    if (a.instagram) links.push('<a href="' + escHtml(a.instagram) + '" target="_blank" rel="noopener">Instagram</a>');
    if (a.youtube) links.push('<a href="' + escHtml(a.youtube) + '" target="_blank" rel="noopener">YouTube</a>');
    if (a.x) links.push('<a href="' + escHtml(a.x) + '" target="_blank" rel="noopener">X</a>');
    if (a.extraLinks) a.extraLinks.forEach(function(l) {
      links.push('<a href="' + escHtml(l.href) + '" target="_blank" rel="noopener">' + escHtml(l.label) + '</a>');
    });
    if (a.pdf) links.push('<a href="' + escHtml(a.pdf.href) + '" download target="_blank" rel="noopener">' + escHtml(a.pdf.label || 'Download PDF') + ' \u2193</a>');
    if (links.length) html += '<div class="wbtw-panel-links">' + links.join('') + '</div>';
    panel.innerHTML = html;
  }

  function escHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
})();
</script>`;

  return baseTemplate({
    title: meta.title,
    description: meta.description,
    body,
    activePage: 'projects'
  });
}

function build() {
  console.log('Building VSG website...');

  // Read content
  const aboutRaw = fm(readFile('content/about.md'));
  const aboutContent = marked(aboutRaw.body);

  // Articles marked `unlisted: true` still get their own page, but are kept out of
  // every index, section listing, home page and the RSS feed (Stage 1 review pages).
  const listed = arr => arr.filter(a => !a.unlisted);

  const exhibitionsAll = readMarkdownFiles('content/magazine/exhibitions');
  const booksAndIdeasAll = readMarkdownFiles('content/magazine/books-and-ideas');
  const projectsResearchAll = readMarkdownFiles('content/magazine/projects-and-research');
  const reflectionsAll = readMarkdownFiles('content/magazine/reflections');
  const presentationsAll = readMarkdownFiles('content/magazine/artist-presentations');

  const exhibitions = listed(exhibitionsAll);
  const booksAndIdeas = listed(booksAndIdeasAll);
  const projectsResearch = listed(projectsResearchAll);
  const reflections = listed(reflectionsAll);
  const presentations = listed(presentationsAll);
  const meetings = readMarkdownFiles('content/meetings');
  const artists = JSON.parse(readFile('content/artists.json'));
  const events = JSON.parse(readFile('content/events.json'));
  const worksArtists = require('./content/exhibitions/works-beyond-the-walls.js');
  const swabArtists = require('./content/exhibitions/swab-offsite-2026.js');
  const trystArtists = require('./content/exhibitions/tryst-2026.js');
  const trystText = require('./content/exhibitions/tryst-2026.text.js');
  const swabText = require('./content/exhibitions/swab-offsite-2026.text.js');

  const worksMeta = {
    kicker: 'Online Exhibition · August 7–9, 2026 · Los Angeles',
    title: 'Works Beyond the Walls',
    subtitle: 'Virtual Studio Groups',
    logo: { src: '/assets/images/exhibitions/works-beyond-the-walls/tryst-logo.webp', alt: 'TRYST Art Fair' },
    intro: ["Works Beyond the Walls brings together artists taking part from across the world — installations, sculpture, and moving image shown online and inside the gallery at once. At TRYST in Los Angeles you'll find them on screen beside the physical works; here, they're open to everyone."],
    credit: 'Online Exhibition · August 7–9, 2026 · TRYST, Los Angeles',
    statusLabel: '● Online now',
    companion: {
      label: 'Two parts · This is the online exhibition',
      title: 'There was also a physical booth at TRYST',
      text: 'Seventeen VSG artists shipped work to Torrance for the fair itself, installed in space 42. Photographs and film from the three days are on that page.',
      href: '/projects/tryst-2026/',
      cta: 'See the booth \u2192'
    },
    curatorial: [],
    footerNote: "Online exhibition curated by Gordana Zikic. <a href=\"/projects/tryst-2026/\" style=\"color:inherit;border-bottom:1px solid currentColor\">See the physical booth at TRYST \u2192</a> TRYST is the world's largest international art fair dedicated to artist-run spaces, collectives, and independent organizations — now in its fourth edition, prioritizing collaboration, experimentation, and cultural dialogue over commercial structures.",
    description: 'Works Beyond the Walls — a VSG online exhibition at TRYST Art Fair, Los Angeles, August 7–9, 2026. Installations, sculpture, and moving image from artists around the world.'
  };
  const videoCategories = require('./content/videos.js');

  // Copy assets
  copyDir('assets', 'dist/assets');

  // Home
  writeFile('dist/index.html', buildHome(exhibitions, projectsResearch, events, presentations, reflections));
  console.log('  ✓ index.html');

  // Community
  writeFile('dist/community/index.html', buildCommunity(aboutContent, meetings));
  console.log('  ✓ community/index.html');

  // Artists
  writeFile('dist/artists/index.html', buildArtists(artists));
  console.log('  ✓ artists/index.html');

  // Magazine index
  writeFile('dist/magazine/index.html', buildMagazineIndex(exhibitions, booksAndIdeas, projectsResearch, reflections, presentations));
  console.log('  ✓ magazine/index.html');

  // Magazine sections
  writeFile('dist/magazine/exhibitions-and-encounters/index.html', buildMagazineSection({
    sectionTitle: 'Exhibitions & Encounters',
    sectionSlug: 'exhibitions-and-encounters',
    articles: exhibitions,
    intro: 'Reviews, impressions, and photo essays from exhibitions that VSG artists visited or organised.'
  }));
  console.log('  ✓ magazine/exhibitions-and-encounters/index.html');

  writeFile('dist/magazine/books-and-ideas/index.html', buildBooksAndIdeas(booksAndIdeas));
  console.log('  ✓ magazine/books-and-ideas/index.html');

  writeFile('dist/magazine/projects-and-research/index.html', buildMagazineSection({
    sectionTitle: 'Projects & Research',
    sectionSlug: 'projects-and-research',
    articles: projectsResearch,
    intro: 'Artists sharing their ongoing projects, writings, and artistic research — process-based, in the open.'
  }));
  console.log('  ✓ magazine/projects-and-research/index.html');

  writeFile('dist/magazine/reflections/index.html', buildReflections(reflections));
  console.log('  ✓ magazine/reflections/index.html');

  writeFile('dist/magazine/artist-presentations/index.html', buildMagazineSection({
    sectionTitle: 'Artist Presentations',
    sectionSlug: 'artist-presentations',
    articles: presentations,
    intro: 'Detailed write-ups of artist presentations from VSG sessions — practice, process, and conversation.'
  }));
  console.log('  ✓ magazine/artist-presentations/index.html');

  // Individual article pages
  const sectionMap = {
    exhibitions: 'exhibitions-and-encounters',
    projectsResearch: 'projects-and-research',
    reflections: 'reflections',
  };

  for (const article of exhibitionsAll) {
    writeFile(`dist/magazine/exhibitions-and-encounters/${article.slug}/index.html`, buildArticle(article, 'exhibitions-and-encounters'));
    console.log(`  ✓ magazine/exhibitions-and-encounters/${article.slug}/${article.unlisted ? ' (unlisted)' : ''}`);
  }

  for (const article of projectsResearchAll) {
    writeFile(`dist/magazine/projects-and-research/${article.slug}/index.html`, buildArticle(article, 'projects-and-research'));
    console.log(`  ✓ magazine/projects-and-research/${article.slug}/${article.unlisted ? ' (unlisted)' : ''}`);
  }

  for (const article of reflectionsAll) {
    writeFile(`dist/magazine/reflections/${article.slug}/index.html`, buildArticle(article, 'reflections'));
    console.log(`  ✓ magazine/reflections/${article.slug}/${article.unlisted ? ' (unlisted)' : ''}`);
  }

  for (const article of presentationsAll) {
    writeFile(`dist/magazine/artist-presentations/${article.slug}/index.html`, buildArticle(article, 'artist-presentations'));
    console.log(`  ✓ magazine/artist-presentations/${article.slug}/${article.unlisted ? ' (unlisted)' : ''}`);
  }

  for (const book of booksAndIdeasAll) {
    writeFile(`dist/magazine/books-and-ideas/${book.slug}/index.html`, buildBookPage(book));
    console.log(`  ✓ magazine/books-and-ideas/${book.slug}/`);
  }

  // Color hub
  writeFile('dist/magazine/color/index.html', buildColorHub());
  console.log('  ✓ magazine/color/index.html');

  // Projects
  writeFile('dist/projects/index.html', buildProjects(reflections));
  console.log('  ✓ projects/index.html');

  // Works Beyond the Walls — hybrid exhibition online component
  writeFile('dist/projects/works-beyond-the-walls/index.html', buildExhibitionPage(worksArtists, worksMeta));
  console.log('  ✓ projects/works-beyond-the-walls/index.html');

  writeFile('dist/projects/swab-offsite-2026/index.html', buildExhibitionPage(swabArtists, swabText));
  console.log('  ✓ projects/swab-offsite-2026/index.html');

  writeFile('dist/projects/tryst-2026/index.html', buildExhibitionPage(trystArtists, trystText));
  console.log('  ✓ projects/tryst-2026/index.html');

  // Meetings
  writeFile('dist/meetings/index.html', buildMeetings(meetings));
  console.log('  ✓ meetings/index.html');
  for (const meeting of meetings) {
    writeFile(`dist/meetings/${meeting.slug}/index.html`, buildMeetingPage(meeting));
    console.log(`  ✓ meetings/${meeting.slug}/`);
  }

  // Events
  writeFile('dist/events/index.html', buildEvents(events));
  console.log('  ✓ events/index.html');

  // Network
  writeFile('dist/network/index.html', buildNetwork());
  console.log('  ✓ network/index.html');

  // Resources
  writeFile('dist/resources/index.html', buildResources());
  console.log('  ✓ resources/index.html');

  // Videos
  writeFile('dist/videos/index.html', buildVideosPage(videoCategories));
  console.log('  ✓ videos/index.html');

  // Support
  writeFile('dist/support/index.html', buildSupportPage());
  console.log('  ✓ support/index.html');
  writeFile('dist/salons/index.html', buildSalonsPage());
  console.log('  ✓ salons/index.html');

  // RSS feed
  const allArticles = [...exhibitions, ...booksAndIdeas, ...projectsResearch, ...reflections, ...presentations];
  writeFile('dist/feed.xml', buildRSS(allArticles));
  console.log('  ✓ feed.xml');

  // Copy admin CMS panel
  copyDir('public/admin', 'dist/admin');
  console.log('  ✓ admin/');

  console.log('\nBuild complete → dist/');
}

build();
