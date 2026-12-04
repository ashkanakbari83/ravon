// قدم‌های تور معرفی. target اسم data-tour روی عنصریه که روشن می‌شه؛ بدون target کارت وسط صفحه میاد.
export const TOUR_STEPS = [
  { id: 'fields', title: 'tour.fields.title', text: 'tour.fields.text', fields: true },
  { id: 'home', target: 'home', title: 'tour.home.title', text: 'tour.home.text' },
  { id: 'new', target: 'new', title: 'tour.new.title', text: 'tour.new.text' },
  { id: 'projects', target: 'projects', title: 'tour.projects.title', text: 'tour.projects.text' },
  { id: 'clients', target: 'clients', title: 'tour.clients.title', text: 'tour.clients.text' },
  { id: 'reports', target: 'reports', title: 'tour.reports.title', text: 'tour.reports.text' },
  { id: 'settings', target: 'settings', title: 'tour.settings.title', text: 'tour.settings.text' },
  { id: 'end', title: 'tour.end.title', text: 'tour.end.text', final: true },
]
