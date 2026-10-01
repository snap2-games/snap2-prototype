import { atProjectLimit } from '../c4/fork'
import { ProjectLimitModal } from '../c4/ForkModals'
import type { UpgradeState } from '../m1/plans'
import { TestButton, TestNote, TestPanel } from '../../components/ui/TestAid'
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { BuildConsolePanel, type BuildStep } from '../../components/chat/BuildConsole'
import { SystemMessage } from '../../components/chat/ChatBubble'
import { PreviewPane } from '../../components/chat/PreviewPane'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { TextArea, TextInput } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Tag } from '../../components/ui/Tag'
import { usePersona } from '../../state/persona'
import {
  MAX_MB,
  SAMPLES,
  checkFile,
  loadSample,
  scan,
  titleFromFile,
  type FileError,
  type Issue,
  type OpenZip,
  type ScanResult,
} from './uploadChecks'
import styles from './UploadPage.module.css'

type Step = 'requirements' | 'details' | 'scanning' | 'preview'

const SCAN_STAGES = [
  'Unpacking your zip',
  'Loading in the sandbox',
  'Checking structure',
  'Checking runtime',
  'Checking SDK',
  'Checking bot support',
  'Security check',
] as const
/** Which scan stage reports each issue group. */
const STAGE_FOR: Record<Issue['group'], number> = { Structure: 2, Runtime: 3, SDK: 4, Bots: 5, 'Security and policy': 6 }
const STAGE_MS = 700

const POLICY_REASON = "Policy: games on SNAP can't reach outside their sandbox or track players."

const mb = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/**
 * C2 Bring my own game (upload), with C2b Upload blocked.
 * No Figma frame exists for upload, so every screen here is Proposed.
 */
