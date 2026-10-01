import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ensureDraft } from '../../flows/c1/draft'
import { SEED } from '../../flows/c3/iterate'
import { SEEDED_VARIATIONS, createVariation, variationsOf } from '../../flows/c4/fork'
import { usePersona } from '../../state/persona'
import { ProjectOverviewPage } from './ProjectOverviewPage'

/**
 * Bookmarkable demo of the Projects overview (`#/project/overview?demo=variations`), like C1c's static
 * screen: Century with its full set of variations, without forking anything first. The real fork-to-overview
 * flow is unchanged.
 */
export function OverviewDemo() {
  const [params] = useSearchParams()
  const { persona, setPersona, projects, addProject } = usePersona()
  const [ready, setReady] = useState(false)
  // Seed once: React's development double mount would otherwise make the forks twice.
  const seeded = useRef(false)

  useEffect(() => {
    if (seeded.current) return
    seeded.current = true
    // Opened straight from a bookmark as a guest: the demo runs as a Starter.
    const fresh = persona === 'guest'
    if (fresh) setPersona('starter')
    if (params.get('demo') === 'variations' && (fresh || variationsOf(projects, SEED.id).length === 0)) {
      const draft = ensureDraft(SEED.id, SEED.name)
      addProject({ id: SEED.id, name: SEED.name, version: draft.version })
      for (const n of SEEDED_VARIATIONS) {
        const made = createVariation({ name: n, from: draft, fromVersion: draft.version, root: { id: SEED.id, name: SEED.name } })
        addProject({ id: made.id, name: n, version: 1, parentId: SEED.id })
      }
    }
    setReady(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!ready) return null
  return (
    <ProjectOverviewPage
      projectId={SEED.id}
      scenario={`Test scenario: a demo of the Projects overview, with ${SEED.name} and its forks (${SEEDED_VARIATIONS.join(', ')}) already made.`}
    />
  )
}
