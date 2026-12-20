/*
 * Comportements de /resultats/immobilier, rattachés au ctx de PageV3 (nettoyés au démontage) :
 * compteurs du haut de page, aperçus vidéo (une seule à la fois), lecteur avec le son, vague de la méthode.
 */
import { CHIFFRES } from '../../data/resultats-immo.js'

export default function initResultatsImmo(ctx) {
  counters(ctx)
  previews(ctx)
  wave(ctx)
}

/* Compteurs : de 0 à la valeur, puis le texte exact du fichier de données. */
function counters(ctx) {
  const els = [...ctx.root.querySelectorAll('[data-cnt]')]
  const box = ctx.$id('ri-nums')
  const still = ctx.R || navigator.webdriver
  const done = () => { els.forEach((el) => { el.textContent = byId(el.dataset.cnt).affiche }); box?.classList.add('ok') }
  if (still) { done(); return }
  const fmt = (c, v) => c.avant + new Intl.NumberFormat('fr-FR', { minimumFractionDigits: c.decimales, maximumFractionDigits: c.decimales }).format(v) + c.apres
  els.forEach((el) => { el.textContent = fmt(byId(el.dataset.cnt), 0) })
  ctx.onDispose(done)
  ctx.later(() => {
    box?.classList.add('go')
    const t0 = performance.now(), dur = 1900
    const step = (now) => {
      els.forEach((el, i) => {
        const k = Math.min(1, Math.max(0, (now - t0 - i * 140) / dur))
        const e = k === 1 ? 1 : 1 - Math.pow(2, -10 * k)
        const c = byId(el.dataset.cnt)
        el.textContent = k === 1 ? c.affiche : fmt(c, c.cible * e)
      })
      if (now - t0 < dur + els.length * 140) ctx.rAF(step); else done()
    }
    ctx.rAF(step)
  }, 520)
}
const byId = (id) => CHIFFRES.find((c) => c.id === id)

/*
 * Aperçus : sans le son, seulement la carte la plus en vue (jamais plusieurs à la fois).
 * Ordinateur : la carte survolée, sinon les cartes défilent une par une toutes les 7 s.
 * Mobile : la carte au centre du carrousel. Clic ou tap : lecteur plein écran avec le son.
 */
