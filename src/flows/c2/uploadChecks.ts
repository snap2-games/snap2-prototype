/*
  C2 upload checks. The instant file checks (step 5) are real: they read the file's bytes.
  The fuller scan (step 8) is mocked: it reads the zip's file list (real) plus an optional
  "snap-mock.json" scenario note inside the zip that says which runtime, SDK and security
  issues to simulate. The sample zips in public/samples/ carry one each.
*/

export const MAX_MB = 50
const MB = 1024 * 1024

/* ---------- Step 5: instant file checks (type, size, opens, not empty) ---------- */

export type FileError = { kind: 'type' | 'size' | 'corrupted' | 'empty'; message: string; verbatim: boolean }

type Entry = { name: string; size: number; method: number; offset: number; compressedSize: number }
export type OpenZip = { entries: Entry[]; bytes: Uint8Array }

const sig = (v: DataView, at: number) => (at + 4 <= v.byteLength ? v.getUint32(at, true) : 0)

/** Read the zip's central directory (its table of contents). Null if the zip can't be opened. */
function readZip(bytes: Uint8Array): OpenZip | null {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  // End-of-central-directory record: within the last 64 KB + 22 bytes.
  let end = -1
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (sig(v, i) === 0x06054b50) {
      end = i
      break
    }
  }
  if (end < 0) return null
  const count = v.getUint16(end + 10, true)
  const dirSize = v.getUint32(end + 12, true)
  const dirStart = v.getUint32(end + 16, true)
  if (dirStart + dirSize > end) return null
  const entries: Entry[] = []
  let p = dirStart
  for (let n = 0; n < count; n++) {
    if (sig(v, p) !== 0x02014b50) return null
    const method = v.getUint16(p + 10, true)
    const compressedSize = v.getUint32(p + 20, true)
    const size = v.getUint32(p + 24, true)
    const nameLen = v.getUint16(p + 28, true)
    const extraLen = v.getUint16(p + 30, true)
    const commentLen = v.getUint16(p + 32, true)
    const offset = v.getUint32(p + 42, true)
    const name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nameLen))
    if (offset >= bytes.length) return null
    entries.push({ name, size, method, offset, compressedSize })
    p += 46 + nameLen + extraLen + commentLen
  }
  return { entries, bytes }
}

export async function checkFile(file: File): Promise<{ ok: true; zip: OpenZip } | { ok: false; error: FileError }> {
  if (!/\.zip$/i.test(file.name))
    return { ok: false, error: { kind: 'type', message: `${file.name} isn't a zip file. Upload your game as a .zip.`, verbatim: false } }
  if (file.size > MAX_MB * MB) {
    // Verbatim pattern from flows.md step 6: "Your file is 72 MB. The limit is 50 MB."
    const mb = Math.round(file.size / MB)
    return { ok: false, error: { kind: 'size', message: `Your file is ${mb} MB. The limit is ${MAX_MB} MB.`, verbatim: true } }
  }
  const zip = readZip(new Uint8Array(await file.arrayBuffer()))
  if (!zip)
    return { ok: false, error: { kind: 'corrupted', message: "We couldn't open this zip. It may be damaged, so try zipping your game again.", verbatim: false } }
  if (!zip.entries.some((e) => !e.name.endsWith('/') && e.size > 0))
    return { ok: false, error: { kind: 'empty', message: 'This zip is empty. Add your game files and try again.', verbatim: false } }
  return { ok: true, zip }
}

/* ---------- Step 8: the fuller scan (mocked) ---------- */

export type Severity = 'Must fix' | 'Warning' | 'Hard block'
export type Group = 'Structure' | 'Runtime' | 'SDK' | 'Bots' | 'Security and policy'

export type Issue = {
  key: string
  group: Group
  severity: Severity
  /** Wording from the flows.md "Upload check issues" table. */
  title: string
  /** Extra tag, e.g. "Best on desktop" (flows.md). */
  tag?: string
  /** What we found in this zip, e.g. the file name. */
  detail?: string
  /** How to fix it. Placeholder copy: flows.md gives none. */
  fix: string
}

