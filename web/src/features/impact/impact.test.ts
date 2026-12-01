import { describe, expect, it } from 'vitest'

import type { ImpactBadge } from '../../api/types.ts'
import { badgePercent, nextBadge } from './impact.ts'

const badge = (code: string, current: number, target: number): ImpactBadge => ({
  code,
  label: code,
  description: '',
  earned: current >= target,
  progress: { current, target },
})

describe('gamification', () => {
  it('calcule l’avancement d’un badge', () => {
    expect(badgePercent(badge('watch', 2, 5))).toBe(40)
    expect(badgePercent(badge('first', 1, 1))).toBe(100)
  })

  it('propose le badge le plus proche parmi ceux qui restent', () => {
    const badges = [badge('first', 1, 1), badge('watch', 1, 5), badge('clean', 2, 3)]
    expect(nextBadge(badges)?.code).toBe('clean')
    expect(nextBadge([badge('first', 1, 1)])).toBeNull()
  })
})
