// Catégorie « déchets électroniques » : proposée au citoyen, avec une consigne de sécurité.
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import fr from '../../i18n/fr.json'
import '../../i18n/index.ts'
import { WasteTypePicker } from './WasteTypePicker.tsx'

const hint = fr.details.wasteType.electronicHint.replaceAll("'", '&#x27;')

describe('WasteTypePicker', () => {
  it('propose les déchets électroniques', () => {
    const html = renderToString(<WasteTypePicker value={null} onChange={() => {}} />)
    expect(html).toContain(fr.waste.electronic)
    expect(html).not.toContain(hint)
  })

  it('affiche la consigne de sécurité quand les déchets électroniques sont choisis', () => {
    const html = renderToString(<WasteTypePicker value="electronic" onChange={() => {}} />)
    expect(html).toContain(hint)
    expect(html).toContain('role="note"')
  })
})
