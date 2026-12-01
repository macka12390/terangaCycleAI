import { AlertTriangle, Camera, Check, ChevronLeft, Lightbulb, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { PATHS } from '../../paths.ts'
import { Logo } from '../../ui/Logo.tsx'
import { WasteTypeBadge } from '../classify/WasteTypePicker.tsx'
import { WASTE_TYPES } from '../classify/wasteTypes.ts'

// Guide de tri pour les ménages : un bac par matière, ce qu'on y met et ce qu'on n'y met
// pas. Volontairement sans IA : une bouteille ou un carton se reconnaît à l'œil. Page
// publique, consultable hors ligne comme le reste de la PWA.

export function SortingGuidePage() {
  const { t } = useTranslation()
  return (
    <div className="min-h-dvh bg-surface">
      <div className="relative overflow-hidden bg-gradient-to-br from-brand-950 to-brand-700 px-4 pt-6 pb-24 text-white">
        <div aria-hidden="true" className="absolute inset-0 bg-dots" />
        <div className="relative mx-auto flex max-w-2xl flex-col gap-4">
          <Link to={PATHS.home} className="flex min-h-11 w-fit items-center gap-1 font-semibold text-mint">
            <ChevronLeft aria-hidden="true" className="size-5" />
            {t('citizen.back')}
          </Link>
          <Logo className="size-14 rounded-2xl shadow-card" />
          <h1 className="text-3xl font-extrabold tracking-tight">{t('guide.title')}</h1>
          <p className="text-mint">{t('guide.intro')}</p>
        </div>
      </div>

      <main className="relative mx-auto -mt-16 flex max-w-2xl animate-fade-up flex-col gap-4 px-4 pb-10">
        <p role="note" className="rounded-2xl bg-white p-4 text-sm text-ink shadow-card">
          {t('guide.condition')}
        </p>

        <ul className="flex flex-col gap-4">
          {WASTE_TYPES.map((type) => {
            const yes = t(`guide.items.${type}.yes`, { returnObjects: true }) as string[]
            const no = t(`guide.items.${type}.no`, { returnObjects: true }) as string[]
            return (
              <li key={type} className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-5 shadow-card">
                <h2 className="text-lg font-bold">
                  <WasteTypeBadge type={type} />
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="mb-1 text-sm font-bold text-brand-900">{t('guide.yes')}</p>
                    <ul className="flex flex-col gap-1">
                      {yes.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-ink">
                          <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-600" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-1 text-sm font-bold text-warning-ink">{t('guide.no')}</p>
                    <ul className="flex flex-col gap-1">
                      {no.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-ink">
                          <X aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning-ink" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="flex items-start gap-2 rounded-xl bg-mint p-3 text-sm text-brand-900">
                  <Lightbulb aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span>
                    <b>{t('guide.tip')} :</b> {t(`guide.items.${type}.tip`)}
                  </span>
                </p>
              </li>
            )
          })}
        </ul>

        <section className="flex flex-col gap-2 rounded-3xl bg-warning-bg p-5 text-warning-ink">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <AlertTriangle aria-hidden="true" className="size-5" />
            {t('guide.hazardous.title')}
          </h2>
          <p>{t('guide.hazardous.body')}</p>
        </section>

        <Link
          to={PATHS.report}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-900 to-brand-600 px-4 font-bold text-white shadow-card"
        >
          <Camera aria-hidden="true" className="size-5" />
          {t('guide.report')}
        </Link>
      </main>
    </div>
  )
}
