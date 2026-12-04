// تور معرفی برای کاربر تازه: هر بخشِ منو رو روشن می‌کنه و می‌گه برای چیه.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { TOUR_STEPS } from '../data/tour.js'
import { FIELDS } from '../lib/domain/constants.js'
import { toggleField } from '../lib/domain/onboarding.js'

const PAD = 6
const GAP = 14
const CARD_W = 360
const SIDEBAR = '(min-width: 900px) and (min-height: 500px)'
const clamp = (n, min, max) => Math.max(min, Math.min(max, n))

/** همون دکمه توی منوی پایین و کناری هست؛ اونی که الان دیده می‌شه */
function findTarget(name) {
  if (!name) return null
  return [...document.querySelectorAll(`[data-tour="${name}"]`)].find((el) => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  }) || null
}

export default function Tour() {
  const { db, t, run, endTour, openSheet } = useApp()
  const [index, setIndex] = useState(0)
  const [place, setPlace] = useState({ spot: null, card: {}, floating: false })
  const card = useRef(null)
  const step = TOUR_STEPS[index]
  const last = index === TOUR_STEPS.length - 1

  const measure = useCallback(() => {
    const el = findTarget(step.target)
    if (!el) return setPlace({ spot: null, card: {}, floating: false })
    const rect = el.getBoundingClientRect()
    const spot = { top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 }
    const vw = window.innerWidth
    const vh = window.innerHeight
    const floating = window.matchMedia(SIDEBAR).matches
    if (!floating) {
      // گوشی: منو پایینه، پس کارت بالاش میاد؛ اگه هدف بالاست، زیرش
      const below = spot.top < vh / 2
      return setPlace({ spot, floating, card: below ? { top: spot.top + spot.height + GAP } : { bottom: vh - spot.top + GAP } })
    }
    // دسکتاپ: کارت کنار منو
    const height = card.current?.offsetHeight || 240
    const left = rect.left > vw / 2 ? spot.left - GAP - CARD_W : spot.left + spot.width + GAP
    setPlace({
      spot,
      floating,
      card: { left: clamp(left, 16, vw - CARD_W - 16), top: clamp(rect.top + rect.height / 2 - height / 2, 16, vh - height - 16) },
    })
  }, [step])

  useLayoutEffect(() => {
    measure()
    // ارتفاع کارت بعد از رندر عوض می‌شه
    const frame = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(frame)
  }, [measure])

  useEffect(() => {
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  // فوکوس روی دکمه‌ی اصلیِ هر قدم
  useEffect(() => {
    card.current?.querySelector('[data-autofocus]')?.focus()
  }, [index])

  const go = (n) => setIndex(clamp(n, 0, TOUR_STEPS.length - 1))
  const addFirst = () => (endTour(), openSheet('quickAdd'))

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      endTour()
    } else if (event.key === 'Tab') {
      // فوکوس بیرون از کارت نمی‌ره
      const items = [...card.current.querySelectorAll('button:not(:disabled)')]
      const at = items.indexOf(document.activeElement)
      const next = event.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : at === items.length - 1 ? 0 : at + 1
      event.preventDefault()
      items[next].focus()
    }
  }

  const { spot, card: pos, floating } = place
  return (
    <div className={spot ? 'tour' : 'tour tour--plain'} onKeyDown={onKeyDown}>
      {spot && <span className="tour__spot" aria-hidden="true" style={spot} />}
      <div
        ref={card}
        className={floating ? 'tour__card tour__card--float' : 'tour__card'}
        style={spot ? pos : undefined}
        role="dialog"
        aria-modal="true"
        aria-label={t('tour.label')}
      >
        <p className="tour__count">{t('tour.progress', { n: index + 1, total: TOUR_STEPS.length })}</p>
        <h2 className="tour__title">{t(step.title)}</h2>
        <p className="tour__text">{t(step.text)}</p>
        {step.fields && (
          <div className="chips" role="group" aria-label={t('settings.fields')}>
            {FIELDS.map((f) => (
              <button key={f} type="button" className="chip" aria-pressed={db.settings.fields.includes(f)} onClick={() => run(toggleField, f)}>
                {t(`field.${f}`)}
              </button>
            ))}
          </div>
        )}
        <div className="tour__actions">
          {last ? (
            <>
              {!db.projects.length && <button type="button" className="btn btn--primary" data-autofocus onClick={addFirst}>{t('tour.end.go')}</button>}
              <button type="button" className={db.projects.length ? 'btn btn--primary' : 'btn'} data-autofocus={db.projects.length ? true : undefined} onClick={() => endTour()}>{t('tour.done')}</button>
            </>
          ) : (
            <button type="button" className="btn btn--primary" data-autofocus onClick={() => go(index + 1)}>{t('tour.next')}</button>
          )}
          {index > 0 && <button type="button" className="btn" onClick={() => go(index - 1)}>{t('tour.back')}</button>}
          {!last && <button type="button" className="link tour__skip" onClick={() => endTour()}>{t('tour.skip')}</button>}
        </div>
      </div>
    </div>
  )
}
