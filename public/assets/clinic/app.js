const $ = (s) => document.querySelector(s),
  main = $('main'),
  dialog = $('dialog')
let state,
  adminPage = /\/(clinic-owner|admin)$/.test(location.pathname.replace(/\/$/, '')),
  toastTimer,
  // بيانات أول تحميل تُمرَّر من refresh() إلى home() حتى لا يعيد طلبها:
  // أوقات اليوم الافتراضي + ذلك اليوم، ومدخلات الزائر أثناء التحميل.
  pendingSlots = null,
  pendingFirstOpen = null,
  pendingForm = null,
  // تعذّر تحميل الأوقات من الخادم: يُعرض زر إعادة محاولة بدل هيكل
  // تحميل يبقى للأبد.
  slotsLoadError = false
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k],
  )
const icon = (i, n = 20) => '<i data-lucide="' + i + '" width="' + n + '" height="' + n + '"></i>'
const tooth =
  '<svg class="mark" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path fill="currentColor" d="M23.8 7.9C18 5.3 10 4.4 6.6 10.4 2 18.5 7.9 28 10.4 36.4c2.7 9.6 8.2 8.1 9.9.2l1.5-6.2c1-4.5 3.5-4.5 4.6.2l1.5 6.3c2.1 8 7.2 8.6 10-.9 1.5-5.2 6.3-14.6 4.6-21.9l-4.2 2-1.9 5.7-2.9-6.9-6.6-2.5 5.9-2.3 1.6-4.5c-4-.3-6.6.9-10.6 2.3Z"/><path d="m38 0 2.2 6.8 6.8 2.3-6.8 2.2L38 18l-2.3-6.7L29 9l6.7-2.2Z" fill="currentColor"/><path d="M13 16q8 10 18 3" stroke="white" stroke-width="2.8" stroke-linecap="round"/></svg>'
const mirror =
  '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="15" cy="15" r="10" stroke="currentColor" stroke-width="2.5"/><circle cx="15" cy="15" r="6" fill="currentColor" opacity=".28"/><path d="M22.5 22.5 27 27" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M27 27l12.5 12.5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
const brand = () =>
  '<a href="../../" target="_top" class="brand" aria-label="فتح قائمة الأقسام">' + tooth + '<div>' + 'مركز صحي' + '<small>نسخة تجريبية</small></div></a>'
const num = (n) => String(n).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776)
const dt = (ts, time = false) =>
  new Intl.DateTimeFormat('ar-IQ', {
    timeZone: 'Asia/Baghdad',
    numberingSystem: 'latn',
    ...(time ? { hour: 'numeric', minute: '2-digit' } : { day: 'numeric', month: 'long', year: 'numeric' }),
  }).format(typeof ts === 'string' ? new Date(ts + ':00+03:00') : new Date(ts))
const btn = (a, label, i = '', cls = 'primary', id = '') =>
  '<button type="button" data-action="' +
  a +
  '" data-id="' +
  esc(id) +
  '" class="' +
  cls +
  '">' +
  (i ? icon(i) : '') +
  label +
  '</button>'
const field = (label, attrs, ic = '') =>
  '<label>' +
  (ic ? '<span class="flabel">' + icon(ic, 17) + esc(label) + '</span>' : label) +
  '<input ' + attrs + '></label>'
const empty = (t, i = 'inbox') => '<div class="empty">' + icon(i, 28) + esc(t) + '</div>'
const submit = (t, cls = '', ic = '') =>
  '<div class="error" role="alert"></div><button type="submit" class="primary full' +
  (cls ? ' ' + cls : '') +
  '">' +
  (ic ? icon(ic, 18) : '') +
  t +
  '</button>'
