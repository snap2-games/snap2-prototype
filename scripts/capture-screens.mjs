#!/usr/bin/env node
/*
  Screen gallery, step 1: walk every TEST jump link and save a screenshot of the screen it lands on.

    npm run dev                     (in one terminal, the app on http://localhost:5173)
    node scripts/capture-screens.mjs [--only=C1] [--limit=5]

  No dependencies: it starts Google Chrome headless and drives it over the DevTools protocol with Node's built-in
  WebSocket (Node 22 or newer). It clicks every link in the "Jump to a screen" panels (sections A to F) and in the Bot
  module's own panels (B1 to B5), waits for the screen to settle (including the ~10 to 30 second build, scan and
  update links), hides the floating TEST panel and takes the picture.

  Output: docs/screens/<flow>-<label>.webp plus docs/screens/manifest.json (read by build-gallery.mjs).
  Env: SNAP_URL (default http://localhost:5173), CHROME (path to Chrome), SNAP_FORMAT=webp|png|jpeg (default webp: about 140 KB a screen instead of about 1 MB).
*/
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'docs', 'screens')
const URL_BASE = process.env.SNAP_URL ?? 'http://localhost:5173'
const FORMAT = process.env.SNAP_FORMAT ?? 'webp'
const EXT = FORMAT === 'jpeg' ? 'jpg' : FORMAT
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = 9333
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7)
const limit = Number(process.argv.find((a) => a.startsWith('--limit='))?.slice(8) ?? Infinity)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------- Chrome and the DevTools protocol ---------- */
if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME}. Set CHROME=/path/to/chrome.`)
try {
  await fetch(URL_BASE)
} catch {
  throw new Error(`The app isn't running at ${URL_BASE}. Start it with "npm run dev" first.`)
}
mkdirSync(OUT, { recursive: true })
const profile = mkdtempSync(join(tmpdir(), 'snap-shots-'))
const chrome = spawn(
  CHROME,
  ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--window-size=1440,900', 'about:blank'],
  { stdio: 'ignore' },
)
const cleanup = () => {
  chrome.kill()
  try {
    rmSync(profile, { recursive: true, force: true })
  } catch {}
}
process.on('exit', cleanup)
process.on('SIGINT', () => process.exit(1))

let target
for (let i = 0; i < 50 && !target; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
    target = list.find((t) => t.type === 'page')
  } catch {}
  if (!target) await sleep(200)
}
if (!target) throw new Error('Could not reach Chrome.')
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((res, rej) => {
  ws.onopen = res
  ws.onerror = rej
})
let nextId = 0
const pending = new Map()
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id)
    pending.delete(msg.id)
    msg.error ? rej(new Error(msg.error.message)) : res(msg.result)
  }
}
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const id = ++nextId
    pending.set(id, { res, rej })
    ws.send(JSON.stringify({ id, method, params }))
  })
const run = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
  return r.result.value
}

/* ---------- Helpers that live in the page ---------- */
const HELPERS = `
window.__g = window.__g || (() => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const panels = () => [...document.querySelectorAll('section[aria-label^="Test: Jump to a"]')]
  const clean = (t) => t.textContent.trim().replace(/^TEST\\s*/i, '')
  return {
    list() {
      return panels().map((p) => {
        const label = p.getAttribute('aria-label')
        const details = [...p.querySelectorAll('details')]
        const groups = details.length
          ? details.map((d) => ({ title: d.querySelector('summary').textContent.trim(), links: [...d.querySelectorAll('button')].map(clean) }))
          : [{ title: label.replace('Test: ', ''), links: [...p.querySelectorAll('button')].map(clean) }]
        return { label, groups }
      })
    },
    click(label, gi, li) {
      const p = panels().find((x) => x.getAttribute('aria-label') === label)
      if (!p) return false
      const details = [...p.querySelectorAll('details')]
      const scope = details.length ? details[gi] : p
      if (details.length) scope.open = true
      const b = scope.querySelectorAll('button')[li]
      if (!b) return false
      b.click()
      return true
    },
    // Wait until the screen stops changing (Build Console, scans and typing replies all settle).
    async settle(min = 1500, max = 50000) {
      const t0 = Date.now()
      let last = ''
      let since = Date.now()
      await sleep(min)
      while (Date.now() - t0 < max) {
        const cur = document.body.innerText
        if (cur !== last) { last = cur; since = Date.now() } else if (Date.now() - since > 1600) break
        await sleep(300)
      }
    },
    hideDock(hide) { document.querySelectorAll('[class*="_dock_"]').forEach((e) => (e.style.visibility = hide ? 'hidden' : '')) },
    state() {
      let persona = ''
      try { persona = JSON.parse(sessionStorage.getItem('snap-proto-persona') || '{}').persona } catch {}
      return { persona, hash: location.hash }
    },
  }
})()
`
const inject = () => run(HELPERS)

