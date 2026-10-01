import { Section, Specimen, TokenValue } from './Gallery'
import styles from './DesignSystemPage.module.css'

const colorGroups: { title: string; tokens: { name: string; use: string }[] }[] = [
  {
    title: 'Neutrals and surfaces',
    tokens: [
      { name: '--ink', use: 'Text, borders, every shadow' },
      { name: '--text-body', use: 'Body copy' },
      { name: '--text-muted', use: 'Secondary text (not on sand)' },
      { name: '--surface', use: 'Cream: modals, panels, user bubble' },
      { name: '--surface-raised', use: 'Bot bubble, Google button, post cards, inputs' },
      { name: '--surface-sand', use: 'Tags, selected sidebar item' },
      { name: '--page-bg', use: 'Page base under the gradient' },
      { name: '--divider', use: 'List dividers' },
    ],
  },
  {
    title: 'Brand and status',
    tokens: [
      { name: '--brand', use: 'Primary actions only' },
      { name: '--warning-fg', use: 'Warning border, dot' },
      { name: '--warning-tint', use: 'Warning background' },
      { name: '--error', use: 'Error border, icon, meter' },
      { name: '--error-tint', use: 'Error background' },
      { name: '--error-text', use: 'Red text' },
      { name: '--success-solid', use: 'Confirmed, success border' },
      { name: '--success-tint', use: 'Confirmed status dot' },
      { name: '--success-soft', use: 'SNAP APPROVED, success banner' },
      { name: '--success-text', use: 'Green text' },
      { name: '--assumed-fg', use: 'Assumption icon, segment' },
      { name: '--assumed-tint', use: 'Assumption background' },
      { name: '--assumed-text', use: 'Violet text' },
      { name: '--star', use: 'Star rating' },
    ],
  },
]

const typeRoles = [
  { cls: 't-display', label: 'Landing display', spec: 'Bricolage ExtraBold 92 / 0.96, -4%', sample: 'Prompt it. Play it.' },
  { cls: 't-page-title', label: 'Page title', spec: 'Bricolage ExtraBold 42, -1%', sample: 'Everything worth borrowing.' },
  { cls: 't-section', label: 'Section heading, modal title', spec: 'Bricolage ExtraBold 24', sample: 'How it was built' },
  { cls: 't-card-title', label: 'Card title', spec: 'Bricolage ExtraBold 20', sample: 'Stuck on level 3 layout' },
  { cls: 't-panel-title', label: 'Panel title', spec: 'Bricolage Bold 18', sample: 'CANON checklist' },
  { cls: 't-body-lg', label: 'Body large', spec: 'Geist Regular 16 / 1.5', sample: 'Got it. A hidden-card cricket race to 100.' },
  { cls: 't-body', label: 'Body', spec: 'Geist Regular 14 / 18', sample: 'Every Boost and Playbook here is something another creator solved.' },
  { cls: 't-small', label: 'Small', spec: 'Geist Regular 11 / 1.4', sample: 'A small description of what the game is...' },
  { cls: 't-label', label: 'Label, breadcrumb, tag', spec: 'Geist Mono Bold 11 uppercase', sample: 'Snap Library / Browse' },
]

const radii = ['--radius-accent', '--radius-xs', '--radius-badge', '--radius-control', '--radius-sm', '--radius-md', '--radius-card', '--radius-lg', '--radius-round']
const borders = ['--border-thin-w', '--border-badge-w', '--border-w', '--border-accent-w']
const shadows = [
  { name: '--shadow-sm', use: 'Small buttons, chips, inputs, composer, static panels' },
  { name: '--shadow-md', use: 'Default buttons, toasts' },
  { name: '--shadow-lg', use: 'Modals' },
]
const spaces = ['--space-0-5', '--space-1', '--space-1-5', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-8', '--space-10', '--space-12']

export function TokenSections() {
  return (
    <>
      <Section id="colors" title="Colour">
        {colorGroups.map((g) => (
          <Specimen key={g.title} label={g.title} wide>
            <div className={styles.swatches}>
              {g.tokens.map((t) => (
                <div key={t.name} className={styles.swatch}>
                  <span className={styles.chip} style={{ background: `var(${t.name})` }} />
                  <TokenValue name={t.name} />
                  <span className="t-small t-body-color">{t.use}</span>
                </div>
              ))}
            </div>
          </Specimen>
        ))}
        <Specimen label="Contrast: muted text (#6f6a57)" wide>
          <div className={styles.contrast}>
            <span className={`t-small t-muted ${styles.onCream}`}>11px on cream: 5.2:1, passes</span>
            <span className={`t-small t-muted ${styles.onPage}`}>11px on page: 4.5:1, passes</span>
            <span className={`t-small t-muted ${styles.onSand}`}>11px on sand: 4.35:1, use body grey instead</span>
          </div>
        </Specimen>
      </Section>

      <Section id="type" title="Type scale" note="Bricolage Grotesque for headings, Geist for body, Geist Mono for buttons, labels and tags.">
        <div className={styles.typeList}>
          {typeRoles.map((r) => (
            <div key={r.cls} className={styles.typeRow}>
              <div className={styles.typeMeta}>
                <span className="t-label">{r.label}</span>
                <span className="t-small t-body-color">{r.spec}</span>
              </div>
              <p className={r.cls}>{r.sample}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="shape" title="Radius, borders, shadows">
        <Specimen label="Radius" wide>
          {radii.map((r) => (
            <div key={r} className={styles.shapeItem}>
              <span className={styles.radiusBox} style={{ borderRadius: `var(${r})` }} />
              <TokenValue name={r} />
            </div>
          ))}
        </Specimen>
        <Specimen label="Border widths" wide>
          {borders.map((b) => (
            <div key={b} className={styles.shapeItem}>
              <span className={styles.borderBox} style={{ borderWidth: `var(${b})` }} />
              <TokenValue name={b} />
            </div>
          ))}
        </Specimen>
        <Specimen label="Elevation: three levels only" wide>
          {shadows.map((s) => (
            <div key={s.name} className={styles.shapeItem}>
              <span className={styles.shadowBox} style={{ boxShadow: `var(${s.name})` }} />
              <TokenValue name={s.name} />
              <span className="t-small t-body-color">{s.use}</span>
            </div>
          ))}
        </Specimen>
      </Section>

      <Section id="spacing" title="Spacing" note="4px base.">
        <div className={styles.spaceList}>
          {spaces.map((s) => (
            <div key={s} className={styles.spaceRow}>
              <TokenValue name={s} />
              <span className={styles.spaceBar} style={{ width: `var(${s})` }} />
            </div>
          ))}
        </div>
      </Section>

      <Section id="background" title="Page background" note="Cream base with the Figma gradient and grain at 78% opacity.">
        <div className={styles.bgSample} />
      </Section>
    </>
  )
}
