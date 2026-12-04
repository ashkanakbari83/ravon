import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FIELD_SERVICES, FIELDS, SERVICES } from '../../src/lib/domain/constants.js'
import { messages } from '../../src/i18n/index.js'
import { fieldServices, finishTour, setFields, toggleField } from '../../src/lib/domain/onboarding.js'
import { emptyState, withDefaults } from '../../src/lib/domain/state.js'
import { TOUR_STEPS } from '../../src/data/tour.js'
import { apply, cleanSeed } from './helpers.js'

test('هر حوزه فقط خدمت‌های شناخته‌شده داره و همه‌ی خدمت‌ها یه جایی هستن', () => {
  for (const [field, list] of Object.entries(FIELD_SERVICES)) {
    assert.ok(list.length >= 2, field)
    for (const s of list) assert.ok(SERVICES.includes(s), `${field}: ${s}`)
  }
  const covered = new Set(Object.values(FIELD_SERVICES).flat())
  for (const s of SERVICES.filter((x) => x !== 'other')) assert.ok(covered.has(s) || s === 'content', s)
  assert.equal(new Set(SERVICES).size, SERVICES.length)
  assert.equal(SERVICES.at(-1), 'other')
})

test('انتخاب حوزه: ترتیب ثابت، بدون تکرار و ناشناخته حذف می‌شه', () => {
  let db = emptyState()
  db = apply(db, toggleField, 'photo').db
  db = apply(db, toggleField, 'video').db
  assert.deepEqual(db.settings.fields, ['video', 'photo'])
  db = apply(db, toggleField, 'video').db
  assert.deepEqual(db.settings.fields, ['photo'])
  assert.deepEqual(apply(db, setFields, ['nope', 'audio', 'audio']).db.settings.fields, ['audio'])
})

test('خدمت‌های حوزه‌ها بدون تکرار و به ترتیب حوزه‌ها میان', () => {
  assert.deepEqual(fieldServices([]), [])
  assert.deepEqual(fieldServices(['audio']), ['podcast', 'voiceover'])
  const both = fieldServices(['video', 'film'])
  assert.equal(new Set(both).size, both.length)
  assert.deepEqual(both.slice(0, 2), ['video', 'reels'])
})

test('ذخیره‌ی قدیمی بدون حوزه سالمه و تور رو دوباره نمی‌بینه', () => {
  const old = cleanSeed()
  delete old.settings.fields
  delete old.meta.tourSeen
  old.meta.onboarded = true
  const db = withDefaults(old)
  assert.deepEqual(db.settings.fields, [])
  assert.equal(db.meta.tourSeen, true)
  // تازه‌وارد هنوز تور رو ندیده
  assert.equal(withDefaults(emptyState()).meta.tourSeen, false)
  assert.equal(withDefaults({ settings: { fields: ['photo', 'x', 'photo', 7] } }).settings.fields.join(), 'photo')
  assert.deepEqual(withDefaults({ settings: { fields: 'photo' } }).settings.fields, [])
})

test('پایان تور ثبت می‌شه', () => {
  assert.equal(apply(emptyState(), finishTour).db.meta.tourSeen, true)
})

test('متن همه‌ی حوزه‌ها و قدم‌های تور هست و هدف‌ها یکتان', () => {
  for (const f of FIELDS) assert.ok(messages[`field.${f}`], f)
  for (const s of TOUR_STEPS) {
    assert.ok(messages[s.title] && messages[s.text], s.id)
  }
  const ids = TOUR_STEPS.map((s) => s.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(TOUR_STEPS.at(-1).final)
  assert.equal(TOUR_STEPS.filter((s) => s.final).length, 1)
})
