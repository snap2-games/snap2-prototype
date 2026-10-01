import { TestButton, TestNote, TestPanel } from '../../components/ui/TestAid'
import { Fragment, useState } from 'react'
import { BuildConsoleMessage, BuildConsolePanel } from '../../components/chat/BuildConsole'
import { CanonChecklist, type CanonItem } from '../../components/chat/CanonChecklist'
import { BotBubble, SystemMessage, TypingBubble, UserBubble } from '../../components/chat/ChatBubble'
import { FinalPrompt } from '../../components/chat/FinalPrompt'
import { Annotation } from '../../components/ui/Annotation'
import { Composer } from '../../components/chat/Composer'
import { SidebarGuest } from '../../components/shell/SidebarGuest'
import { SidebarSignedIn } from '../../components/shell/SidebarSignedIn'
import { TopBar } from '../../components/shell/TopBar'
import { Avatar } from '../../components/ui/Avatar'
import { Banner } from '../../components/ui/Banner'
import { Button, IconButton, type ButtonVariant } from '../../components/ui/Button'
import { CreatorCard, GameCard, PanelCard, PostCard, PromptStepCard } from '../../components/ui/Card'
import { CommentItem } from '../../components/ui/CommentItem'
import { ItemCard } from '../../components/ui/ItemCard'
import { Leaderboard } from '../../components/ui/Leaderboard'
import { gameComments } from '../../mock/community'
import { libraryItems } from '../../mock/library'
import { CreditMeter } from '../../components/ui/CreditMeter'
import { GateModal } from '../../components/ui/GateModal'
import { gateActions, gateCopy, type GateAction } from '../../components/ui/gateCopy'
import { Checkbox, TextArea, TextInput } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Spinner } from '../../components/ui/Spinner'
import { StarRating, StarRatingInput } from '../../components/ui/StarRating'
import { Chip, CreditsPill, Placeholder, Tag } from '../../components/ui/Tag'
import { Toast, useToast } from '../../components/ui/Toast'
import {
  cricketBuildLines,
  cricketBuildSteps,
  cricketChecklist,
  cricketPrompt,
  cricketReply,
} from '../../mock/chat'
import { games } from '../../mock/games'
import { users } from '../../mock/users'
import mazeShot from '../../assets/images/game-maze-labyrinth.jpg'
import { Row, Section, Specimen } from './Gallery'
import styles from './DesignSystemPage.module.css'

const states = ['Default', 'Hover', 'Pressed', 'Focus', 'Disabled', 'Loading'] as const
const force = { Hover: 'hover', Pressed: 'pressed', Focus: 'focus' } as const

function ButtonStates() {
  const rows: { label: string; variant: ButtonVariant; size?: 'sm'; text: string; icon?: 'google' }[] = [
    { label: 'Primary', variant: 'primary', text: 'Upgrade now' },
    { label: 'Secondary', variant: 'secondary', text: 'Continue with Google', icon: 'google' },
    { label: 'Outline', variant: 'outline', text: 'Remix' },
    { label: 'Text link', variant: 'text', text: 'Keep browsing for free' },
    { label: 'Small', variant: 'primary', size: 'sm', text: 'Post comment' },
  ]
  return (
    <div className={styles.stateGrid}>
      <span />
      {states.map((s) => (
        <span key={s} className={`t-label ${styles.stateHead}`}>
          {s}
        </span>
      ))}
      {rows.map((r) => (
        <Fragment key={r.label}>
          <span className="t-label">{r.label}</span>
          {states.map((s) => (
            <Button
              key={s}
              variant={r.variant}
              size={r.size}
              icon={r.icon}
              force={s in force ? force[s as keyof typeof force] : undefined}
              disabled={s === 'Disabled'}
              loading={s === 'Loading'}
            >
              {r.text}
            </Button>
          ))}
        </Fragment>
      ))}
      <span className="t-label">Icon</span>
      {states.slice(0, 4).map((s) => (
        <span key={s}>
          <IconButton
            icon="bell"
            label="Notifications"
            dot
            force={s in force ? force[s as keyof typeof force] : undefined}
          />
        </span>
      ))}
    </div>
  )
}

