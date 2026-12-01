import type { ImpactBadge } from '../../api/types.ts'

// Gamification citoyenne : petites règles d'affichage, testées à part.

/** Avancement d'un badge, en pourcentage entier (0 à 100). */
export function badgePercent(badge: ImpactBadge): number {
  const { current, target } = badge.progress
  if (target <= 0) return 100
  return Math.min(100, Math.round((current / target) * 100))
}

/** Le prochain badge à gagner : le moins avancé parmi ceux qui restent, sinon null. */
export function nextBadge(badges: ImpactBadge[]): ImpactBadge | null {
  const remaining = badges.filter((badge) => !badge.earned)
  if (remaining.length === 0) return null
  return remaining.reduce((best, badge) => (badgePercent(badge) > badgePercent(best) ? badge : best))
}