export function UploadPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { persona, projects, addProject } = usePersona()
  // C2 step 2: a Starter who already has a project hits M3's project limit. Checked once, on opening.
  const [projectLimit, setProjectLimit] = useState(() => atProjectLimit(persona, projects))

  const [step, setStep] = useState<Step>('requirements')
  const [file, setFile] = useState<File | null>(null)
  const [zip, setZip] = useState<OpenZip | null>(null)
  const [fileError, setFileError] = useState<FileError | null>(null)
  const [checking, setChecking] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [how, setHow] = useState('')
  const [formErrors, setFormErrors] = useState<{ title?: string; description?: string }>({})

  const [stage, setStage] = useState(0)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [resultsOpen, setResultsOpen] = useState(false)
  const [blockedOpen, setBlockedOpen] = useState(false)
  const [continued, setContinued] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(true)
  const [maximized, setMaximized] = useState(false)

  const input = useRef<HTMLInputElement>(null)
  const timers = useRef<number[]>([])
  const [projectId] = useState(() => `upload-${Date.now()}`)
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // Step 5 and 6: instant file checks. An error stays on the upload screen; OK goes to step 7.
  const pick = async (f: File) => {
    setChecking(true)
    setFileError(null)
    const checked = await checkFile(f)
    setChecking(false)
    if (!checked.ok) {
      setFile(null)
      setFileError(checked.error)
      return
    }
    setFile(f)
    setZip(checked.zip)
    setTitle(titleFromFile(f.name))
    setDescription('')
    setHow('')
    setFormErrors({})
    setStep('details')
  }

  // C2b launcher link: start with the hard-block sample already chosen.
  const [scenario, setScenario] = useState<string | null>(null)
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    const sample = SAMPLES.find((s) => s.id === params.get('sample'))
    if (sample) {
      setScenario(sample.label)
      loadSample(sample).then(pick)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // TEST jump links (?sample=...&autorun=1): once the file is in, fill in the details and start the scan, so the
  // link lands on the scan and its result rather than on the form.
  const autorun = params.get('autorun') === '1'
  useEffect(() => {
    if (autorun && step === 'details' && zip) {
      setDescription('A game uploaded by a TEST link.')
      beginScan(zip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, zip])

  // Step 8: unpack, load in the sandbox and scan (mocked timing).
  const startScan = (e: FormEvent) => {
    e.preventDefault()
    const errors = {
      title: title.trim() ? undefined : 'Add a title.',
      description: description.trim() ? undefined : 'Add a short description.',
    }
    setFormErrors(errors)
    if (errors.title || errors.description || !zip) return
    beginScan(zip)
  }

  // Steps 8 and 9: the scan itself, from the chosen file.
  const beginScan = (chosen: OpenZip) => {
    const scanned = scan(chosen)
    setResult(null)
    setStage(0)
    setStep('scanning')
    const hardAt = scanned.verdict === 'hard block' ? STAGE_FOR['Security and policy'] : SCAN_STAGES.length
    for (let i = 1; i <= hardAt; i++) timers.current.push(window.setTimeout(() => setStage(i), i * STAGE_MS))
    timers.current.push(
      window.setTimeout(() => {
        setResult(scanned)
        // Step 9.
        if (scanned.verdict === 'all clear') finish(false)
        else if (scanned.verdict === 'issues') setResultsOpen(true)
        else setBlockedOpen(true) // C2b step 1 to 3; flagging to admin needs no screen.
      }, (hardAt + 0.5) * STAGE_MS),
    )
  }

  // Preview and play, END: game saved as draft v1.
  const finish = (withWarnings: boolean) => {
    setContinued(withWarnings)
    setResultsOpen(false)
    setPreviewOpen(true)
    setStep('preview')
    addProject({ id: projectId, name: title.trim(), version: 1 })
  }

  // "User fixes and re-uploads" and C2b "back on the upload screen": nothing is saved.
  const backToUpload = () => {
    setResultsOpen(false)
    setBlockedOpen(false)
    setFile(null)
    setZip(null)
    setResult(null)
    setStep('requirements')
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) pick(f)
  }

  if (persona === 'guest') return <Navigate to="/" replace />

  const issues = result?.issues ?? []
  const mustFix = issues.filter((i) => i.severity === 'Must fix')
  const warnings = issues.filter((i) => i.severity === 'Warning')
  const onlyWarnings = mustFix.length === 0 && warnings.length > 0

  const scanSteps: BuildStep[] = SCAN_STAGES.map((label, i) => {
    const found = issues.filter((x) => STAGE_FOR[x.group] === i)
    const blocked = result?.verdict === 'hard block' && i === STAGE_FOR['Security and policy']
    const step: BuildStep = { label, state: blocked ? 'failed' : i < stage ? 'done' : i === stage ? 'active' : 'pending' }
    if (result && found.length && !blocked) {
      const must = found.filter((x) => x.severity === 'Must fix').length
      step.note = must ? `${plural(must, 'issue')} to fix` : plural(found.length, 'warning')
      step.noteTone = must ? 'error' : 'warning'
    }
    if (blocked) Object.assign(step, { note: 'Upload blocked', noteTone: 'error' })
    return step
  })

  const crumbs = [{ label: 'My projects', onClick: () => navigate('/dashboard') }, { label: step === 'preview' ? title : 'Upload a game' }]

  return (
    <AppShell breadcrumb={crumbs} activeProject={step === 'preview' ? projectId : undefined} defaultCollapsed>
      <div className={`${styles.page} ${step === 'preview' && previewOpen ? styles.withPane : ''}`}>
        {/* ---------- Step 3 and 4: requirements and upload ---------- */}
        {step === 'requirements' && (
          <div className={styles.columns}>
            <section className={styles.main}>
              <Annotation flow="C2" step="3 to 4, requirements and upload" />
              <header className={styles.header}>
                <h1 className="t-page-title">
                  Upload a game
                </h1>
              </header>

              <ul className={styles.requirements} aria-label="Requirements">
                {['HTML5', 'index.html at the root', `Zip up to ${MAX_MB} MB`, 'SDK (optional)', 'Bot hook (optional)'].map((r) => (
                  <li key={r} className={styles.requirement}>
                    <span className={styles.check} aria-hidden>
                      <Icon name="check" size="--icon-xs" />
                    </span>
                    {r}
                  </li>
                ))}
              </ul>

              <div
                className={`${styles.drop} ${dragOver ? styles.dropOver : ''} ${fileError ? styles.dropError : ''}`}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(true)
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
              >
                <p className="t-card-title">Drop your .zip here</p>
                <p className="t-body t-body-color">or</p>
                <Button variant="secondary" loading={checking} onClick={() => input.current?.click()}>
                  Choose file
                </Button>
                <input
                  ref={input}
                  type="file"
                  className={styles.hiddenInput}
                  aria-label="Choose a zip file"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    if (f) pick(f)
                  }}
                />
              </div>

              {fileError && (
                <div className={styles.item}>
                  <Annotation flow="C2" step="6, No: inline error, pick another file" />
                  <Banner tone="error" size="sm">
                    <span>
                      {fileError.message}
                    </span>
                  </Banner>
                </div>
              )}
            </section>

            {/* Prototype only: test files so every branch can be tried without a real game. */}
            <TestPanel label="Test files">
              <p className="t-small">Use one, or download it and pick it with Choose file.</p>
              <ul className={styles.sampleList}>
                {SAMPLES.map((s) => (
                  <li key={s.id} className={styles.sample}>
                    <span className={styles.sampleText}>
                      <span className={styles.sampleLabel}>{s.label}</span>
                      <span className="t-small">{s.expect}</span>
                    </span>
                    {s.id !== 'big' && (
                      <a className={`t-label ${styles.download}`} href={`${import.meta.env.BASE_URL}samples/${s.file}`} download>
                        Download
                      </a>
                    )}
                    <TestButton onClick={async () => pick(await loadSample(s))}>Use</TestButton>
                  </li>
                ))}
              </ul>
            </TestPanel>
          </div>
        )}

        {/* ---------- Step 7: title, description, how it was made ---------- */}
        {step === 'details' && file && (
          <form className={styles.form} onSubmit={startScan} noValidate>
            <Annotation flow="C2" step="7, title, description, how it was made" />
            {scenario && <TestNote>Test scenario: the "{scenario}" sample file was chosen for you.</TestNote>}
            <h1 className="t-page-title">
              About your game
            </h1>
            <div className={styles.fileChip}>
              <span className={styles.fileIcon} aria-hidden>
                ZIP
              </span>
              <span className={styles.fileText}>
                <span className={styles.fileName}>{file.name}</span>
                <span className="t-small t-body-color">{mb(file.size)} · file checks passed</span>
              </span>
              <Button size="sm" variant="text" onClick={backToUpload}>
                Change file
              </Button>
            </div>
            <TextInput label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={formErrors.title} />
            <TextArea label="Description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} error={formErrors.description} />
            <TextArea label="How it was made (optional)" rows={3} value={how} onChange={(e) => setHow(e.target.value)} />
            <div className={styles.formActions}>
              <Button type="submit">Continue</Button>
            </div>
          </form>
        )}

        {/* ---------- Step 8: the scan ---------- */}
        {step === 'scanning' && (
          <div className={styles.columns}>
            <section className={styles.main}>
              <Annotation flow="C2" step="8, unpack, sandbox and scan" />
              <h1 className="t-page-title">{title}</h1>
              <p className="t-body-lg t-body-color">
                {result ? 'Scan finished.' : 'Checking your game. This takes a few seconds.'}
              </p>
              {result?.verdict === 'issues' && !resultsOpen && (
                <div className={styles.inlineActions}>
                  <Button variant="secondary" onClick={() => setResultsOpen(true)}>
                    See results
                  </Button>
                </div>
              )}
            </section>
            <div className={styles.panel}>
              <BuildConsolePanel title="Upload scan" steps={scanSteps} intro="SNAP unpacks your zip, runs it in a sandbox and checks structure, runtime, SDK, bot support and security." />
            </div>
          </div>
        )}

        {/* ---------- Preview and play, END: saved as draft v1 ---------- */}
        {step === 'preview' && (
          <section className={styles.main}>
            <Annotation flow="C2" step={continued ? '9, Continue anyway, then preview and play' : '9, all clear: preview and play'} />
            <div className={styles.titleRow}>
              <h1 className="t-page-title">{title}</h1>
              <span className="t-small t-body-color">Draft v1</span>
            </div>
            <SystemMessage>Saved as draft v1</SystemMessage>
            {continued ? (
              <Banner tone="warning" size="sm" title={`Uploaded with ${plural(warnings.length, 'warning')}`}>
                <span>
                  {warnings.map((w) => w.title).join(', ')}
                </span>
              </Banner>
            ) : (
              <Banner tone="success" size="sm" title="All clear">
                <span>
                  Structure, runtime, SDK, bot support and security checks passed.
                </span>
              </Banner>
            )}
            {!previewOpen && (
              <div className={styles.inlineActions}>
                <Button onClick={() => setPreviewOpen(true)}>Play</Button>
              </div>
            )}
          </section>
        )}
      </div>

      {step === 'preview' && previewOpen && (
        <PreviewPane
          note={<Annotation flow="C2" step="9, preview and play" />}
          title={title}
          maximized={maximized}
          onToggleMaximize={() => setMaximized((m) => !m)}
          onClose={() => {
            setMaximized(false)
            setPreviewOpen(false)
          }}
        />
      )}

      {/* ---------- Step 9: results modal, one card per issue ---------- */}
      <Modal
        open={resultsOpen}
        onClose={() => setResultsOpen(false)}
        title={`We found ${plural(issues.length, 'issue')}`}
        body={[mustFix.length && `${plural(mustFix.length, 'issue')} to fix`, warnings.length && plural(warnings.length, 'warning')].filter(Boolean).join(', ')}
      >
        <Annotation flow="C2" step="9, issues found: results modal" />
        <ul className={styles.issues}>
          {issues.map((i) => (
            <li key={i.key} className={styles.issue}>
              <span className={styles.issueHead}>
                <span className="t-label t-body-color">{i.group}</span>
                <Tag variant={i.severity === 'Warning' ? 'warning' : 'mustfix'}>{i.severity}</Tag>
                {i.tag && <Tag variant="outline">{i.tag}</Tag>}
              </span>
              <span className={styles.issueTitle}>{i.title}</span>
              {i.detail && <span className={`t-small ${styles.mono}`}>{i.detail}</span>}
              <span className="t-small t-body-color">
                <strong>How to fix:</strong> {i.fix}
              </span>
            </li>
          ))}
        </ul>
        {onlyWarnings ? (
          <>
            <Annotation flow="C2" step="9, only warnings left: Yes" />
            <Button fullWidth onClick={() => finish(true)}>
              Continue anyway
            </Button>
            <Button fullWidth variant="text" onClick={backToUpload}>
              Fix and re-upload
            </Button>
          </>
        ) : (
          <>
            <Annotation flow="C2" step="9, only warnings left: No, END: fix and re-upload" />
            <Button fullWidth onClick={backToUpload}>
              Fix and re-upload
            </Button>
          </>
        )}
      </Modal>

      {/* ---------- C2b: upload blocked, policy reason, no fix list ---------- */}
      <Modal
        open={blockedOpen}
        onClose={backToUpload}
        title="Upload blocked"
        body={
          <span>
            {POLICY_REASON}
          </span>
        }
      >
        <Annotation flow="C2b" step="3, upload blocked (flagged to admin, no screen); no fix list" />
        <Button fullWidth onClick={backToUpload}>
          Back to upload
        </Button>
      </Modal>
      <ProjectLimitModal
        open={projectLimit}
        onClose={() => {
          setProjectLimit(false)
          navigate('/dashboard')
        }}
        onUpgrade={() => navigate('/upgrade', { state: { returnTo: '/project/upload' } satisfies UpgradeState })}
        onManage={() => {
          const first = projects.find((p) => !p.parentId)
          navigate(first ? `/projects/${first.id}` : '/dashboard')
        }}
      />
    </AppShell>
  )
}
