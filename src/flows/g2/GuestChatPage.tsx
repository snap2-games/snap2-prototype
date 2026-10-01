import { TestButton, TestNote } from '../../components/ui/TestAid'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { CanonChecklist } from '../../components/chat/CanonChecklist'
import { BotBubble, SystemMessage, TypingBubble, UserBubble } from '../../components/chat/ChatBubble'
import { ChatLayout } from '../../components/chat/ChatLayout'
import { Composer } from '../../components/chat/Composer'
import { FinalPrompt } from '../../components/chat/FinalPrompt'
import { AppShell } from '../../components/shell/AppShell'
import { Annotation } from '../../components/ui/Annotation'
import { Banner } from '../../components/ui/Banner'
import { Button } from '../../components/ui/Button'
import { useGate } from '../../state/pendingAction'
import { usePersona } from '../../state/persona'
import {
  answer,
  finalPrompt,
  GUEST_MESSAGE_LIMIT,
  isOffTopic,
  demoChat,
  limitDemo,
  offTopicReply,
  start,
  type Snap,
} from './mockSnap'
import styles from './GuestChatPage.module.css'

type Msg = {
  id: number
  role: 'user' | 'bot' | 'system'
  text: string
  choices?: string[]
  final?: boolean
  /** G2 step shown when annotations are on. */
  step: number
  /** Set on messages that belong to a subflow (G2b limit, G2c off-topic). */
  flow?: 'G2b' | 'G2c'
}

/** What the chat carries over through sign-up (G2 step 8 → A1). */
type SavedChat = { messages: Msg[]; snap: Snap | null }

const THINKING_MS = 700

/**
 * Guest chat (1:844): G2 steps 2 to 7. The CANON checklist fills in as the guest chats,
 * SNAP asks clarifying questions until nothing is open, then shows the final prompt.
 */