function ModalSpecimens() {
  const [open, setOpen] = useState(false)
  const [action, setAction] = useState<GateAction>('build')
  const [gateOpen, setGateOpen] = useState(false)
  const toast = useToast()

  return (
    <>
      <Specimen label="Modal (27:2417, Figma sample copy)">
        <div className={styles.stack}>
          <div className={styles.modalStage}>
            <Modal
              inline
              open
              onClose={() => {}}
              title="Build on what the community's already figured out"
              body="Every Boost and Playbook here is something another creator solved so you don't have to."
            >
              <Button fullWidth>Upgrade now</Button>
              <Button variant="text">Keep browsing for free</Button>
            </Modal>
          </div>
          <Row>
            <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
              Open live
            </Button>
          </Row>
        </div>
      </Specimen>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Build on what the community's already figured out"
        body="Every Boost and Playbook here is something another creator solved so you don't have to."
      >
        <Button fullWidth onClick={() => setOpen(false)}>
          Upgrade now
        </Button>
        <Button variant="text" onClick={() => setOpen(false)}>
          Keep browsing for free
        </Button>
      </Modal>

      <Specimen label="Gate modal: pick an action">
        <div className={styles.stack}>
          <Row>
            {gateActions.map((a) => (
              <Chip key={a} active={a === action} onClick={() => setAction(a)}>
                {a}
              </Chip>
            ))}
          </Row>
          <p className="t-small t-body-color">
            Copy source: {gateCopy[action].source}
            {gateCopy[action].placeholder ? ' (placeholder)' : ' (verbatim)'}
          </p>
          <div className={styles.modalStage}>
            <GateModal inline open action={action} onClose={() => {}} onSignUp={() => {}} />
          </div>
          <Row>
            <Button variant="secondary" size="sm" onClick={() => setGateOpen(true)}>
              Open live
            </Button>
          </Row>
        </div>
      </Specimen>
      <GateModal
        open={gateOpen}
        action={action}
        onClose={() => setGateOpen(false)}
        onSignUp={() => {
          setGateOpen(false)
          toast('success', 'Mock sign-up complete')
        }}
      />
    </>
  )
}

function ChecklistDemo() {
  const [items, setItems] = useState<CanonItem[]>(cricketChecklist)
  const confirmNext = () => {
    const i = items.findIndex((x) => x.status === 'assumed')
    if (i === -1) return setItems(cricketChecklist)
    setItems(items.map((x, j) => (j === i ? { ...x, status: 'confirmed' } : x)))
  }
  return (
    <div className={styles.stack}>
      <CanonChecklist items={items} />
      <Row>
        <Button size="sm" variant="secondary" onClick={confirmNext}>
          {items.some((x) => x.status === 'assumed') ? 'Confirm next item' : 'Reset checklist'}
        </Button>
      </Row>
    </div>
  )
}

