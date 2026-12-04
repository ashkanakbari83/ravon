export const STATE_VERSION = 1
export const STATUSES = ['queued', 'active', 'review', 'delivered', 'cancelled']
export const OPEN_STATUSES = ['queued', 'active', 'review']
export const ITEM_STATUSES = ['todo', 'doing', 'done']
// حوزه‌های کاری تولید محتوا و خدمت‌هایی که هرکدوم معمولاً ارائه می‌دن.
// کاربر هر تعداد حوزه انتخاب می‌کنه؛ فقط ترتیبِ پیشنهادِ خدمت‌ها رو تغییر می‌ده و چیزی قفل نمی‌شه.
export const FIELD_SERVICES = {
  video: ['video', 'reels', 'youtube', 'motion', 'color', 'cover'],
  photo: ['photo', 'retouch', 'design'],
  film: ['filming', 'video', 'reels', 'color'],
  writing: ['script', 'copy', 'storyboard', 'content'],
  audio: ['podcast', 'voiceover'],
  design: ['design', 'motion', 'cover'],
  social: ['social', 'content', 'reels'],
}
export const FIELDS = Object.keys(FIELD_SERVICES)
// ترتیبِ قدیمی‌ها ثابت می‌مونه؛ تازه‌ها بعدشون میان
export const SERVICES = [
  'video', 'reels', 'youtube', 'motion', 'cover', 'color', 'podcast', 'content',
  'photo', 'retouch', 'filming', 'script', 'copy', 'storyboard', 'voiceover', 'design', 'social',
  'other',
]
export const THEMES = ['system', 'light', 'dark']
export const ACCENTS = ['indigo', 'teal', 'plum', 'graphite']
export const MAX_AMOUNT = 999_999_999_999
export const MAX_ENTRY_MINUTES = 24 * 60
export const SOON_DAYS = 7
export const MAX_REVISION_LIMIT = 99
// انتخاب‌های سریعِ «اصلاح رایگان»
export const REVISION_LIMITS = [1, 2, 3, 5]
export const BACKUP_REMINDER_DAYS = 14
