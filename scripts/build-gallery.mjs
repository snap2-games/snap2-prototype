#!/usr/bin/env node
/*
  Screen gallery, step 2: turn docs/screens/manifest.json into docs/screen-gallery.html.

    node scripts/build-gallery.mjs

  The page is one file with its own CSS and a few lines of JavaScript (a search box); it only needs the images next to
  it in docs/screens/. Open it in any browser. No build step and no libraries.
*/
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const DOCS = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs')
const manifest = JSON.parse(readFileSync(join(DOCS, 'screens', 'manifest.json'), 'utf8'))
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const id = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// section -> group -> screens, in the order they were captured
const sections = new Map()
for (const m of manifest) {
  if (!sections.has(m.section)) sections.set(m.section, new Map())
  const groups = sections.get(m.section)
  if (!groups.has(m.group)) groups.set(m.group, [])
  groups.get(m.group).push(m)
}

const nav = [...sections].map(([name, groups]) => `<a href="#${id(name)}">${esc(name)} <span>${[...groups.values()].flat().length}</span></a>`).join('')
const body = [...sections]
  .map(
    ([name, groups]) => `
<section id="${id(name)}" class="section">
  <h2>${esc(name)}</h2>
  ${[...groups]
    .map(
      ([group, shots]) => `
  <div class="group">
    <h3>${esc(group)}</h3>
    <div class="grid">
      ${shots
        .map(
          (s) => `<figure data-search="${esc(`${s.flow} ${s.label} ${group} ${s.persona}`.toLowerCase())}">
        <a href="screens/${esc(s.file)}" target="_blank" rel="noopener"><img loading="lazy" src="screens/${esc(s.file)}" alt="${esc(s.label)}" width="1440" height="900"></a>
        <figcaption><b>${esc(s.flow)}</b> ${esc(s.label)}<small>${esc(s.persona)} · ${esc(s.route)}</small></figcaption>
      </figure>`,
        )
        .join('\n      ')}
    </div>
  </div>`,
    )
    .join('')}
</section>`,
  )
  .join('\n')

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SNAP 2.0 prototype: screen gallery</title>
<style>
  :root { --ink:#171717; --cream:#fbf9f4; --page:#efead8; --muted:#5c5850; --brand:#e97a50; --line:#171717; }
  @media (prefers-color-scheme: dark) { :root { --ink:#f2efe6; --cream:#23211d; --page:#171613; --muted:#b6b0a0; --line:#f2efe6; } }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--page); color:var(--ink); font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif; }
  header { position:sticky; top:0; z-index:5; background:var(--cream); border-bottom:2px solid var(--line); padding:12px 24px; display:flex; flex-wrap:wrap; gap:12px 24px; align-items:center; }
  header h1 { margin:0; font-size:18px; }
  header p { margin:0; color:var(--muted); font-size:13px; }
  nav { display:flex; flex-wrap:wrap; gap:6px; }
  nav a { color:var(--ink); text-decoration:none; border:2px solid var(--line); border-radius:6px; padding:2px 10px; font-size:13px; background:var(--cream); }
  nav a:hover { background:var(--brand); color:#171717; }
  nav span { opacity:.6; margin-left:4px; }
  input[type=search] { margin-left:auto; min-width:220px; padding:6px 10px; border:2px solid var(--line); border-radius:6px; background:var(--cream); color:var(--ink); font:inherit; }
  main { padding:8px 24px 64px; max-width:1600px; margin:0 auto; }
  .section { padding-top:72px; margin-top:-44px; }
  .section h2 { font-size:28px; margin:0 0 4px; }
  .group h3 { margin:24px 0 10px; font-size:17px; border-bottom:2px solid var(--line); padding-bottom:4px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(320px,1fr)); gap:16px; }
  figure { margin:0; background:var(--cream); border:2px solid var(--line); border-radius:10px; overflow:hidden; box-shadow:3px 3px 0 var(--line); }
  figure img { display:block; width:100%; height:auto; background:#ddd; aspect-ratio:1440/900; }
  figcaption { padding:8px 10px 10px; font-size:13px; line-height:1.35; }
  figcaption b { font-family:ui-monospace,Menlo,monospace; background:var(--ink); color:var(--cream); border-radius:4px; padding:0 6px; margin-right:6px; }
  figcaption small { display:block; color:var(--muted); font-family:ui-monospace,Menlo,monospace; font-size:11px; margin-top:2px; overflow-wrap:anywhere; }
  .hidden { display:none; }
  .empty { display:none; padding:40px 0; color:var(--muted); }
</style>
</head>
<body>
<header>
  <div>
    <h1>SNAP 2.0 prototype: screen gallery</h1>
    <p>${manifest.length} screens, one per TEST jump link. Click a screen for the full size.</p>
  </div>
  <nav>${nav}</nav>
  <input type="search" id="q" placeholder="Filter: flow ID, label, persona..." aria-label="Filter screens">
</header>
<main>
${body}
<p class="empty" id="none">No screens match.</p>
</main>
<script>
  var q = document.getElementById('q'), none = document.getElementById('none');
  q.addEventListener('input', function () {
    var t = q.value.trim().toLowerCase(), shown = 0;
    document.querySelectorAll('figure').forEach(function (f) {
      var ok = !t || f.dataset.search.indexOf(t) !== -1;
      f.classList.toggle('hidden', !ok);
      if (ok) shown++;
    });
    document.querySelectorAll('.group').forEach(function (g) { g.classList.toggle('hidden', !g.querySelector('figure:not(.hidden)')); });
    document.querySelectorAll('.section').forEach(function (s) { s.classList.toggle('hidden', !s.querySelector('figure:not(.hidden)')); });
    none.style.display = shown ? 'none' : 'block';
  });
</script>
</body>
</html>
`
writeFileSync(join(DOCS, 'screen-gallery.html'), html)
console.log(`docs/screen-gallery.html written (${manifest.length} screens)`)