export function ComponentSections() {
  const toast = useToast()
  const [rating, setRating] = useState(0)
  const [chip, setChip] = useState<'top' | 'new'>('top')

  return (
    <>
      <Section
        id="buttons"
        title="Buttons"
        proposed
        note="Hover, pressed, focus, disabled and loading are proposed. Hover lifts 1px and grows the shadow; pressed sinks 2px and drops it."
      >
        <ButtonStates />
      </Section>

      <Section id="modals" title="Modal and gate modal" note="One modal style: cream, 2px ink border, 16px radius, 6px shadow, over a blurred overlay.">
        <ModalSpecimens />
      </Section>

      <Section id="banners" title="Banners and inline messages" note="Warning matches Figma. Error is the stronger out-of-credits style. Info and success are proposed.">
        <div className={styles.composerCol}>
          <Specimen label="Warning: low credits (M2a)" wide>
            <Banner tone="warning" title="12 credits left" action={<Button>Upgrade</Button>} onClose={() => {}}>
              Upgrade to Creator for a monthly credit allowance.
            </Banner>
          </Specimen>
          <Specimen label="Error: not enough credits (M2b)" proposed wide>
            <Banner
              tone="error"
              title="Not enough credits for this build"
              action={
                <Row>
                  <Button variant="text">Save for later</Button>
                  <Button>Upgrade</Button>
                </Row>
              }
              onClose={() => {}}
            >
              Upgrade, or save this as a draft for later.
            </Banner>
          </Specimen>
          <Specimen label="Info" proposed wide>
            <Banner tone="info" title="Remixing Century Card Game by nazar_m" />
          </Specimen>
          <Specimen label="Success" proposed wide>
            <Banner tone="success" title="Your game is live" />
          </Specimen>
          <Specimen label="Inline size" proposed wide>
            <div className={styles.stack}>
              <Banner tone="success" size="sm">Patched, retry passed. 6/6 tests now passing.</Banner>
              <Banner tone="warning" size="sm">12 credits left</Banner>
              <Banner tone="error" size="sm">Your file is 72 MB. The limit is 50 MB.</Banner>
              <Banner tone="info" size="sm">Nothing matches. Try clearing filters.</Banner>
            </div>
          </Specimen>
          <Row>
            <span className="t-small t-body-color">
              Body lines under the credit titles are placeholders; flows.md only gives the titles.
            </span>
          </Row>
        </div>
      </Section>

      <Section id="toast" title="Toast" proposed note="Cream, 2px ink border, 4px shadow. Shows at the bottom centre for 4 seconds.">
        <Specimen label="Success">
          <Toast tone="success" message="Thanks for rating" />
        </Specimen>
        <Specimen label="Neutral">
          <Toast tone="neutral" message="Draft saved" />
        </Specimen>
        <Specimen label="Try it">
          <Row>
            <Button size="sm" onClick={() => toast('success', 'Thanks for rating')}>
              Show success
            </Button>
            <Button size="sm" variant="secondary" onClick={() => toast('neutral', 'Draft saved')}>
              Show neutral
            </Button>
          </Row>
        </Specimen>
      </Section>

      <Section id="inputs" title="Inputs and composer" note="Inputs use the white surface, 2px border and 2px shadow. Error and disabled states are proposed.">
        <div className={styles.fieldCol}>
          <TextInput search placeholder="Search games, boosts, and playbooks..." aria-label="Search" />
          <TextInput label="Display name" placeholder="Nazar M." />
          <TextInput label="Focus" placeholder="Focused field" forceFocus />
          <TextInput label="Username" defaultValue="nazar" error="That username is taken. Try another." />
          <TextInput label="Disabled" placeholder="Not editable" disabled />
          <TextArea label="Textarea" placeholder="Add a helpful suggestion or ask for clarification..." hint="Markdown supported." />
        </div>
        <div className={styles.composerCol}>
          <Specimen label="Composer" wide>
            <Composer onSend={(t) => toast('neutral', `Sent: ${t}`)} />
          </Specimen>
          <Specimen label="Composer focus" proposed wide>
            <Composer forceFocus />
          </Specimen>
          <Specimen label="Composer disabled" proposed wide>
            <Composer disabled />
          </Specimen>
          <Specimen label="Checkbox (checked is proposed)">
            <div className={styles.stack}>
              <Checkbox label="Platformer" />
              <Checkbox label="Card & Board" defaultChecked />
              <Checkbox label="Disabled" disabled />
            </div>
          </Specimen>
        </div>
      </Section>

      <Section id="tags" title="Tags, badges and chips" note="One tag style: Geist Mono Bold 11 uppercase. Active chips are ink everywhere.">
        <Specimen label="Tags and badges">
          <Tag>Puzzle</Tag>
          <Tag variant="outline">Card & Board</Tag>
          <Tag variant="outline">Human vs Bot</Tag>
          <Tag variant="assumed">Assumed</Tag>
          <Tag variant="approved">Snap Approved</Tag>
          <Tag variant="creator">Creator</Tag>
          <Tag variant="new">New</Tag>
          <Tag variant="status">Free</Tag>
        </Specimen>
        <p className="t-small t-body-color">The green FREE status is for Boosts and Playbooks only. Games never show price UI.</p>
        <Specimen label="Chips (hover, pressed, focus are proposed)">
          <Chip active={chip === 'top'} onClick={() => setChip('top')}>
            Top comments
          </Chip>
          <Chip active={chip === 'new'} onClick={() => setChip('new')}>
            Newest
          </Chip>
          <Chip force="hover">Hover</Chip>
          <Chip force="pressed">Pressed</Chip>
          <Chip force="focus">Focus</Chip>
        </Specimen>
        <Specimen label="Credits pill" proposed>
          <CreditsPill credits={100} state="healthy" />
          <CreditsPill credits={12} state="low" />
          <CreditsPill credits={0} state="empty" />
        </Specimen>
        <Specimen label="Stand-in marker (only on screens for flows not built yet)">
          <span className="t-small">Stand-in <Placeholder reason="stand-in for a flow that is not built yet" /></span>
          <Annotation flow="G2" step={5} />
        </Specimen>
      </Section>

      <Section
        id="test-aids"
        title="Test aids (prototype only)"
        note="Shortcuts that drive a test script: quick answers, example changes, sample files, launcher scenarios and pre-filled chats. Dashed grey with a TEST label, so they never read as SNAP's design."
      >
        <Specimen label="Test button">
          <TestButton>Same 5-card hand</TestButton>
          <TestButton disabled>Disabled</TestButton>
        </Specimen>
        <Specimen label="Test panel" wide>
          <TestPanel label="Test changes">
            <Row>
              <TestButton>Darker card backs</TestButton>
              <TestButton>First to 50 runs</TestButton>
            </Row>
          </TestPanel>
        </Specimen>
        <Specimen label="Test note (pre-filled scenario)" wide>
          <TestNote>Test scenario: the next build fails, so you can see C1b.</TestNote>
        </Specimen>
      </Section>

      <Section id="cards" title="Cards">
        <Specimen label="Game cards (no price UI)" wide>
          <div className={styles.gameRow}>
            {games.slice(0, 4).map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        </Specimen>
        <Specimen label="Panel card">
          <PanelCard title="About this game">
            <p className="t-body t-body-color">A procedural maze game with neon aesthetics and adaptive difficulty.</p>
          </PanelCard>
        </Specimen>
        <Specimen label="Creator card">
          <div className={styles.creatorCol}>
            <CreatorCard user={users.nazar} />
          </div>
        </Specimen>
        <Specimen label="Prompt step, full and guest preview (first lines only)" wide>
          <div className={styles.postCol}>
            <div className={styles.stack}>
              <PromptStepCard step={1} date="Sep 17, 8:50 PM" text={cricketPrompt} />
              <PromptStepCard step={1} date="Sep 17, 8:50 PM" text={cricketPrompt} clamped />
            </div>
          </div>
        </Specimen>
        <Specimen label="Post / thread card" wide>
          <div className={styles.postCol}>
            <PostCard
              author={users.mazerunner}
              time="2 hours ago"
              title="Stuck on level 3 layout, can anyone give prompt parameters feedback?"
              body="I am trying to restrict the procedural generation matrix to 8x8 but it keeps overflowing. Here's my layout rules script if anyone wants to check."
              tags={['Showcase', 'Level design', 'Help']}
              image={mazeShot}
              upvotes={24}
              comments={18}
            />
          </div>
        </Specimen>
        <Specimen label="Avatars and spinner">
          <Avatar src={users.nazar.avatar} name="Nazar" size="sm" />
          <Avatar src={users.alex.avatar} name="Alex" size="md" bordered />
          <Avatar src={users.samantha.avatar} name="Samantha" size="lg" />
          <Avatar name="Guest" size="md" />
          <Spinner size="md" />
          <Spinner size="md" tone="success" />
        </Specimen>
      </Section>

      <Section id="g1" title="Browse and play (G1)" note="Comment with reply and upvote, leaderboard, and the Boost / Playbook card. Price UI is allowed on Boosts and Playbooks only.">
        <Specimen label="Comment (upvoted state on the reply)" wide>
          <div className={styles.postCol}>
            <CommentItem comment={gameComments[0]} creatorId="nazar" voted={new Set(['g1r1'])} />
          </div>
        </Specimen>
        <Specimen label="Leaderboard, with your saved score" proposed>
          <div className={styles.creatorCol}>
            <Leaderboard
              rows={[
                { name: 'samantha_design', score: 1459 },
                { name: 'alex_prod', score: 1319 },
                { name: 'Priya S.', score: 1204, you: true },
                { name: 'cricket_fan_99', score: 1179 },
              ]}
            />
          </div>
        </Specimen>
        <Specimen label="Boost and Playbook cards, free and paid" proposed wide>
          <div className={styles.gameRow}>
            {libraryItems.slice(0, 3).map((i) => (
              <div key={i.id} className={styles.creatorCol}>
                <ItemCard item={i} />
              </div>
            ))}
          </div>
        </Specimen>
      </Section>

      <Section id="chat" title="Chat">
        <div className={styles.chatStage}>
          <UserBubble>{cricketPrompt}</UserBubble>
          <BotBubble>{cricketReply}</BotBubble>
          <BuildConsoleMessage title="Building Century..." elapsed="6s" lines={cricketBuildLines} />
          <UserBubble>Let's make a T10 version</UserBubble>
          <BotBubble
            choices={
              <>
                <Button>Fork it</Button>
                <Button variant="outline">Just tweak this one</Button>
              </>
            }
          >
            That's a big enough change it'd break how Test Matches plays. Want to fork it into its own variation instead?
          </BotBubble>
          <Specimen label="System message" proposed wide>
            <SystemMessage>Version 2 saved</SystemMessage>
          </Specimen>
          <Specimen label="SNAP is thinking" proposed wide>
            <TypingBubble />
          </Specimen>
          <Specimen label="Final SNAP-ready prompt (G2 step 5)" proposed wide>
            <BotBubble
              extra={
                <FinalPrompt
                  lines={cricketChecklist.map((i) => ({ label: i.label, value: i.value }))}
                  action={<Button>Build</Button>}
                />
              }
            >
              Here&apos;s your SNAP-ready prompt. Build it, or keep chatting to change anything.
            </BotBubble>
          </Specimen>
        </div>
      </Section>

      <Section
        id="checklist"
        title="CANON checklist and Build Console"
        note="The progress bar is worked out from the real counts. Try 'Confirm next item'."
      >
        <div className={styles.panelRow}>
          <ChecklistDemo />
          <Specimen label="With open items (proposed) and empty">
            <div className={styles.stack}>
              <CanonChecklist
                items={cricketChecklist.map((i, n) =>
                  n > 3 ? { ...i, status: 'open' as const, value: 'Waiting for your answer' } : i,
                )}
              />
              <CanonChecklist items={[]} />
            </div>
          </Specimen>
          <BuildConsolePanel steps={cricketBuildSteps} />
        </div>
      </Section>

      <Section id="rating" title="Star rating" note="Input: click a star or use the arrow keys.">
        <Specimen label="Display">
          <StarRating value={4.7} count={89} />
        </Specimen>
        <Specimen label="Input">
          <StarRatingInput value={rating} onChange={setRating} />
        </Specimen>
        <Specimen label="Input disabled" proposed>
          <StarRatingInput value={3} onChange={() => {}} disabled />
        </Specimen>
      </Section>

      <Section id="credits" title="Credit meter" note="Healthy green, low warning, empty error. 'Low' is 20 credits or fewer (placeholder).">
        {[
          { label: 'Healthy', credits: 100 },
          { label: 'Low', credits: 12 },
          { label: 'Empty', credits: 0 },
        ].map((m) => (
          <Specimen key={m.label} label={m.label}>
            <div className={styles.meterCol}>
              <CreditMeter credits={m.credits} allowance={100} />
            </div>
          </Specimen>
        ))}
      </Section>

      <Section id="shell" title="Sidebars and top bar" note="The page's own sidebar follows the persona switcher above. These frames show every variant side by side.">
        <Specimen label="Guest" wide>
          <div className={styles.frame}>
            <SidebarGuest className={styles.framedSidebar} activeNav="library" />
            <div className={styles.frameContent}>
              <TopBar breadcrumb={[{ label: 'Community' }, { label: '@mazerunner' }]} activeCreators="4.8K" />
            </div>
          </div>
        </Specimen>
        <Specimen label="Signed in, Starter, expanded" wide>
          <div className={styles.frame}>
            <SidebarSignedIn
              className={styles.framedSidebar}
              collapsed={false}
              onToggle={() => {}}
              activeNav="library"
              activeProject="century"
              preview={{ tier: 'starter', credits: 12, allowance: 100 }}
            />
            <div className={styles.frameContent}>
              <TopBar breadcrumb={[{ label: 'Snap Library' }, { label: 'Browse Library' }]} activeCreators="4.8K" />
            </div>
          </div>
        </Specimen>
        <Specimen label="Signed in, Creator, collapsed rail" wide>
          <div className={styles.frame}>
            <SidebarSignedIn
              className={styles.framedSidebar}
              collapsed
              onToggle={() => {}}
              activeProject="century"
              preview={{ tier: 'creator', credits: 480, allowance: 500 }}
            />
            <div className={styles.frameContent}>
              <TopBar breadcrumb={[{ label: 'My Projects' }, { label: 'Century' }, { label: 'Test Matches' }]} />
            </div>
          </div>
        </Specimen>
      </Section>
    </>
  )
}
