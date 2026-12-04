import { FIELD_SERVICES, FIELDS, SERVICES } from './constants.js'
import { ok } from './result.js'

/** حوزه‌های کاریِ انتخاب‌شده؛ فقط ترتیب پیشنهادِ خدمت‌ها رو عوض می‌کنه */
export function setFields(db, fields) {
  const next = FIELDS.filter((f) => fields.includes(f))
  return ok({ ...db, settings: { ...db.settings, fields: next } })
}

export const toggleField = (db, field) =>
  setFields(db, db.settings.fields.includes(field) ? db.settings.fields.filter((f) => f !== field) : [...db.settings.fields, field])

/** خدمت‌های حوزه‌های انتخاب‌شده، بدون تکرار و به ترتیب حوزه‌ها */
export function fieldServices(fields) {
  return [...new Set(fields.flatMap((f) => FIELD_SERVICES[f] || []))].filter((s) => SERVICES.includes(s))
}

export const finishTour = (db) => ok({ ...db, meta: { ...db.meta, tourSeen: true } })