function previews(ctx) {
  const { root, on, IO, every } = ctx
  const cards = [...root.querySelectorAll('.ri-vc')]
  if (!cards.length) return
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  const saver = navigator.connection?.saveData === true
  const auto = !ctx.R && !saver && !navigator.webdriver && 'IntersectionObserver' in window
  const ratio = new Map()
  let active = null, hovered = null, since = 0, paused = false

  const vid = (c) => c.querySelector('video')
  const start = (c) => {
    const v = vid(c)
    if (!v.getAttribute('src')) v.setAttribute('src', c.dataset.src)
    v.play().then(() => { if (active === c) c.classList.add('live') }).catch(() => {})
  }
  const stop = (c) => { vid(c).pause(); c.classList.remove('live') }
  const visible = () => cards.filter((c) => (ratio.get(c) || 0) >= 0.6)

  const pick = (rotate = false) => {
    let next = null
    if (!paused && !document.hidden) {
      const vis = visible()
      if (hovered && (ratio.get(hovered) || 0) > 0.2) next = hovered
      else if (vis.length) {
        if (rotate && active && vis.length > 1) next = vis[(vis.indexOf(active) + 1) % vis.length] || vis[0]
        else if (active && vis.includes(active) && fine) next = active
        else next = vis.reduce((a, b) => ((ratio.get(b) || 0) > (ratio.get(a) || 0) ? b : a))
      }
    }
    if (next === active) return
    if (active) stop(active)
    active = next
    since = performance.now()
    if (active) start(active)
  }

  /* barre de progression de l'aperçu */
  cards.forEach((c) => {
    const v = vid(c)
    on(v, 'timeupdate', () => { if (v.duration) c.style.setProperty('--p', (v.currentTime / v.duration).toFixed(3)) })
  })

  if (auto) {
    const io = IO((es) => {
      es.forEach((e) => ratio.set(e.target, e.isIntersecting ? e.intersectionRatio : 0))
      pick()
    }, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] })
    cards.forEach((c) => io.observe(c))
    if (fine) {
      cards.forEach((c) => {
        on(c, 'pointerenter', () => { hovered = c; pick() })
        on(c, 'pointerleave', () => { if (hovered === c) hovered = null; since = performance.now() })
      })
      every(() => { if (!hovered && active && performance.now() - since > 7000) pick(true) }, 500)
    }
    on(document, 'visibilitychange', () => pick())
  }

  /* points de chaque carrousel (mobile) : suivent la carte la plus au centre */
  root.querySelectorAll('.ri-rail').forEach((box) => {
    const rail = box.querySelector('.ri-vgrid')
    const own = [...rail.querySelectorAll('.ri-vc')]
    const dots = [...box.querySelectorAll('.ri-dots i')]
    if (!dots.length) return
    const sync = () => {
      const r = rail.getBoundingClientRect(), mid = r.left + r.width / 2
      let best = 0, bd = Infinity
      own.forEach((c, i) => { const b = c.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - mid); if (d < bd) { bd = d; best = i } })
      dots.forEach((d, i) => d.classList.toggle('on', i === best))
    }
    sync()
    on(rail, 'scroll', () => ctx.rAF(sync), { passive: true })
  })

  /* lecteur avec le son */
  const dlg = ctx.$id('ri-dlg')
  if (!dlg) return
  const big = dlg.querySelector('video'), cap = dlg.querySelector('.cap')
  let back = null
  const close = () => { if (dlg.open) dlg.close() }
  cards.forEach((c) => on(c, 'click', () => {
    back = c
    paused = true
    pick()
    big.setAttribute('poster', c.dataset.poster)
    big.setAttribute('src', c.dataset.src)
    cap.textContent = c.dataset.cap
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '')
    document.documentElement.style.overflow = 'hidden'
    big.muted = false
    big.play().catch(() => {})
  }))
  on(dlg.querySelector('.x'), 'click', close)
  on(dlg, 'click', (e) => { if (e.target === dlg) close() })
  on(dlg, 'close', () => {
    big.pause(); big.removeAttribute('src'); big.load()
    document.documentElement.style.overflow = ''
    paused = false
    back?.focus?.({ preventScroll: true })
    pick()
  })
  ctx.onDispose(() => { document.documentElement.style.overflow = '' })
}

/* Méthode : la ligne se dessine avec le défilement ; chaque crête s'allume quand la ligne l'atteint. */
function wave(ctx) {
  const box = ctx.$id('ri-wave')
  if (!box) return
  const line = box.querySelector('.ri-wline')
  const crests = [...box.querySelectorAll('.ri-crest')]
  const steps = [...ctx.root.querySelectorAll('.ri-step')]
  const light = (p) => {
    line.style.strokeDashoffset = String(1 - p)
    stops.forEach((s, i) => {
      const on = p >= s
      crests[i]?.classList.toggle('on', on)
      steps[i]?.classList.toggle('on', on)
    })
  }
  /* position de chaque crête le long du tracé (0 à 1), mesurée sur le tracé lui-même */
  const stops = crests.map(() => 1)
  try {
    const len = line.getTotalLength(), xs = [200, 600, 1000]
    xs.forEach((x, i) => {
      for (let l = 0; l <= len; l += len / 300) { if (line.getPointAtLength(l).x >= x) { stops[i] = l / len; break } }
    })
  } catch { /* tracé non mesurable : les crêtes s'allument à la fin */ }

  if (ctx.R || navigator.webdriver) { light(1); return }
  let raf = 0
  const update = () => {
    raf = 0
    const r = box.getBoundingClientRect(), vh = innerHeight
    /* 0 quand le haut du tracé entre par le bas de l'écran, 1 quand son bas passe aux 40 % de la hauteur */
    const p = ctx.clamp((vh - r.top) / (vh - vh * 0.4 + r.height))
    light(p)
  }
  const ask = () => { if (!raf) raf = ctx.rAF(update) }
  update()
  ctx.onWin('scroll', ask, { passive: true })
  ctx.onWin('resize', ask)
}