/** Every issue from the flows.md table, with its severity exactly as given. */
export const ISSUES: Record<string, Omit<Issue, 'key' | 'detail'>> = {
  'index-not-root': { group: 'Structure', severity: 'Must fix', title: 'index.html not at the root', fix: 'Move index.html to the top level of the zip, not inside a folder.' },
  'missing-files': { group: 'Structure', severity: 'Must fix', title: 'Missing files', fix: 'Add the files your game links to, or remove the links.' },
  'server-code': { group: 'Structure', severity: 'Must fix', title: 'Server-side code', fix: 'Remove server files. Games on SNAP run in the browser only.' },
  'case-mismatch': { group: 'Structure', severity: 'Must fix', title: 'Filename case mismatch', fix: 'Match the file names exactly, including capital letters.' },
  'unused-large': { group: 'Structure', severity: 'Warning', title: 'Unused large files', fix: 'Delete files the game never loads to make it start faster.' },
  'blank-screen': { group: 'Runtime', severity: 'Must fix', title: 'Blank screen after 10 seconds', fix: 'Make sure something draws on screen when the page loads.' },
  'js-errors': { group: 'Runtime', severity: 'Must fix', title: 'JavaScript errors on load', fix: 'Open the game in a browser, check the console and fix the first error.' },
  'needs-backend': { group: 'Runtime', severity: 'Must fix', title: 'Needs a backend', fix: 'Replace calls to your own server with data stored in the game.' },
  'outside-resources': { group: 'Runtime', severity: 'Must fix', title: 'Outside resources not on the allowed list', fix: 'Bundle the files inside the zip instead of loading them from other sites.' },
  'keyboard-only': { group: 'Runtime', severity: 'Warning', title: 'Keyboard only, no touch support', tag: 'Best on desktop', fix: 'Add touch controls so the game works on phones and tablets.' },
  'sdk-missing': { group: 'SDK', severity: 'Warning', title: 'SDK not found', fix: 'Add the SNAP SDK to show scores and game-over on SNAP. It is optional.' },
  'sdk-no-events': { group: 'SDK', severity: 'Warning', title: 'No game-over or score event', fix: 'Call the SDK when the game ends and when the score changes.' },
  // C2c (PM brief: a bot-ready upload check; flows.md has no table row, so severity and copy are placeholders).
  'not-bot-ready': { group: 'Bots', severity: 'Warning', title: 'Not ready for bots', tag: 'Solo only', fix: 'Add the SNAP bot hook (snap-bot.js) so community bots can play your game. Without it, players can only play it on their own and it gets no Bot board.' },
  'sandbox-escape': { group: 'Security and policy', severity: 'Hard block', title: 'Tries to escape the sandbox', fix: '' },
  'suspicious-code': { group: 'Security and policy', severity: 'Hard block', title: 'Suspicious code', fix: '' },
  tracking: { group: 'Security and policy', severity: 'Hard block', title: 'Tracking scripts', fix: '' },
  prohibited: { group: 'Security and policy', severity: 'Hard block', title: 'Prohibited content', fix: '' },
}

const SERVER_FILE = /\.(php|py|rb|jsp|aspx?|cgi|go)$/i

/** Read the stored (uncompressed) scenario note, if the zip has one. */
function scenario(zip: OpenZip): string[] {
  const e = zip.entries.find((x) => x.name === 'snap-mock.json' && x.method === 0)
  if (!e) return []
  try {
    const v = new DataView(zip.bytes.buffer, zip.bytes.byteOffset)
    const start = e.offset + 30 + v.getUint16(e.offset + 26, true) + v.getUint16(e.offset + 28, true)
    const json = JSON.parse(new TextDecoder().decode(zip.bytes.subarray(start, start + e.compressedSize)))
    return Array.isArray(json.issues) ? json.issues : []
  } catch {
    return []
  }
}