const badge = (i, cls = '') => '<span class="badge ' + cls + '">' + icon(i, 25) + '</span>'
const renderIcons = () => lucide.createIcons({ attrs: { 'stroke-width': 1.85 } })
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
// الوضع الليلي: الاختيار محفوظ في localStorage، والافتراضي من نظام الجهاز.
const storedTheme = () => {
  try { return localStorage.getItem('basma-theme') || '' } catch { return '' }
}
const applyTheme = (t) => {
  const dark = t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = dark ? '#0d1424' : '#2460ed'
  return dark ? 'dark' : 'light'
}
const setTheme = (t) => {
  try { localStorage.setItem('basma-theme', t) } catch {}
  applyTheme(t)
}
let toothFrame = 0
function observeTooth() {
  if (toothFrame) return
  toothFrame = requestAnimationFrame(() => {
    toothFrame = 0
    if (reducedMotion.matches) return
    const viewport = window.innerHeight
    document.querySelectorAll('.molar-art').forEach(art => {
      const {top, height, bottom} = art.getBoundingClientRect()
      const visible = top < viewport && bottom > 0
      art.classList.toggle('in-view', visible)
    })
  })
}
// عارض السن ثلاثي الأبعاد: 16 صورة للسن نفسه (كل 22.5°) — الإطار 0 هو
// الصورة الأصلية نفسها. سحب أفقي (لمس + فأرة) للتدوير 360°، دوران
// تلقائي بطيء (دورة كاملة ~12 ثانية) عند ظهور السن، وتلاشٍ قصير بين
// الإطارات حتى لا يقفز السن، وتسريع مؤقت عند المرور عليه أو بعد السحب.
// بلا WebGL وبلا اهتزاز: صور ثابتة فقط، فيعمل على كل الهواتف.
const TOOTH_FRAMES = 16
function initTooth3d() {
  const img = document.querySelector('.tooth-hero .tooth-3d')
  if (!img || img.dataset.viewer) return
  img.dataset.viewer = '1'
  const top = img.parentElement.querySelector('.tooth-3d-next')
  const frameUrl = (i) => 'tooth-3d/frame-' + String(i).padStart(2, '0') + '.png'
  const frames = []
  for (let i = 0; i < TOOTH_FRAMES; i++) {
    const f = new Image()
    if (i === 0) f.src = frameUrl(i)
    frames.push(f)
  }
  const ensureFrame = (i) => {
    if (!frames[i].src) frames[i].src = frameUrl(i)
    return frames[i]
  }
  let restPreloaded = false
  const preloadRestFrames = () => {
    if (restPreloaded) return
    restPreloaded = true
    for (let i = 1; i < TOOTH_FRAMES; i++) ensureFrame(i)
  }
  const art = img.closest('.molar-art')
  if ('IntersectionObserver' in window && !reducedMotion.matches && !navigator.connection?.saveData) {
    const observer = new IntersectionObserver(entries=>{
      if (!art.isConnected || entries.some(entry=>entry.isIntersecting)) {
        observer.disconnect()
        if (art.isConnected) preloadRestFrames()
      }
    },{rootMargin:'150px'})
    observer.observe(art)
  }
  let frame = 0
  let pending = -1
  let frac = 0
  let dragging = false
  let lastX = 0
  let boostUntil = 0
  let lastTick = 0
  let fadeTimer = 0
  const show = (f) => {
    const idx = ((Math.round(f) % TOOTH_FRAMES) + TOOTH_FRAMES) % TOOTH_FRAMES
    if (idx === frame || idx === pending) return
    const image = ensureFrame(idx)
    if (!dragging && (!image.complete || !image.naturalWidth)) return
    if (dragging || !top) {
      // أثناء السحب: تبديل فوري بلا تلاشٍ حتى يبقى السحب مستجيباً.
      clearTimeout(fadeTimer)
      pending = -1
      if (top) top.style.opacity = '0'
      frame = idx
      img.src = ensureFrame(idx).src
      return
    }
    // تلاشٍ قصير بين الإطارات أثناء الدوران التلقائي.
    pending = idx
    top.src = ensureFrame(idx).src
    top.style.opacity = '1'
    clearTimeout(fadeTimer)
    fadeTimer = setTimeout(() => {
      frame = idx
      pending = -1
      img.src = frames[idx].src
      top.style.opacity = '0'
    }, 230)
  }
  img.addEventListener('pointerdown', (e) => {
    dragging = true
    preloadRestFrames()
    lastX = e.clientX
    art.classList.add('dragging')
    try {
      img.setPointerCapture(e.pointerId)
    } catch {}
  })
  img.addEventListener('pointermove', (e) => {
    if (!dragging) return
    const dx = e.clientX - lastX
    lastX = e.clientX
    frac += dx / 14
    show(frac)
    boostUntil = performance.now() + 1500
  })
  const endDrag = () => {
    dragging = false
    art.classList.remove('dragging')
    boostUntil = performance.now() + 1500
  }
  img.addEventListener('pointerup', endDrag)
  img.addEventListener('pointercancel', endDrag)
  img.addEventListener('pointerenter', () => {
    preloadRestFrames()
    boostUntil = performance.now() + 1500
  })
  const tick = (now) => {
    if (!document.body.contains(img)) return
    if (!reducedMotion.matches && !dragging && art.classList.contains('in-view')) {
      const speed = now < boostUntil ? 3 : 1
      const dt = Math.min(100, now - (lastTick || now))
      frac += (dt / 1000) * (TOOTH_FRAMES / 12) * speed
      show(frac)
    }
    lastTick = now
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
window.addEventListener('scroll', observeTooth, {passive:true})
window.addEventListener('resize', observeTooth)
reducedMotion.addEventListener('change', observeTooth)
function toast(msg) {
  const t = $('#toast')
  t.textContent = msg
  t.className = 'show'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (t.className = ''), 4200)
}
function closeModal() {
  dialog.close()
  dialog.innerHTML = ''
  window.__lenis?.start()
}
function modal(title, body) {
  closeModal()
  dialog.innerHTML =
    '<div class="row"><h2>' + esc(title) + '</h2>' + btn('close', '', 'x', 'round') + '</div>' + body
  dialog.querySelector('button').ariaLabel = 'إغلاق'
  renderIcons()
  dialog.showModal()
  window.__lenis?.stop()
}
dialog.addEventListener('cancel', closeModal)
dialog.onclick = (e) => {
  if (e.target === dialog && e.target.getBoundingClientRect().top > e.clientY) closeModal()
}

const clinicNumber = '9647832832348'
async function api(url, data) {
  const [route, query] = url.split('?')
  const target = window.BASMA_APPS_SCRIPT_URL
  const ctrl = new AbortController()
  const timer = setTimeout(()=>ctrl.abort(), data ? 35000 : 14000)
  try {
    const response = await fetch(data ? target : target+'?route='+route+(query?'&'+query:''), {
      credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store', signal:ctrl.signal,
      ...(data ? {method:'POST',body:JSON.stringify({...data,route})} : {})
    })
    if (!response.ok) throw Error('تعذّر الاتصال بالمركز')
    const result = await response.json()
    if (result.error) throw Error(result.error)
    if (route==='slots' && !Array.isArray(result)) throw Error('تعذّر تحميل الأوقات')
    if (route==='book' && result.booking?.slot!==data.slot) throw Error('تعذّر التحقق من الحجز')
    return result
  } catch(e) {
    if (data && (ctrl.signal.aborted || e instanceof TypeError || e instanceof SyntaxError))
      throw Error('تعذّر التحقق من الحجز. تواصل مع المركز قبل إعادة الطلب.')
    throw e
  } finally { clearTimeout(timer) }
}
const normPhone = (v) =>
  String(v ?? '')
    .replace(/[٠-٩]/g, (s) => s.charCodeAt(0) - 1632)
    .replace(/[۰-۹]/g, (s) => s.charCodeAt(0) - 1776)
    .replace(/\D/g, '')
    .slice(0, 11)
const validPhone = (v) => /^07\d{9}$/.test(normPhone(v))
// أي رقم محفوظ (محلي 07… أو دولي 964…) يُحوَّل إلى الصيغة المحلية للتحقق منه.
const toLocalPhone = (v) => {
  const s = String(v ?? '').replace(/\D/g, '')
  return s.startsWith('964') ? '0' + s.slice(3) : s
}
const intlPhone = (v) => '964' + normPhone(v).slice(1)
const displayPhone = (p) => (p && String(p).startsWith('964') ? '0' + String(p).slice(3) : String(p || ''))
const waLink = (phone, text) =>
  'https://wa.me/' + phone + (text ? '?text=' + encodeURIComponent(text) : '')
const telLink = (phone) => 'tel:+' + phone
const gcalLink = (b, minutes = 30) => {
  const start = new Date(b.slot + ':00+03:00')
  const end = new Date(start.getTime() + minutes * 60000)
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  const details =
    'الاسم: ' + b.name + '\nالهاتف: ' + displayPhone(b.phone) + '\nنوع الزيارة: ' + b.service +
    (b.note ? '\nملاحظة: ' + b.note : '')
  return (
    'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
    encodeURIComponent('موعد أسنان - ' + b.name) +
    '&dates=' + fmt(start) + '/' + fmt(end) +
    '&details=' + encodeURIComponent(details) +
    '&ctz=Asia/Baghdad'
  )
}
// الدائرتان الحمراء والزرقاء كـ Unicode escapes (ASCII فقط في الملف) حتى لا تتحول
// إلى حرف بديل في أي خطوة حفظ/نشر — الناتج النهائي هو نفس الإيموجي تماماً.
const bookingMessage = (clinic, b, dateStr, timeStr) =>
  'السلام عليكم اريد احجز موعد\n' +
  b.slot.slice(0, 10).split('-').join('/') + ' - ' + timeStr + '\n' +
  (b.note ? '\u{1F534}' + ' ملاحظته: ' + b.note + '\n' : '') +
  '\u{1F535}' + ' رقم هاتفه: ' + displayPhone(b.phone) + '\n' +
  'اريد تاكيد الحجز للاستمرار'
const localNow = () => new Date(Date.now() + 10800000).toISOString().slice(0, 16)
const localToday = () => localNow().slice(0, 10)
const defaultServices = () => [
  'طب الأسنان العام',
  'التنظيف والتلميع',
  'حشوات الأسنان',
  'تبييض الأسنان',
  'معالجة قناة الجذر',
  'تقويم الأسنان',
  'زراعة الأسنان',
  'استخراج سن',
  'تيجان والجسور',
  'أطقم الأسنان',
  'طب أسنان الأطفال',
  'علاج اللثة',
  'أخرى',
]
// قصاصات احتفال عند تأكيد الحجز — شرائط ملوّنة من لوحة الموقع الأصلية،
// تنطلق من اليمين واليسار وتطير في الهواء (بلا أي مكتبة مدفوعة).
const CONFETTI_COLORS = ['#215bea', '#448aff', '#1748d6', '#22b573', '#ce8509', '#684dda', '#088969']
function fireConfetti() {
  if (reducedMotion.matches) {
    fireConfettiFallback()
    return
  }
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.append(canvas)
  const ctx = canvas.getContext('2d')
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = innerWidth * dpr
  canvas.height = innerHeight * dpr
  const pieces = []
  for (let i = 0; i < 160; i++) {
    const left = i % 2 === 0
    pieces.push({
      x: left ? -10 : innerWidth + 10,
      y: innerHeight * (0.15 + Math.random() * 0.55),
      vx: (left ? 1 : -1) * (3 + Math.random() * 6),
      vy: -(4 + Math.random() * 7),
      w: 5 + Math.random() * 7,
      h: 8 + Math.random() * 10,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.3,
      flutter: Math.random() * Math.PI * 2,
    })
  }
  const start = performance.now()
  const tick = (t) => {
    const el = (t - start) / 1000
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.save()
    ctx.scale(dpr, dpr)
    for (const p of pieces) {
      p.vy += 0.16
      p.vx *= 0.995
      p.x += p.vx + Math.sin(el * 6 + p.flutter) * 0.8
      p.y += p.vy
      p.rot += p.vr
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.globalAlpha = Math.max(0, 1 - el / 2.6)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * (0.4 + 0.6 * Math.abs(Math.sin(el * 8 + p.flutter))))
      ctx.restore()
    }
    ctx.restore()
    if (el < 2.8) requestAnimationFrame(tick)
    else canvas.remove()
  }
  requestAnimationFrame(tick)
}
// احتفال بديل بلا حركة: شرائط DOM ملوّنة تسقط بلطف عند تفعيل «تقليل الحركة»،
// حتى لا يمرّ تأكيد الحجز دون أي احتفال أبداً.
function fireConfettiFallback() {
  const wrap = document.createElement('div')
  wrap.className = 'confetti-fallback'
  wrap.setAttribute('aria-hidden', 'true')
  let ribbons = ''
  for (let i = 0; i < 28; i++) {
    const left = i % 2 === 0
    ribbons +=
      '<span style="left:' +
      (left ? (Math.random() * 16).toFixed(1) : (84 + Math.random() * 16).toFixed(1)) +
      '%;--d:' +
      (Math.random() * 0.8).toFixed(2) +
      's;--r:' +
      Math.floor(Math.random() * 360) +
      'deg;background:' +
      CONFETTI_COLORS[i % CONFETTI_COLORS.length] +
      '"></span>'
  }
  wrap.innerHTML = ribbons
  document.body.append(wrap)
  setTimeout(() => wrap.remove(), 3200)
}
function failUI(err) {
  let el = dialog.open ? dialog.querySelector('.error') : $('main .error')
  if (el) el.textContent = err.message
  else if (dialog.open) {
    let p = document.createElement('p')
    p.className = 'error'
    p.textContent = err.message
    dialog.append(p)
  } else toast(err.message)
}
const dayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const fmtHour = (t) => {
  const [h, m] = String(t).split(':').map(Number)
  return num(h % 12 || 12) + ':' + String(m).padStart(2, '0') + ' ' + (h < 12 ? 'صباحاً' : 'مساءً')
}
const addDays = (d, n) => new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10)
// أول يوم مفتوح من الغد (يتخطى يوم الإغلاق) — يُستخدم لحساب اليوم
// الافتراضي للأوقات قبل وصول الإعدادات من الخادم وبعده.
const firstOpenFrom = (s, today) => {
  for (let i = 1; i <= 60; i++) {
    const x = addDays(today, i)
    if (new Date(x + 'T00:00:00Z').getUTCDay() !== Number(s.off)) return x
  }
  return addDays(today, 1)
}
const shiftMonth = (ym, dir) => {
  let [y, m] = ym.split('-').map(Number)
  m += dir
  if (m < 1) { m = 12; y-- }
  if (m > 12) { m = 1; y++ }
  return y + '-' + String(m).padStart(2, '0')
}
const fmtDay = (d) =>
  new Intl.DateTimeFormat('ar-IQ', {
    timeZone: 'Asia/Baghdad',
    numberingSystem: 'latn',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(d + 'T00:00:00Z'))
// منتقي تاريخ مخصص: يوم الإغلاق (settings.off) يظهر معطّلاً ولا يمكن اختياره.
let pickerDate = '', pickerMonth = ''
function renderDatePicker() {
  const box = $('#date-picker')
  if (!box) return
  const off = Number(state.settings.off)
  const today = state.local.slice(0, 10)
  const last = addDays(today, 60)
  const todayMonth = today.slice(0, 7), lastMonth = last.slice(0, 7)
  const [y, m] = pickerMonth.split('-').map(Number)
  const first = new Date(Date.UTC(y, m - 1, 1))
  const monthName = new Intl.DateTimeFormat('ar-IQ', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first)
  const startCol = (first.getUTCDay() + 1) % 7
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
  let cells = ''
  for (let i = 0; i < startCol; i++) cells += '<span class="dp-day empty-day"></span>'
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = pickerMonth + '-' + String(day).padStart(2, '0')
    const closed = new Date(iso + 'T00:00:00Z').getUTCDay() === off
    const out = iso < today || iso > last
    const cls = 'dp-day' + (iso === today ? ' today' : '') + (iso === pickerDate ? ' selected' : '') + (closed ? ' closed' : '')
    cells +=
      closed || out
        ? '<button type="button" class="' + cls + '" disabled aria-label="' + iso + (closed ? ' (مغلق)' : '') + '">' + day + (closed ? '<small>مغلق</small>' : '') + '</button>'
        : '<button type="button" class="' + cls + '" data-date="' + iso + '" aria-label="' + iso + '">' + day + '</button>'
  }
  box.innerHTML =
    '<div class="dp-head"><button type="button" class="dp-nav" data-nav="-1"' + (pickerMonth > todayMonth ? '' : ' disabled') + ' aria-label="الشهر السابق">' + icon('chevron-right', 18) + '</button>' +
    '<b>' + monthName + '</b>' +
    '<button type="button" class="dp-nav" data-nav="1"' + (pickerMonth < lastMonth ? '' : ' disabled') + ' aria-label="الشهر التالي">' + icon('chevron-left', 18) + '</button></div>' +
    '<div class="dp-week">' + ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'].map((w) => '<span>' + w + '</span>').join('') + '</div>' +
    '<div class="dp-grid">' + cells + '</div>' +
    '<div class="dp-chosen">اليوم المختار: <b>' + fmtDay(pickerDate) + '</b></div>'
  renderIcons()
}
function header() {
  $('header').innerHTML =
    '<div class="wrap">' +
    brand() +
    '<div class="tools">' +
    '<button type="button" class="round theme-toggle" data-action="theme" aria-label="تبديل الوضع الليلي">' + icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 20) + '</button>' +
    (adminPage
      ? '<a class="quiet" href="./">' + icon('arrow-right') + 'الموقع</a>' +
        (state.admin ? btn('exit', '', 'log-out', 'round') : '')
      : btn('book-now', 'احجز الآن', 'calendar-days', 'book-now')) +
    '</div></div>'
}
function bookingWaText(b) {
  return bookingMessage(state.clinic, b, dt(b.slot), dt(b.slot, true))
}
function home(skeleton) {
  header()
  const s = state.settings
  const services = s.services?.length ? s.services : defaultServices()
  const d = state.local.slice(0, 10)
  // أول يوم مفتوح من الغد (يتخطى يوم الإغلاق) — من الخادم إن وصل، وإلا يُحسب محلياً.
  const firstOpen = pendingFirstOpen || firstOpenFrom(s, d)
  pickerDate = firstOpen
  // إن كان الزائر اختار يوماً أثناء التحميل، حافظ عليه إن ما زال صالحاً.
  if (
    pendingForm &&
    pendingForm.date &&
    /^\d{4}-\d\d-\d\d$/.test(pendingForm.date) &&
    pendingForm.date >= d &&
    pendingForm.date <= addDays(d, 60) &&
    new Date(pendingForm.date + 'T00:00:00Z').getUTCDay() !== Number(s.off)
  )
    pickerDate = pendingForm.date
  pickerMonth = pickerDate.slice(0, 7)
  // تعبئة مسبقة من بيانات سبق تذكّرها (بعد موافقة الكوكيز فقط)؛
  // الهاتف يبدأ بـ «07» افتراضياً إن لم تكن هناك بيانات محفوظة.
  // مدخلات الزائر أثناء التحميل أولى من المذكّرة.
  const remembered = pendingForm || {}
  const rememberedService = services.includes(remembered.service) ? remembered.service : ''
  const rememberedPhone = remembered.phone && remembered.phone.length === 11 ? remembered.phone : '07'
  main.innerHTML =
    '<div class="intro"><h1>احجز موعدك في قسم الأسنان</h1><p>املأ النموذج وسيتم تحويلك إلى واتساب لتأكيد الحجز مع المركز.</p></div>' +
    '<div class="register"><form class="panel pad stack" id="book"><div class="book-title"><span class="dental-ic" aria-hidden="true">' +
      tooth +
      '</span><h2>حجز موعد</h2><span class="dental-ic flip" aria-hidden="true">' +
      mirror +
      '</span></div>' +
    field(
      'الاسم الكامل',
      'name="name" autocomplete="name" required maxlength="55" minlength="2"' + (remembered.name ? ' value="' + esc(remembered.name) + '"' : ''),
      'user',
    ) +
    field(
      'رقم الموبايل',
      'name="phone" autocomplete="tel" required type="tel" inputmode="numeric" dir="ltr" maxlength="11" minlength="11" pattern="07[0-9]{9}" title="11 رقم تبدأ بـ 07" value="' + esc(rememberedPhone) + '"',
      'phone',
    ) +
    '<label><span class="flabel">' + icon('stethoscope', 17) + 'الخدمة المطلوبة</span><select name="service">' +
    services.map((x) => '<option' + (x === rememberedService ? ' selected' : '') + '>' + esc(x) + '</option>').join('') +
    '</select></label>' +
    '<div class="date-field"><span class="flabel">' + icon('calendar-days', 17) + 'اليوم</span>' +
    '<input type="hidden" name="date" value="' + pickerDate + '">' +
    '<div class="date-picker" id="date-picker"></div></div>' +
    '<label><span class="flabel">' + icon('clock', 17) + 'الأوقات المتاحة بتوقيت بغداد</span></label><div id="slots"></div>' +
    '<label><span class="flabel">' + icon('message-square', 17) + 'ملاحظة (اختياري)</span><textarea name="note" maxlength="200" placeholder="اكتب أي تفاصيل تريد إخبار المركز بها">' + esc(remembered.note) + '</textarea></label>' +
    '<p class="consent">بالضغط على «إرسال طلب الحجز» فأنت توافق على إرسال اسمك ورقم موبايلك والخدمة والتاريخ والوقت والملاحظة الاختيارية إلى خدمة المواعيد عبر Google Apps Script والمركز لغرض الحجز والتواصل معك. بعد قبول الحجز يفتح واتساب برسالة جاهزة؛ أنت تختار إرسالها. <a href="../../privacy.html" target="_blank" rel="noopener noreferrer">اقرأ سياسة الخصوصية والجهات ومدة الاحتفاظ</a>.</p>' +
    submit('إرسال طلب الحجز', 'green', 'send') +
    '</form><div><section class="panel tooth-hero"><div class="molar molar-art" aria-hidden="true"><img class="tooth-3d" src="tooth-3d/frame-00.png" draggable="false" alt=""><img class="tooth-3d tooth-3d-next" src="tooth-3d/frame-00.png" draggable="false" alt="" aria-hidden="true"><img class="star-pulse star-one" src="tooth-layer-1.webp" alt=""><img class="star-pulse star-two" src="tooth-layer-2.webp" alt=""></div><h2>' +
    'مركز صحي' +
    '</h2><p>ابتسامتك تبدأ من هنا — احجز موعدك بضغطة واحدة.</p></section>' +
    '<section class="panel info">' +
    badge('clock') +
    '<div class="grow"><h3>أوقات الدوام</h3><p>يومياً من ' +
    fmtHour(s.open) + ' حتى ' + fmtHour(s.close) + ' · مغلق يوم ' + dayNames[Number(s.off)] +
    '</p></div></section>' +
    '<section class="panel info">' +
    badge('calendar-check') +
    '<div class="grow"><h3>تأكيد الحجز</h3><p>بعد إرسال الطلب سيتم تحويلك إلى واتساب لإرسال تفاصيل الحجز إلى المركز وتأكيده.</p></div></section>' +
    '</div></div>'
  const ph = main.querySelector('[name=phone]')
  if (ph)
    ph.addEventListener('input', () => {
      ph.value = normPhone(ph.value)
    })
  renderDatePicker()
  const picker = main.querySelector('#date-picker')
  picker.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]')
    if (nav) {
      pickerMonth = shiftMonth(pickerMonth, Number(nav.dataset.nav))
      renderDatePicker()
      if (window.gsap && !reducedMotion.matches)
        gsap.fromTo('.dp-grid', { opacity: 0 }, { opacity: 1, duration: 0.2, clearProps: 'opacity' })
      return
    }
    const day = e.target.closest('[data-date]')
    if (day) {
      pickerDate = day.dataset.date
      const hi = main.querySelector('[name=date]')
      if (hi) hi.value = pickerDate
      renderDatePicker()
      available().catch(failUI)
    }
  })
  if (skeleton) {
    // عرض أولي فوري: هيكل تحميل للأوقات بدل انتظار الخادم.
    renderSlotsSkeleton($('#slots'))
  } else if (slotsLoadError) {
    renderSlotsError($('#slots'))
  } else if (pendingSlots && pickerDate === pendingFirstOpen) {
    // الأوقات وصلت مع «init» — اعرضها مباشرة بلا استدعاء ثانٍ.
    // (فقط إن كانت لنفس اليوم المختار؛ وإلا اطلب أوقات اليوم الصحيح.)
    cacheSlots(pickerDate, pendingSlots)
    renderSlots($('#slots'), pickerDate, pendingSlots)
    pendingSlots = null
    pendingFirstOpen = null
  } else available().catch(() => renderSlotsError($('#slots')))
  pendingForm = null
  renderIcons()
  observeTooth()
  initTooth3d()
  renderClinicFooter()
}
// تخزين مؤقت قصير في sessionStorage: الإعدادات دقيقتان، والأوقات 60 ثانية
// لكل يوم — حتى لا يعيد الموقع طلب الخادم البطيء عند كل تنقّل بين الأيام
// أو كل إعادة تحميل. الحجز نفسه يتحقق منه الخادم دائماً، فقائمة قديمة
// لا يمكن أن تحجز وقتاً صار محجوزاً.
const CACHE_TTL_STATE = 120 * 1000
const CACHE_TTL_SLOTS = 60 * 1000
const STATE_CACHE_KEY = 'basma-state-v1'
const SLOTS_CACHE_KEY = 'basma-slots-v1'
const readCache = (key) => {
  try {
    const c = JSON.parse(sessionStorage.getItem(key))
    return c && typeof c === 'object' ? c : null
  } catch {
    return null
  }
}
const writeCache = (key, val) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(val))
  } catch {}
}
const loadCachedState = () => {
  const c = readCache(STATE_CACHE_KEY)
  return c && Date.now() - c.at < CACHE_TTL_STATE ? c.state : null
}
const cacheState = (s) => writeCache(STATE_CACHE_KEY, { at: Date.now(), state: s })
const loadCachedSlots = (date) => {
  const c = readCache(SLOTS_CACHE_KEY)
  const e = c && c[date]
  return e && Date.now() - e.at < CACHE_TTL_SLOTS ? e.list : null
}
const cacheSlots = (date, list) => {
  const c = readCache(SLOTS_CACHE_KEY) || {}
  c[date] = { at: Date.now(), list }
  // نظّف القديم وحدّد العدد حتى لا يكبر التخزين.
  const now = Date.now()
  for (const k of Object.keys(c)) if (now - c[k].at > CACHE_TTL_SLOTS) delete c[k]
  const keys = Object.keys(c)
  if (keys.length > 10) delete c[keys[0]]
  writeCache(SLOTS_CACHE_KEY, c)
}
const clearCachedSlots = (date) => {
  const c = readCache(SLOTS_CACHE_KEY)
  if (c && c[date]) {
    delete c[date]
    writeCache(SLOTS_CACHE_KEY, c)
  }
}
function renderSlotsSkeleton(box) {
  $('#book button[type=submit]').disabled = true
  box.innerHTML =
    '<span class="slots-loading" role="status">جارٍ تحميل الأوقات...</span>' +
    Array.from({ length: 6 }, () => '<span class="slot-skel" aria-hidden="true"></span>').join('')
}
function renderSlots(box, d, list) {
  if (!box.isConnected || $('#book [name=date]')?.value !== d) return
  list=list.filter(t=>typeof t==='string' && t.startsWith(d+'T') && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(t))
  slotsLoadError=false
  box.innerHTML = list.length
    ? list
        .map(
          (s) =>
            '<label><input required type="radio" name="slot" value="' +
            s +
            '"><span>' +
            dt(s, true) +
            '</span></label>',
        )
        .join('')
    : 'لا توجد أوقات متاحة، اختر يوماً آخر.'
  $('#book button[type=submit]').disabled = !list.length
  if (list.length && window.gsap && !reducedMotion.matches)
    gsap.from('#slots label', {
      opacity: 0,
      y: 6,
      duration: 0.25,
      stagger: 0.02,
      clearProps: 'opacity,transform',
    })
}
function renderSlotsError(box) {
  if (!box || !box.isConnected) return
  $('#book button[type=submit]').disabled = true
  slotsLoadError = true
  box.innerHTML =
    '<p class="slots-error" role="alert">تعذّر تحميل الأوقات — تحقق من الاتصال ثم أعد المحاولة.</p>' +
    '<button type="button" class="secondary" data-action="retry-slots">إعادة تحميل الأوقات</button>'
}
let requestId=0
async function available() {
  const id=++requestId
  const d = $('#book [name=date]')?.value,
    box = $('#slots')
  if (!d || !box) return
  slotsLoadError = false
  renderSlotsSkeleton(box)
  const cached = loadCachedSlots(d)
  if (cached) return renderSlots(box, d, cached)
  try {
    const list = await api('slots?date=' + d)
    if (id!==requestId || !box.isConnected) return
    cacheSlots(d, list)
    renderSlots(box, d, list)
  } catch {
    if (id===requestId && pickerDate===d) renderSlotsError(box)
  }
}
function showConfirmation(b) {
  header()
  const wa = clinicNumber
  main.innerHTML =
    '<div class="intro"><h1>تم استلام حجزك</h1><p>حجزك بانتظار التأكيد من المركز.</p></div>' +
    '<section class="panel pad stack confirm"><div class="listrow">' +
    badge('calendar-check') +
    '<div class="grow"><b>' + esc(b.name) + '</b><small>' + esc(b.service) + '</small></div>' +
    '<span class="status status-pending">بانتظار التأكيد</span></div>' +
    '<div class="kv"><span>الهاتف</span><bdi dir="ltr">' + displayPhone(b.phone) + '</bdi></div>' +
    '<div class="kv"><span>اليوم</span><b>' + dt(b.slot) + '</b></div>' +
    '<div class="kv"><span>الوقت</span><b>' + dt(b.slot, true) + ' بتوقيت بغداد</b></div>' +
    (b.note ? '<div class="kv"><span>ملاحظة</span><b>' + esc(b.note) + '</b></div>' : '') +
    (wa
      ? '<a class="primary full" target="_blank" rel="noopener noreferrer" href="' +
        waLink(wa, bookingWaText(b)) +
        '">' + icon('message-circle', 18) + 'إرسال الحجز واتساب للمركز</a>' +
        '<p class="center"><small>أرسل الحجز واتساب ليصل للمركز فوراً.</small></p>'
      : '<p class="center">سيتصل بك المركز على رقمك لتأكيد الحجز.</p>') +
    '<a class="secondary full" target="_blank" rel="noopener noreferrer" href="' +
    gcalLink(b, state.settings.slot) +
    '">' + icon('calendar-plus', 18) + 'أضف إلى تقويم كوكل</a>' +
    btn('again', 'حجز موعد آخر', 'plus', 'secondary full') +
    '</section>'
  renderIcons()
  scrollTo(0, 0)
}
// إعدادات افتراضية للعرض الفوري قبل وصول الإعدادات الحقيقية من الخادم
// (نفس افتراضيات الخادم، فلا يظهر فرق عادةً عند التحديث).
const provisionalState = () => ({
  clinic: 'مركز صحي',
  local: localNow(),
  admin: false,
  needsSetup: true,
  settings: { whatsapp: '9647832832348', open: '13:00', close: '20:00', off: '4', slot: 30, services: defaultServices() },
  staticDemo: true,
})
// جلب أولي واحد: مسار «init» يرجع الإعدادات + أول يوم مفتوح + أوقاته
// في استدعاء واحد، بدل استدعاءين متسلسلين (كل استدعاء ~4.5 ثوانٍ بارداً).
async function fetchInit() {
  const request = window.clinicInit
  window.clinicInit = null
  const init = await (request || api('init'))
  if (!init || !init.settings || !Array.isArray(init.slots) || !init.firstOpen)
    throw Error('تعذّر الاتصال بالخادم')
  return init
}
// لقطة مما كتبه الزائر في الاستمارة قبل إعادة رسمها، حتى لا يضيع
// عند وصول الإعدادات الحقيقية.
function snapshotForm() {
  const f = $('#book')
  if (!f) return null
  const v = (n) => f.querySelector('[name=' + n + ']')?.value || ''
  return { name: v('name'), phone: v('phone'), service: v('service'), note: v('note'), date: v('date') }
}
async function refresh() {
  // 1) عرض فوري: إعدادات مخزّنة حديثاً أو الافتراضيات، مع هيكل تحميل
  // للأوقات — الصفحة لا تبقى فارغة أثناء انتظار الخادم البطيء.
  if (!state) state = loadCachedState() || provisionalState()
  if (adminPage) {
    main.innerHTML = '<div class="panel pad center"><p>جارٍ تحميل لوحة الإدارة...</p></div>'
  } else {
    pendingForm = snapshotForm()
    home(true)
  }
  // 2) جلب البيانات: «init» في استدعاء واحد؛ ولوحة الإدارة تجلب
  // حجوزاتها بالتوازي معه بدل انتظار الإعدادات أولاً.
  const adminCall = adminPage
    ? api('admin')
        .then((v) => {
          window.__prefetchedAdmin = v
        })
        .catch(() => {})
    : Promise.resolve()
  let initData = null
  try {
    initData = await fetchInit()
  } catch {
    // خادم قديم بلا مسار init: الإعدادات والأوقات بالتوازي بدل التسلسل.
    try {
      const today = state.local.slice(0, 10)
      const guess = firstOpenFrom(state.settings, today)
      const [st, sl] = await Promise.all([api('state'), api('slots?date=' + guess)])
      if (!st.settings || !st.local) throw Error('تعذّر تحميل إعدادات المركز')
      initData = { ...st, slots: sl, firstOpen: guess }
    } catch (e) {
      // الخادم مضبوط لكن تعذّر الوصول إليه: لا تترك الصفحة على هيكل
      // التحميل للأبد — اعرض زر إعادة المحاولة بدلاً من ذلك.
      if (window.BASMA_APPS_SCRIPT_URL || window.BASMA_API_URL) slotsLoadError = true
    }
  }
  await adminCall
  if ($('#book')?.dataset.submitting) return
  pendingForm = snapshotForm()
  if (initData) {
    const current = state.settings
    const next = initData.settings
    const sameCalendar = state.local.slice(0,10) === initData.local.slice(0,10) &&
      ['off','open','close','slot'].every(key=>String(current[key])===String(next[key])) &&
      JSON.stringify(current.services)===JSON.stringify(next.services)
    slotsLoadError=false
    state = initData
    cacheState(initData)
    // Keep focus, animations and the existing form when only availability changed.
    if (sameCalendar && pickerDate===initData.firstOpen && $('#slots')) {
      pendingForm=null
      cacheSlots(pickerDate,initData.slots)
      renderSlots($('#slots'),pickerDate,initData.slots)
      return
    }
    pendingSlots = initData.slots
    pendingFirstOpen = initData.firstOpen
  }
  document.title = 'مركز صحي' + ' | ' + (adminPage ? 'لوحة الإدارة' : 'حجز موعد')
  if (adminPage) return
  home()
}
async function start() {

  if (adminPage && window.GOOGLE_CLIENT_ID) loadGsiScript()
  try {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (!storedTheme()) {
        applyTheme('')
        header()
        renderIcons()
      }
    })
  } catch {}
  await refresh()
  renderClinicFooter()
  // بعد أول عرض، ارجع لأعلى الصفحة: المحتوى يُبنى بجافاسكربت بعد التحميل،
  // والمتصفح قد يبقي موضع التمرير عند التذييل (سياسة الخصوصية) بدل النموذج.
  if (!location.hash) scrollTo(0, 0)
}
async function handle(a, id) {
  if (a === 'privacy')
    return modal(
      'سياسة الخصوصية',
      '<p>نموذج الحجز يرسل اسمك ورقم هاتفك والخدمة والتاريخ والوقت والملاحظة الاختيارية إلى خدمة المواعيد عبر Google Apps Script والمركز. إذا قُبل الحجز، يفتح واتساب برسالة جاهزة ولا تُرسل إلا إذا ضغطت زر الإرسال فيه.</p><p>مدة الاحتفاظ لدى مشغل الخدمة والمركز غير مؤكدة لدينا. لطلب الوصول إلى بياناتك أو تصحيحها أو حذفها، تواصل مع المركز أو راجع <a href="../../privacy.html" target="_blank" rel="noopener noreferrer">سياسة الخصوصية الكاملة</a>. تجنّب كتابة تفاصيل صحية غير ضرورية في الملاحظة.</p><p>يستخدم الموقع ملفات تعريف الارتباط (الكوكيز) المحفوظة في متصفحك فقط لتسريع التصفح وتذكّر اختياراتك؛ ويمكنك مسحها من إعدادات المتصفح في أي وقت.</p><p>سياسة Google: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">policies.google.com/privacy</a>. سياسة WhatsApp: <a href="https://www.whatsapp.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">whatsapp.com/legal/privacy-policy</a>.</p><p><small>© 2026 مركز صحي — جميع الحقوق محفوظة.</small></p>',
    )
  if (a === 'theme') {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
    header()
    renderIcons()
    return
  }
  if (a === 'close') return closeModal()
  if (a === 'exit') {
    await api('logout', {})
    location.href = adminPage ? './clinic-owner' : './'
    return
  }
  if (adminPage) return adminClick(a, id)
  if (a === 'book-now') {
    const book = $('#book')
    if (window.__lenis && book) window.__lenis.scrollTo(book, { offset: -70 })
    else book?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' })
    $('#book [name=name]')?.focus({ preventScroll: true })
    return
  }
  if (a === 'pick-service') {
    const sel = main.querySelector('[name=service]')
    if (sel && [...sel.options].some((o) => o.value === id)) sel.value = id
    const book = $('#book')
    if (window.__lenis && book) window.__lenis.scrollTo(book, { offset: -70 })
    else book?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' })
    $('#book [name=name]')?.focus({ preventScroll: true })
    return
  }
  if (a === 'again') return home()
  if (a === 'retry-slots') {
    slotsLoadError = false
    return state.staticDemo ? refresh() : available()
  }
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-action]')
  if (!b || b.disabled) return
  b.disabled = true
  try {
    await handle(b.dataset.action, b.dataset.id)
  } catch (err) {
    failUI(err)
  } finally {
    b.disabled = false
  }
})
document.addEventListener('submit', async (e) => {
  e.preventDefault()
  const f = e.target
  if (f.id !== 'book' || !f.querySelector('input[name=slot]:checked')) return
  // منع الإرسال المزدوج أثناء انتظار الخادم البطيء.
  if (f.dataset.submitting) return
  f.dataset.submitting = '1'
  const b = f.querySelector('[type=submit]'),
    data = Object.fromEntries(new FormData(f))
  b.disabled = true
  // رد فعل فوري قبل انتظار الخادم: نص واضح على الزر + تنبيه.
  const labelNode = [...b.childNodes].find((n) => n.nodeType === 3)
  const prevLabel = labelNode ? labelNode.textContent : ''
  if (f.id === 'book') {
    if (labelNode) labelNode.textContent = 'جاري إرسال حجزك...'
    toast('جاري إرسال حجزك...')
  }
  try {
    if (f.id === 'book') {
      const { booking } = await api('book', data)
      // الحجز تم: الوقت المحجوز لم يعد متاحاً — امسح قائمة الأوقات
      // المخزّنة لهذا اليوم حتى لا تُعرض قديمة.
      clearCachedSlots(booking.slot.slice(0, 10))

      fireConfetti()
      if (clinicNumber) {
        toast('تم استلام حجزك — جارٍ تحويلك إلى واتساب')
        // أبقِ الاستمارة معطّلة حتى التحويل حتى لا يُرسل الحجز مرتين أثناء الاحتفال.
        f.querySelectorAll('button, input, select, textarea').forEach((el) => {
          el.disabled = true
        })
        setTimeout(() => window.top.location.assign(waLink(clinicNumber, bookingWaText(booking))), 2800)
        return
      }
      showConfirmation(booking)
      toast('تم استلام حجزك')
    } else await adminSubmit(f.getAttribute('id'), data)
  } catch (err) {
    failUI(err)
    if (err.message.includes('غير متاح')) {
      clearCachedSlots(pickerDate)
      await available()
    }
  } finally {
    if (labelNode) labelNode.textContent = prevLabel
    if (!f.querySelector('input[name=name]:disabled')) { b.disabled = !f.querySelector('input[name=slot]'); delete f.dataset.submitting }
  }
})
window.addEventListener('DOMContentLoaded', () => start().catch(failUI))

