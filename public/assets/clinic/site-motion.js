// حركات الموقع (GSAP + ScrollTrigger + Lenis) — بلا تغيير أي لون.
// React Bits (CountUp) بصيغة Vanilla: عدّاد متحرك لأرقام إحصائيات اللوحة.
(() => {
  if (!window.gsap || !window.ScrollTrigger) return
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ ignoreMobileResize: true })
  const main = document.querySelector('main')
  const footer = document.querySelector('#clinic-footer')
  const isAdmin = location.pathname.replace(/\/$/, '').endsWith('/clinic-owner')
  const motion = gsap.matchMedia()
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const played = new Set()
    const counted = new WeakSet()
    let effects = gsap.context(() => {})
    let pending = 0
    const digits = (t) =>
      String(t ?? '')
        .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632)
        .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776)
    const toArabic = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])
    const parseNum = (t) => Number(digits(t).replace(/\D/g, '') || 0)

    // عدّاد متحرك (CountUp): من صفر إلى الرقم الظاهر، بالأرقام العربية.
    function countUp(el) {
      if (counted.has(el)) return
      counted.add(el)
      const target = parseNum(el.textContent)
      if (!target) return
      const obj = { v: 0 }
      el.textContent = toArabic(0)
      gsap.to(obj, {
        v: target,
        duration: 0.9,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = toArabic(Math.round(obj.v))
        },
      })
    }

    function reveal(key, section, targets, from, options) {
      const list = [...(targets || [])].filter(Boolean)
      if (!section || !list.length || played.has(key)) return
      ScrollTrigger.create({
        trigger: section,
        start: 'top 94%',
        once: true,
        onEnter() {
          played.add(key)
          effects.add(() =>
            gsap.fromTo(list, from, {
              opacity: 1,
              y: 0,
              scale: 1,
              ease: 'power2.out',
              clearProps: 'opacity,transform',
              ...options,
            }),
          )
        },
      })
    }

    function bind() {
      pending = 0
      effects.revert()
      effects = gsap.context(() => {})
      const card = main.querySelector('.card')
      const stamps = card?.querySelector('.stamps')
      const map = main.querySelector('.clinic-map') || footer?.querySelector('.clinic-map')
      const services = main.querySelector('.services')
      const chair = footer?.querySelector('.chair-wrap')
      effects.add(() => {
        if (isAdmin) {
          // لوحة الإدارة: عنوان، تبويبات، بطاقات الإحصائيات، اللوحات.
          reveal('admin-intro', main.querySelector('.row.intro'), [main.querySelector('.row.intro')], { y: 12, opacity: 0 }, { duration: 0.45 })
          reveal('admin-tabs', main.querySelector('.tabs'), [main.querySelector('.tabs')], { y: 8, opacity: 0 }, { duration: 0.4, delay: 0.05 })
          reveal(
            'admin-stats',
            main.querySelector('.stats'),
            [...(main.querySelectorAll('.stats > button') || [])],
            { y: 12, opacity: 0 },
            { duration: 0.45, stagger: 0.07, delay: 0.08 },
          )
          reveal(
            'admin-panels',
            main.querySelector('.panel.pad'),
            [...(main.querySelectorAll('.panel.pad') || [])],
            { y: 16, opacity: 0 },
            { duration: 0.5, delay: 0.12 },
          )
          main.querySelectorAll('.stats b').forEach(countUp)
        } else {
          // صفحة الحجز: عنوان، استمارة، بطاقة العيادة، معلومات الدوام والتأكيد.
          reveal('home-intro', main.querySelector('.intro'), [main.querySelector('.intro')], { y: 16, opacity: 0 }, { duration: 0.5 })
          reveal(
            'home-form',
            main.querySelector('.register > form.panel'),
            [main.querySelector('.register > form.panel')],
            { y: 20, opacity: 0 },
            { duration: 0.55, delay: 0.08 },
          )
          reveal(
            'home-hero',
            main.querySelector('.tooth-hero'),
            [main.querySelector('.tooth-hero')],
            { y: 20, opacity: 0, scale: 0.98 },
            { duration: 0.55, delay: 0.14 },
          )
          reveal(
            'home-info',
            main.querySelector('.register .info'),
            [...(main.querySelectorAll('.register .info') || [])],
            { y: 14, opacity: 0 },
            { duration: 0.45, stagger: 0.08, delay: 0.2 },
          )
        }
        reveal('card', card, card ? [card] : [], { y: 9, opacity: 0.86 }, { duration: 0.45 })
        reveal('stamps', stamps, stamps?.querySelectorAll('.stamp') || [], { scale: 0.94, opacity: 0.7 }, { duration: 0.28, stagger: 0.045 })
        reveal('map', map, map ? [map] : [], { y: 16, opacity: 0 }, { duration: 0.5 })
        reveal('directions', map, map?.querySelectorAll('.map-buttons a') || [], { y: 5, opacity: 0.75 }, { duration: 0.3, stagger: 0.08 })
        reveal('services', services, services ? [services] : [], { y: 16, opacity: 0 }, { duration: 0.5 })
        reveal('service-cards', services, services?.querySelectorAll('.service-card') || [], { y: 12, opacity: 0 }, { duration: 0.4, stagger: 0.06 })
      // (لا شيء هنا: in-view يديرها observeTooth في app.js حسب ظهور
      // السن في الشاشة؛ الدوران نفسه عبر عارض الإطارات initTooth3d.)
        // كرسي الأسنان: تمايل خفيف مستمر + مصباح يتمايل.
        if (chair) {
          gsap.to(chair.querySelector('svg'), { y: -3, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' })
          gsap.to(chair.querySelector('.chair-lamp'), {
            rotation: 2.5,
            svgOrigin: '246 56',
            duration: 2.2,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          })
        }
      })
      ScrollTrigger.refresh()
    }

    const observer = new MutationObserver(() => {
      if (!pending) pending = requestAnimationFrame(bind)
    })
    observer.observe(main, { childList: true })
    if (footer) observer.observe(footer, { childList: true })
    bind()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(pending)
      effects.revert()
    }
  })
})()

// ثلج شتوي خفيف (أجواء الكريسمس) — صفحات المرضى فقط، ويتوقف مع تقليل الحركة.
;(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (location.pathname.replace(/\/$/, '').endsWith('/clinic-owner')) return
  const layer = document.createElement('div')
  layer.className = 'snowfall'
  layer.setAttribute('aria-hidden', 'true')
  const shapes = ['❄', '❅', '✦']
  for (let i = 0; i < 22; i++) {
    const f = document.createElement('i')
    f.textContent = shapes[i % shapes.length]
    f.style.left = (Math.random() * 100).toFixed(2) + 'vw'
    f.style.fontSize = (8 + Math.random() * 10).toFixed(0) + 'px'
    f.style.animationDuration = (9 + Math.random() * 9).toFixed(1) + 's'
    f.style.animationDelay = (-Math.random() * 18).toFixed(1) + 's'
    f.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2)
    layer.appendChild(f)
  }
  document.body.appendChild(layer)
})()
