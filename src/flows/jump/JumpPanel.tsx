import { useNavigate } from 'react-router-dom'
import { TestButton, TestPanel } from '../../components/ui/TestAid'
import { useGate } from '../../state/pendingAction'
import { createRemix } from '../c6/remix'
import { gameById } from '../../mock/games'
import { usePersona } from '../../state/persona'
import { clearSocial, updateSocial } from '../../state/social'
import { clearUsage } from '../../state/usage'
import { JUMP_SECTIONS } from './sections'
import styles from './JumpPanel.module.css'

/**
 * One TEST panel per section of flows.md: click a link and you are on that screen, as the persona it needs.
 * The navigation carries a fresh `jump` value, which the app root uses to start the screen new (so a second click
 * on the same link, even while already on that screen, sets it up again).
 */
export function JumpPanel() {
  const navigate = useNavigate()
  const { persona, setPersona, addProject } = usePersona()
  const { clearPending } = useGate()

  return (
    <>
      {JUMP_SECTIONS.map((section) => (
        <TestPanel key={section.id} label={`Jump to a screen: ${section.title}`}>
          {section.groups.map((g) => (
            <details key={g.title} className={styles.group}>
              <summary>{g.title}</summary>
              <div className={styles.links}>
                {g.links.map((l) => (
                  <TestButton
                    key={l.label}
                    onClick={() => {
                      clearPending()
                      if (g.fresh) clearUsage()
                      if (g.resetSocial) clearSocial()
                      const needs = l.as ?? g.as ?? section.as
                      const go = () => {
                        if (l.seed) updateSocial(() => l.seed!)
                        let to = l.to
                        if (l.remix) {
                          // C6: what the Remix button does, then the new project's chat.
                          const made = createRemix(gameById(l.remix)!)
                          addProject({ id: made.id, name: made.name, version: 0, remixOf: l.remix })
                          to = `/project/${made.id}`
                        }
                        navigate(to, { state: { jump: Date.now() } })
                      }
                      if (persona === needs && !g.fresh) return go()
                      // Switching persona (or starting a group clean) re-renders the current screen first, and a
                      // signed-in screen may redirect a guest away, so go a moment later, when that has settled.
                      setPersona(needs)
                      window.setTimeout(go, 60)
                    }}
                  >
                    {l.label}
                  </TestButton>
                ))}
              </div>
            </details>
          ))}
        </TestPanel>
      ))}
    </>
  )
}
