import { Award, Lock, Trophy } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { myImpact, neighbourhoodChallenge } from '../../api/endpoints.ts'
import { ErrorMessage, Loading } from '../../ui/common.tsx'
import { useLoad } from '../../ui/load.ts'
import { badgePercent, nextBadge } from './impact.ts'

// Mon impact citoyen : points et badges gagnés seulement quand la modération valide un
// signalement (jamais à l'envoi, pour ne pas pousser aux faux signalements), et le défi
// des quartiers sur 30 jours, sans aucune donnée personnelle.

export function ImpactPanel() {
  const { t } = useTranslation()
  const { load, reload } = useLoad(myImpact)
  const challenge = useLoad(neighbourhoodChallenge)

  return (
    <section aria-labelledby="impact-title" className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-5 shadow-card">
      <h2 id="impact-title" className="flex items-center gap-2 font-bold text-ink">
        <Award aria-hidden="true" className="size-5 text-brand-600" />
        {t('impact.title')}
      </h2>

      {load.state === 'loading' && <Loading />}
      {load.state === 'error' && <ErrorMessage code={load.code} onRetry={reload} />}
      {load.state === 'ready' && (
        <>
          <div className="flex items-center justify-between rounded-2xl bg-mint p-4">
            <div>
              <p className="text-3xl font-extrabold text-brand-900">
                {t('impact.points', { count: load.data.points })}
              </p>
              <p className="text-sm text-brand-900">
                {t('impact.counters', {
                  validated: load.data.counters.validated,
                  completed: load.data.counters.completed,
                })}
              </p>
            </div>
            <Trophy aria-hidden="true" className="size-10 text-brand-600" />
          </div>
          <p className="text-sm text-muted">
            {t('impact.rules', { validated: load.data.rules.validated, completed: load.data.rules.completed })}
          </p>

          <ul className="grid grid-cols-2 gap-2">
            {load.data.badges.map((badge) => (
              <li
                key={badge.code}
                className={`flex flex-col gap-1 rounded-xl border-2 p-3 ${
                  badge.earned ? 'border-brand-600 bg-mint' : 'border-line bg-surface'
                }`}
              >
                <span className="flex items-center gap-1 font-bold text-ink">
                  {badge.earned ? (
                    <Award aria-hidden="true" className="size-5 shrink-0 text-brand-600" />
                  ) : (
                    <Lock aria-hidden="true" className="size-4 shrink-0 text-muted" />
                  )}
                  {badge.label}
                </span>
                <span className="text-xs text-muted">{badge.description}</span>
                <span className="text-xs font-semibold text-brand-900">
                  {badge.earned
                    ? t('impact.earned')
                    : t('impact.progress', { current: badge.progress.current, target: badge.progress.target })}
                </span>
                {!badge.earned && (
                  <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-line">
                    <span className="block h-full rounded-full bg-brand-600" style={{ width: `${badgePercent(badge)}%` }} />
                  </span>
                )}
              </li>
            ))}
          </ul>
          {nextBadge(load.data.badges) && (
            <p className="text-sm text-ink">{t('impact.next', { label: nextBadge(load.data.badges)?.label })}</p>
          )}
        </>
      )}

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <h3 className="font-bold text-ink">{t('impact.challenge.title')}</h3>
        <p className="text-sm text-muted">{t('impact.challenge.body')}</p>
        {challenge.load.state === 'loading' && <Loading />}
        {challenge.load.state === 'error' && <ErrorMessage code={challenge.load.code} onRetry={challenge.reload} />}
        {challenge.load.state === 'ready' &&
          (challenge.load.data.ranking.length === 0 ? (
            <p className="text-sm text-muted">{t('impact.challenge.empty')}</p>
          ) : (
            <ol className="flex flex-col gap-1">
              {challenge.load.data.ranking.map((row) => (
                <li key={row.organisation_id} className="flex items-center justify-between gap-2 rounded-xl bg-surface px-3 py-2">
                  <span className="flex items-center gap-2 text-ink">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                      {row.rank}
                    </span>
                    {row.name}
                  </span>
                  <span className="text-sm font-semibold text-brand-900">
                    {t('impact.challenge.completed', { count: row.completed })}
                  </span>
                </li>
              ))}
            </ol>
          ))}
      </div>
    </section>
  )
}