export function GuestChatPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { persona } = usePersona()
  const { requireAccount, takePending } = useGate()

  const [messages, setMessages] = useState<Msg[]>([])
  const [snap, setSnap] = useState<Snap | null>(null)
  const [thinking, setThinking] = useState(false)
  // G2b: the guest tried to send an 11th message.
  const [limitHit, setLimitHit] = useState(false)
  const [params] = useSearchParams()
  const nextId = useRef(1)
  const started = useRef(false)

  const push = (m: Omit<Msg, 'id'>) => setMessages((list) => [...list, { ...m, id: nextId.current++ }])

  const guestMessages = messages.filter((m) => m.role === 'user').length

  const send = (text: string, current: Snap | null) => {
    // G2b steps 1 to 3: the 11th guest message is not sent; the limit message opens instead.
    if (persona === 'guest' && guestMessages >= GUEST_MESSAGE_LIMIT) {
      const payload: SavedChat = { messages, snap }
      requireAccount('guest limit', payload, ['G2b', 3])
      setLimitHit(true)
      return false
    }
    // G2c steps 1 to 3: the opening message isn't about games.
    if (!current && isOffTopic(text)) {
      push({ role: 'user', text, step: 1, flow: 'G2c' })
      setThinking(true)
      window.setTimeout(() => {
        setThinking(false)
        push({ role: 'bot', text: offTopicReply, step: 3, flow: 'G2c' })
      }, THINKING_MS)
      return
    }
    push({ role: 'user', text, step: current ? 4 : 1 })
    setThinking(true)
    window.setTimeout(() => {
      const { snap: next, reply } = current ? answer(current, text) : start(text)
      setSnap(next)
      setThinking(false)
      push({ role: 'bot', text: reply.text, choices: reply.choices, final: reply.final, step: reply.final ? 5 : 4 })
    }, THINKING_MS)
  }

  // Arrive from the landing page with an idea, or come back from sign-up with the chat carried over.
  useEffect(() => {
    if (started.current) return
    started.current = true
    const pending = takePending()
    const carried = pending?.action === 'build' || pending?.action === 'guest limit'
    // Signed in: the chat moves into a project (C1). A carried-over chat starts at C1 step 7.
    if (persona !== 'guest') {
      const carriedChat = carried && pending?.payload ? (pending.payload as SavedChat) : undefined
      const idea = (location.state as { idea?: string } | null)?.idea
      navigate('/project/new', { replace: true, state: carriedChat ? { carried: carriedChat } : { idea } })
      return
    }
    // G2b test shortcut from the flow launcher: a chat that has used all 10 guest messages.
    const demo = params.get('demo')
    if (demo === 'offtopic') {
      // G2c: the opening message isn't about games; SNAP steers back.
      setMessages([
        { id: 1, role: 'user', text: "What's the weather tomorrow?", step: 1, flow: 'G2c' },
        { id: 2, role: 'bot', text: offTopicReply, step: 3, flow: 'G2c' },
      ])
      nextId.current = 3
      return
    }
    if (demo === 'limit' || demo === 'mid' || demo === 'final') {
      const { turns, snap: demoSnap } = demo === 'limit' ? limitDemo() : demo === 'mid' ? demoChat(2) : demoChat(10, 'final')
      const list: Msg[] = turns.flatMap(([said, reply], i) => [
        { id: 2 * i + 1, role: 'user' as const, text: said, step: i ? 4 : 1 },
        { id: 2 * i + 2, role: 'bot' as const, text: reply.text, choices: reply.choices, final: reply.final, step: reply.final ? 5 : 4 },
      ])
      nextId.current = list.length + 1
      setMessages(list)
      setSnap(demoSnap)
      // G2b, message 11: the limit message is already open.
      if (params.get('gate') === 'guest limit') setLimitHit(true)
      return
    }
    const idea = (location.state as { idea?: string } | null)?.idea
    if (idea) send(idea, null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const hitBuild = () => {
    const payload: SavedChat = { messages, snap }
    // Signed in already (persona switched mid-chat): continue in C1 at step 7.
    if (requireAccount('build', payload, ['G2', 7])) navigate('/project/new', { state: { carried: payload } })
  }

  const lastBotId = [...messages].reverse().find((m) => m.role === 'bot')?.id

  return (
    <AppShell
      fill
      breadcrumb={[{ label: 'Home', onClick: () => navigate('/') }, { label: 'New game' }]}
    >
      <ChatLayout
        messageCount={messages.length + (thinking ? 1 : 0)}
        title={
          <>
            <h1 className="t-page-title">New game</h1>
          </>
        }
        panel={
          <div className={styles.panel}>
            <Annotation flow="G2" step="3 to 4" />
            <CanonChecklist items={snap?.items ?? []} />
          </div>
        }
        composer={
          <Composer
            disabled={thinking}
            placeholder={
              messages.length ? undefined : 'Describe the game you want to make...'
            }
            onSend={(text) => send(text, snap)}
            onBuild={messages.some((m) => m.final) ? hitBuild : undefined}
          />
        }
      >
        <Annotation flow="G2" step={2} />
        {['mid', 'final', 'offtopic'].includes(params.get('demo') ?? '') && (
          <TestNote>Test scenario: this chat was pre-filled by a TEST link.</TestNote>
        )}
        {params.get('demo') === 'limit' && (
          <TestNote>Test scenario: this chat was pre-filled with 10 guest messages, so the next one hits the limit.</TestNote>
        )}
        {messages.length === 0 && !thinking && (
          <p className="t-body-lg t-body-color">Describe your game idea and SNAP will shape it into a prompt.</p>
        )}

        {messages.map((m) => {
          if (m.role === 'system')
            return (
              <div key={m.id} className={styles.item}>
                <Annotation
                  flow={m.flow ?? 'G2'}
                  step={m.flow === 'G2b' ? '4, back from A1' : '8, back from A1'}
                />
                <SystemMessage>{m.text}</SystemMessage>
              </div>
            )
          if (m.role === 'user')
            return (
              <div key={m.id} className={`${styles.item} ${styles.user}`}>
                <Annotation
                  flow={m.flow ?? 'G2'}
                  step={m.flow === 'G2c' ? '1, asks something off-topic' : m.step === 1 ? 1 : '4, guest answers'}
                />
                <UserBubble>{m.text}</UserBubble>
              </div>
            )
          const latest = m.id === lastBotId
          return (
            <div key={m.id} className={styles.item}>
              <Annotation
                flow={m.flow ?? 'G2'}
                step={m.flow === 'G2c' ? '3, off-topic reply' : m.final ? 5 : '4, clarifying question'}
              />
              <BotBubble
                extra={
                  m.final && snap ? (
                    <FinalPrompt
                      lines={finalPrompt(snap.items)}
                      action={
                        latest && (
                          <span className={styles.build}>
                            <Annotation flow="G2" step={6} />
                            <Button onClick={hitBuild}>Build</Button>
                          </span>
                        )
                      }
                    />
                  ) : undefined
                }
                choices={
                  latest && !thinking && m.choices
                    ? m.choices.map((c) => (
                        <TestButton key={c} onClick={() => send(c, snap)}>
                          {c}
                        </TestButton>
                      ))
                    : undefined
                }
              >
                {m.text}
              </BotBubble>
            </div>
          )
        })}

        {thinking && <TypingBubble />}

        {limitHit && persona === 'guest' && (
          <div className={styles.item}>
            <Annotation flow="G2b" step="4, No: still a guest" />
            <Banner
              tone="warning"
              title="You've reached the guest limit. Sign up free to keep going."
              action={
                <Button
                  size="sm"
                  onClick={() => requireAccount('guest limit', { messages, snap } satisfies SavedChat, ['G2b', 3])}
                >
                  Sign up free
                </Button>
              }
            />
          </div>
        )}

      </ChatLayout>
    </AppShell>
  )
}