/* ---------- Start ---------- */
await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
await send('Page.navigate', { url: `${URL_BASE}/#/flows` })
await sleep(2500)
const start = async (persona, hash) => {
  await run(`sessionStorage.clear(); sessionStorage.setItem('snap-proto-persona', JSON.stringify({persona:'${persona}',credits:${persona === 'creator' ? 500 : 100},annotations:false,profile:null,projects:[],deleted:[]})); location.hash='${hash}'; location.reload(); 1`)
  await sleep(3000)
  await inject()
}
await start('guest', '#/flows')

/* ---------- Names ---------- */
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
const FLOW = /^[A-Z]\d[a-z]?/
/** The flow a link belongs to: its own "(A1b)" mark, else the first ID in its group's title. */
const flowOf = (groupTitle, label) => label.match(/\(([A-Z]\d[a-z]?)\)/)?.[1] ?? groupTitle.match(FLOW)?.[0] ?? groupTitle.match(/B\d/)?.[0] ?? 'X'
const used = new Set()
const fileFor = (flow, label) => {
  const base = `${flow}-${slug(label.replace(/\(([A-Z]\d[a-z]?)\)/, ''))}`
  let name = base
  for (let n = 2; used.has(name); n++) name = `${base}-${n}`
  used.add(name)
  return `${name}.${EXT}`
}

/* ---------- Walk every link ---------- */
const manifest = []
let taken = 0
const capture = async (section, panelLabel, gi, li, groupTitle, label) => {
  const flow = flowOf(groupTitle, label)
  if (only && !flow.startsWith(only) && !section.startsWith(only)) return
  if (taken >= limit) return
  await inject()
  if (!(await run(`window.__g.click(${JSON.stringify(panelLabel)}, ${gi}, ${li})`))) {
    console.log(`  ! panel missing for "${label}", skipped`)
    return
  }
  await run('window.__g.settle()')
  await run('window.__g.hideDock(true)')
  await sleep(200)
  const shot = await send('Page.captureScreenshot', { format: FORMAT, ...(FORMAT !== 'png' ? { quality: 82 } : {}) })
  await run('window.__g.hideDock(false)')
  const file = fileFor(flow, label)
  writeFileSync(join(OUT, file), Buffer.from(shot.data, 'base64'))
  const st = await run('window.__g.state()')
  manifest.push({ section, group: groupTitle, flow, label, file, persona: st.persona, route: st.hash })
  taken++
  console.log(`  ${file}`)
}

// Sections A to F: the panels are on every screen.
await inject()
const main = (await run('window.__g.list()')).filter((p) => p.label.startsWith('Test: Jump to a screen: '))
for (const panel of main) {
  const section = panel.label.replace('Test: Jump to a screen: ', '')
  console.log(section)
  for (let gi = 0; gi < panel.groups.length; gi++)
    for (let li = 0; li < panel.groups[gi].links.length; li++)
      await capture(section, panel.label, gi, li, panel.groups[gi].title, panel.groups[gi].links[li])
}

const BOT_TITLES = { B1: 'B1, B1a, B1c Build a community bot', B2: 'B2 Bot review status', B3: 'B3, B3b Play against a bot', B4: 'B4 View leaderboards', B5: 'B5 Reset the leaderboard' }
// The Bot module has its own panels, shown on the bot screens (Creator).
console.log('G. Bot module')
await start('creator', '#/game/tic-tac-toe/bot')
const bot = (await run('window.__g.list()')).filter((p) => /^Test: Jump to a B\d/.test(p.label))
for (const panel of bot) {
  for (let li = 0; li < panel.groups[0].links.length; li++) {
    // The panels live on bot screens; make sure we are on one before each click.
    if (!(await run(`window.__g.list().some((p) => p.label === ${JSON.stringify(panel.label)})`))) {
      await start('creator', '#/game/tic-tac-toe/bot')
    }
    await capture('G. Bot module', panel.label, 0, li, BOT_TITLES[panel.label.match(/B\d/)[0]], panel.groups[0].links[li])
  }
}

// A partial run (--only, --limit) updates its screens and keeps the rest of the manifest.
const manifestPath = join(OUT, 'manifest.json')
let final = manifest
if ((only || limit < Infinity) && existsSync(manifestPath)) {
  const old = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const fresh = new Map(manifest.map((m) => [m.file, m]))
  final = old.map((m) => fresh.get(m.file) ?? m).concat(manifest.filter((m) => !old.some((o) => o.file === m.file)))
}
writeFileSync(manifestPath, JSON.stringify(final, null, 2))
console.log(`\n${manifest.length} screenshots in docs/screens/ (manifest.json has ${final.length})`)
cleanup()
process.exit(0)