export type ScanResult = { verdict: 'all clear' | 'issues' | 'hard block'; issues: Issue[] }

export function scan(zip: OpenZip): ScanResult {
  const files = zip.entries.map((e) => e.name).filter((n) => !n.endsWith('/') && n !== 'snap-mock.json')
  const found: Issue[] = []
  const add = (key: string, detail?: string) => found.push({ key, ...ISSUES[key], detail })

  // Structure, from the real file list.
  if (!files.includes('index.html')) {
    const nested = files.find((n) => /(^|\/)index\.html$/i.test(n))
    if (nested) add('index-not-root', `Found at ${nested}`)
    else add('missing-files', 'No index.html in the zip')
  }
  const server = files.filter((n) => SERVER_FILE.test(n))
  if (server.length) add('server-code', server.join(', '))
  // SDK is optional: missing is a warning.
  if (!files.some((n) => /snap-sdk/i.test(n))) add('sdk-missing')
  // C2c: bot-ready means the zip has the bot hook. A warning: the game still uploads, it just can't be played against bots.
  if (!files.some((n) => /(^|\/)snap-bot\.js$/i.test(n))) add('not-bot-ready')
  // Runtime, SDK events and security: simulated from the scenario note.
  for (const key of scenario(zip)) if (ISSUES[key] && !found.some((i) => i.key === key)) add(key)

  const order: Severity[] = ['Hard block', 'Must fix', 'Warning']
  const groups: Group[] = ['Structure', 'Runtime', 'SDK', 'Bots', 'Security and policy']
  found.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity) || groups.indexOf(a.group) - groups.indexOf(b.group))
  const verdict = found.some((i) => i.severity === 'Hard block') ? 'hard block' : found.length ? 'issues' : 'all clear'
  return { verdict, issues: found }
}

/** "orbit-keys-warnings.zip" becomes "Orbit keys": a starting title for step 7. */
export const titleFromFile = (name: string) => {
  // Sample files end in their test case ("-clean", "-warnings"...), which isn't part of the game name.
  const t = name.replace(/\.zip$/i, '').replace(/-(clean|warnings|mustfix|blocked|nobot)$/i, '').replace(/[-_]+/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/* ---------- Prototype sample files ---------- */

export type Sample = { id: string; file: string; label: string; expect: string }

export const SAMPLES: Sample[] = [
  { id: 'clean', file: 'neon-drift-clean.zip', label: 'Clean game', expect: 'All clear, straight to preview' },
  { id: 'warnings', file: 'orbit-keys-warnings.zip', label: 'Warnings only', expect: 'Results, then Continue anyway' },
  { id: 'mustfix', file: 'pixel-farm-mustfix.zip', label: 'Must fix', expect: 'Results, fix and re-upload' },
  { id: 'nobot', file: 'nebula-run-nobot.zip', label: 'Not bot-ready', expect: 'Results: one warning, then Continue anyway' },
  { id: 'blocked', file: 'shadow-miner-blocked.zip', label: 'Hard block', expect: 'C2b Upload blocked' },
  { id: 'big', file: 'big-open-world.zip', label: 'Too big (72 MB)', expect: 'Inline error' },
  { id: 'corrupted', file: 'broken-download.zip', label: 'Corrupted zip', expect: 'Inline error' },
  { id: 'empty', file: 'empty-game.zip', label: 'Empty zip', expect: 'Inline error' },
  { id: 'notzip', file: 'game-screenshot.png', label: 'Not a zip', expect: 'Inline error' },
]

/** Fetch a sample from public/samples. The 72 MB one is made in the browser instead of shipped. */
export async function loadSample(s: Sample): Promise<File> {
  if (s.id === 'big') return new File([new Uint8Array(72 * MB)], s.file, { type: 'application/zip' })
  const res = await fetch(`${import.meta.env.BASE_URL}samples/${s.file}`)
  return new File([await res.blob()], s.file)
}