// خدمات المركز — نفس خدمات موقع كراون دنتال (الصور والعناوين)، بدون روابط التفاصيل.
// الضغط على بطاقة يختار الخدمة في استمارة الحجز وينتقل إليها.
const SERVICES = [
  { img: 'general', title: 'طب الأسنان العام', desc: 'الفحوصات الدورية والرعاية اليومية للحفاظ على صحة فمك بالكامل.', pick: 'طب الأسنان العام' },
  { img: 'cleaning', title: 'التنظيف والتلميع', desc: 'تنظيف عميق وتلميع يزيل الجير ويمنحك شعوراً بالانتعاش التام.', pick: 'التنظيف والتلميع' },
  { img: 'fillings', title: 'حشوات الأسنان', desc: 'حشوات ذات مظهر طبيعي تعمل على إصلاح التسوس وتندمج تماماً مع الأسنان.', pick: 'حشوات الأسنان' },
  { img: 'root-canal', title: 'معالجة قناة الجذر', desc: 'علاج قناة الجذر اللطيف والحديث الذي ينقذ السن المصاب ويوقف الألم.', pick: 'معالجة قناة الجذر' },
  { img: 'extraction', title: 'استخراج سن', desc: 'خلع سريع ودقيق للأسنان مع الحفاظ على راحتك طوال العملية.', pick: 'استخراج سن' },
  { img: 'implant', title: 'زراعة الأسنان', desc: 'بدائل دائمة ذات مظهر طبيعي للأسنان المفقودة.', pick: 'زراعة الأسنان', circle: 'red' },
  { img: 'crowns', title: 'تيجان والجسور', desc: 'أغطية وجسور قوية تُستخدم لترميم الأسنان المكسورة أو المفقودة.', pick: 'تيجان والجسور' },
  { img: 'dentures', title: 'أطقم الأسنان', sub: 'كامل وجزئي', rot: 'left', desc: 'أطقم أسنان مريحة ومصممة خصيصاً لابتسامة واثقة.', pick: 'أطقم الأسنان' },
  { img: 'whitening', title: 'تبييض الأسنان', desc: 'تبييض احترافي لابتسامة أكثر إشراقاً وبياضاً.', pick: 'تبييض الأسنان' },
  { img: 'braces', title: 'تقويم الأسنان', rot: 'left', desc: 'علاج تقويم الأسنان الذي يعمل على تقويم الأسنان وتصحيح العضة.', pick: 'تقويم الأسنان' },
]
function servicesSection() {
  const cards = SERVICES.map(
    (s) =>
      '<button type="button" class="service-card" data-action="pick-service" data-id="' +
      esc(s.pick) +
      '">' +
      '<span class="service-title">' +
      esc(s.title) +
      (s.sub ? '<small>' + esc(s.sub) + '</small>' : '') +
      '</span>' +
      '<span class="service-circle' +
      (s.circle === 'red' ? ' red' : '') +
      '"><img src="services/' +
      s.img +
      '.png" alt="" loading="lazy"' + (s.rot === 'left' ? ' class="rot-left"' : '') + '></span>' +
      '<span class="service-desc">' +
      esc(s.desc) +
      '</span>' +
      '</button>',
  ).join('')
  return (
    '<section class="services" aria-label="خدمات المركز">' +
    '<h2>الخدمات</h2>' +
    '<p class="services-sub">اضغط على أي خدمة لاختيارها في استمارة الحجز</p>' +
    '<div class="services-grid">' +
    cards +
    '</div></section>'
  )
}
let bookingObserver
function renderClinicFooter() {
  if (adminPage) return
  const footer = $('#clinic-footer')
  footer.hidden = false
  const wa = clinicNumber
  // قسم الخدمات أسفل استمارة الحجز مباشرة، ثم قسم الخريطة بعده.
  const register = main.querySelector('.register')
  if (register && !main.querySelector('.services')) {
    register.insertAdjacentHTML('afterend', servicesSection())
  }
  if (register && !main.querySelector('.clinic-map')) {
    const anchor = main.querySelector('.services') || register
    anchor.insertAdjacentHTML(
      'afterend',
      '<section class="clinic-map panel" aria-label="البحث على الخريطة">' +
        '<h2>ابحث على الخريطة</h2>' +
        '<div class="map-buttons">' +
        '<a class="secondary map-btn-google" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent('مركز صحي') + '" target="_blank" rel="noopener noreferrer"><img src="maps-logo.png" width="28" height="28" alt=""><b>Google Maps</b></a>' +
        '<a class="secondary map-btn-waze" href="https://waze.com/ul?q=' + encodeURIComponent('مركز صحي') + '" target="_blank" rel="noopener noreferrer"><img src="waze-logo.png" width="28" height="28" alt=""><b>Waze</b></a>' +
        '</div></section>',
    )
  }
  footer.innerHTML =
    '<button type="button" class="privacy-link" data-action="privacy">سياسة الخصوصية</button>' +
    '<p class="copy-note">ممنوع نقل الموقع أو نسخه أو تقليده باستخدام الذكاء الاصطناعي أو بأي وسيلة أخرى.</p>' +
    (wa
      ? `<a class="floating-whatsapp" aria-label="راسل المركز على واتساب"
      href="${waLink(wa, 'السلام عليكم')}" target="_blank" rel="noopener noreferrer"><img src="whatsapp-logo.svg" width="24" height="24" alt=""></a>`
      : '')
  bookingObserver?.disconnect()
  const submitButton = $('#book button[type=submit]')
  const floating = footer.querySelector('.floating-whatsapp')
  if (submitButton && floating && 'IntersectionObserver' in window) {
    bookingObserver = new IntersectionObserver(([entry])=>{
      floating.style.display = entry.isIntersecting ? 'none' : ''
    }, {rootMargin:'12px'})
    bookingObserver.observe(submitButton)
  }
  renderIcons()
  observeTooth()
}

// Lenis: تمرير ناعم، متزامن مع GSAP ScrollTrigger (السكيلز: gsap-lenis-reactbits).
if (window.Lenis && !reducedMotion.matches) {
  const lenis = new Lenis({ autoRaf: true })
  if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update)
  window.__lenis = lenis
  window.addEventListener('load', () => window.ScrollTrigger?.refresh())
}

document.addEventListener('click',event=>{
  if(event.target.closest('a.brand') && window.parent!==window){
    event.preventDefault()
    window.parent.postMessage('clinic-menu',location.origin)
  }
})
