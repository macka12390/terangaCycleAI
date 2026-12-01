// Guide de tri pour les ménages : une carte par type de déchet, sans IA.
import { renderToString } from 'react-dom/server'
import { MemoryRouter, matchRoutes } from 'react-router'
import { describe, expect, it } from 'vitest'

import fr from '../../i18n/fr.json'
import '../../i18n/index.ts'
import { PATHS } from '../../paths.ts'
import { routes } from '../../routes.tsx'
import { WASTE_TYPES } from '../classify/wasteTypes.ts'
import { SortingGuidePage } from './SortingGuidePage.tsx'

const escaped = (text: string) => text.replaceAll("'", '&#x27;')

describe('guide de tri', () => {
  it('a sa route publique', () => {
    const matches = matchRoutes(routes, PATHS.sortingGuide)
    expect(matches?.at(-1)?.route.element).toBeTruthy()
  })

  it('montre chaque type de déchet avec ce qu’on y met et une astuce', () => {
    const html = renderToString(
      <MemoryRouter>
        <SortingGuidePage />
      </MemoryRouter>,
    )
    for (const type of WASTE_TYPES) {
      expect(html).toContain(escaped(fr.waste[type]))
      expect(html).toContain(escaped(fr.guide.items[type].yes[0]))
      expect(html).toContain(escaped(fr.guide.items[type].tip))
    }
    expect(html).toContain(fr.guide.hazardous.title)
  })

  it('a un contenu pour chaque type de déchet', () => {
    expect(Object.keys(fr.guide.items).sort()).toEqual([...WASTE_TYPES].sort())
  })
})
