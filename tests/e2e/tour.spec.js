import { expect, go, sheet, startDemo, startFresh, state, test, tour } from './fixtures.js'

test('تازه‌وارد: حوزه انتخاب می‌کنه، تور رو تا آخر می‌ره و خدمت‌های حوزه‌اش جلو میان', async ({ page }) => {
  await startFresh(page, { withTour: true })
  const box = tour(page)
  await expect(box.getByRole('heading', { name: 'خوش اومدی! کارت چیه؟' })).toBeVisible()
  await expect(box.getByText('۱ از ۸')).toBeVisible()
  await box.getByRole('button', { name: 'عکاسی', exact: true }).click()
  await box.getByRole('button', { name: 'صدا و پادکست' }).click()
  expect((await state(page)).settings.fields).toEqual(['photo', 'audio'])

  const titles = ['خلاصه: وضعیت امروزت', 'ثبت پروژه', 'پروژه‌ها', 'کارفرماها', 'گزارش', 'تنظیمات و پشتیبان']
  for (const title of titles) {
    await box.getByRole('button', { name: 'بعدی' }).click()
    await expect(box.getByRole('heading', { name: title })).toBeVisible()
    // هر قدمِ منو یه عنصر روشن‌شده داره
    await expect(page.locator('.tour__spot')).toBeVisible()
  }
  await box.getByRole('button', { name: 'قبلی' }).click()
  await expect(box.getByRole('heading', { name: 'گزارش' })).toBeVisible()
  await box.getByRole('button', { name: 'بعدی' }).click()
  await box.getByRole('button', { name: 'بعدی' }).click()
  await expect(box.getByRole('heading', { name: 'آماده‌ای' })).toBeVisible()
  await box.getByRole('button', { name: 'ثبت اولین پروژه' }).click()
  await expect(tour(page)).toHaveCount(0)
  expect((await state(page)).meta.tourSeen).toBe(true)

  // فرم ثبت باز شده و خدمت‌های عکاسی و صدا پیشنهاد اول هستن
  const dialog = sheet(page)
  await expect(dialog.getByRole('button', { name: 'عکاسی', exact: true })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'گویندگی', exact: true })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'ریلز', exact: true })).toHaveCount(0)
})

test('رد کردن و Escape تور رو می‌بنده و دوباره خودکار نمیاد', async ({ page }) => {
  await startFresh(page, { withTour: true })
  await expect(tour(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(tour(page)).toHaveCount(0)
  expect((await state(page)).meta.tourSeen).toBe(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'اولین پروژه‌ات رو ثبت کن' })).toBeVisible()
  await expect(tour(page)).toHaveCount(0)
})

test('تور از تنظیمات دوباره شروع می‌شه و حوزه از همون‌جا عوض می‌شه', async ({ page }) => {
  await startDemo(page)
  await go(page, 'settings')
  await page.getByRole('group', { name: 'حوزه‌ی کارت' }).getByRole('button', { name: 'فیلمبرداری' }).click()
  expect((await state(page)).settings.fields).toEqual(['film'])
  await page.getByRole('button', { name: 'شروع تور' }).click()
  await expect(tour(page)).toBeVisible()
  // کلید N پشت تور فرم باز نمی‌کنه
  await page.keyboard.press('n')
  await expect(page.locator('dialog.sheet')).toHaveCount(0)
  // برای کسی که پروژه داره، آخر فقط «تموم» هست
  for (let i = 0; i < 7; i++) await tour(page).getByRole('button', { name: 'بعدی' }).click()
  await expect(tour(page).getByRole('button', { name: 'ثبت اولین پروژه' })).toHaveCount(0)
  await tour(page).getByRole('button', { name: 'تموم' }).click()
  await expect(tour(page)).toHaveCount(0)
})

test('کاربر قدیمی بعد از به‌روزرسانی تور نمی‌بینه', async ({ page }) => {
  await startDemo(page)
  await page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem('ravon:state'))
    delete db.meta.tourSeen
    delete db.settings.fields
    localStorage.setItem('ravon:state', JSON.stringify(db))
  })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'مهلت تحویل' })).toBeVisible()
  await expect(tour(page)).toHaveCount(0)
})

test.describe('گوشی', () => {
  test.use({ viewport: { width: 375, height: 700 }, hasTouch: true })
  test('کارت تور توی صفحه می‌مونه و روی منوی پایین نمیاد', async ({ page }) => {
    await startFresh(page, { withTour: true })
    const box = tour(page)
    for (let i = 0; i < 7; i++) {
      await box.getByRole('button', { name: 'بعدی' }).click()
      const card = await box.boundingBox()
      expect(card.x).toBeGreaterThanOrEqual(0)
      expect(card.x + card.width).toBeLessThanOrEqual(375)
      expect(card.y).toBeGreaterThanOrEqual(0)
      expect(card.y + card.height).toBeLessThanOrEqual(700)
      const spotEl = page.locator('.tour__spot')
      if (await spotEl.count()) {
        const spot = await spotEl.boundingBox()
        const overlap = card.y < spot.y + spot.height && card.y + card.height > spot.y
        expect(overlap, 'کارت روی عنصر روشن نیفته').toBe(false)
      }
    }
  })
})
