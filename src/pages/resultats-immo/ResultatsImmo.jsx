import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
// eslint-disable-next-line no-unused-vars
import { motion } from 'motion/react'
import PageSEO from '../../components/PageSEO.jsx'
import PageLayout from '../../layouts/PageLayout.jsx'
import MediaCloudsSection from '../../components/landing/MediaCloudsSection.jsx'
import LandingFooter from '../../components/landing/LandingFooter.jsx'
import { MaskLines, Reveal, Scribble } from '../../components/landing/LandingPrimitives.jsx'
import {
  DURATION,
  EASE,
  LandingMotionContext,
  ScrollTrigger,
  trackLandingView,
  useLandingEnvironment,
  useLandingMotion,
  useScrollScene,
} from '../../components/landing/landingMotion.js'
import { FORM_ANCHOR } from '../../data/landingContent.js'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js'
import {
  AUTRES_VIDEOS, BANDE, CHIFFRES, CLIENT, METHODE, OFF_MARKET_VIDEOS, OG_IMAGE, OUVERTURE, PATH, SOURCE, VAGUES,
  VIDEOS, YOUSSRA_VIDEO,
} from '../../data/resultats-immo.js'
import ImmoFinder from './ImmoFinder.jsx'
import ImmoIcon from './ImmoIcons.jsx'
import { liveScene } from './liveScene.js'
import StickyCta from './StickyCta.jsx'
import { Demarrage, Services } from './Sections.jsx'
import '../../styles/landing.css'
import './resultats-immo.css'

/*
 * Landing /resultats/immobilier, même structure et même suivi que /votre-projet :
 * ouverture (titre, 3 chiffres), bandeau vidéo, formulaire, méthode, formulaire, pied de page de campagne.
 * Suivi : ViewContent une fois par affichage, form_start / Lead dans ImmoFinder, select_content à l'ouverture
 * d'une vidéo (MediaCloudsSection), Contact sur WhatsApp et appel (LandingFooter), cta_click sur les liens.
 * Le premier formulaire porte l'ancre de /votre-projet : les liens du pied de page y mènent.
 */
const SITE = 'https://www.suprav3.com'
const [CPL, LEADS, ROI] = CHIFFRES
const sp = (s) => s.replace(/[\u00a0\u202f]/g, ' ')
const DESC = `Meta Ads immobilier à Marrakech pour ${CLIENT} : ${sp(LEADS.affiche)} contacts acheteurs, ${sp(CPL.affiche)} par lead, ROI ${sp(ROI.affiche)}. Les vidéos publicitaires et la méthode en 3 vagues.`
const SEO = {
  title: `Résultats Meta Ads immobilier : ${sp(LEADS.affiche)} leads à ${sp(CPL.affiche)}`,
  description: DESC,
  image: OG_IMAGE,
  schema: {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Résultats Meta Ads immobilier',
    url: `${SITE}${PATH}`,
    description: DESC,
    inLanguage: 'fr',
    primaryImageOfPage: OG_IMAGE,
    publisher: { '@type': 'Organization', name: 'Supra v3', url: SITE },
  },
}

/* Format attendu par le bandeau vidéo de /votre-projet, sans pastille de titre sur les cartes. */
const MAIN_CLIENT = new Set(VIDEOS.map((v) => v.id))
const ALL_VIDEOS = new Map([...VIDEOS, ...OFF_MARKET_VIDEOS, YOUSSRA_VIDEO, ...AUTRES_VIDEOS].map((v) => [v.id, v]))
const who = (v) => [v.client || (MAIN_CLIENT.has(v.id) ? CLIENT : ''), v.client ? '' : v.angle].filter(Boolean).join(', ')
const REELS = BANDE.map((id) => ALL_VIDEOS.get(id)).map((v) => ({
  id: v.id,
  videoSrc: v.src,
  poster: v.poster,
  ariaLabel: `Regarder la pub « ${v.titre} » (${who(v)}, ${v.duree} secondes)`,
}))

/* ---------- compteurs : de 0 au texte exact du fichier de données ---------- */
const KPI_ICONS = { cpl: 'coin', leads: 'meta', roi: 'roi' }
const WAVE_ICONS = ['house', 'relance', 'clock']

const fmt = (c, v) => c.avant + new Intl.NumberFormat('fr-FR', { minimumFractionDigits: c.decimales, maximumFractionDigits: c.decimales }).format(v) + c.apres

function useCounters(play) {
  const refs = useRef([])
  const [done, setDone] = useState(!play)

  /* avant l'affichage : on repart de 0 (le HTML pré-rendu porte les valeurs finales) */
  useLayoutEffect(() => {
    if (!play) return undefined
    const paint = (texts) => texts.forEach((t, i) => { if (refs.current[i]) refs.current[i].textContent = t })
    paint(CHIFFRES.map((c) => fmt(c, 0)))
    let raf = 0
    const t0 = performance.now() + 650, dur = 1900, stagger = 140
    const step = (now) => {
      const ks = CHIFFRES.map((_, i) => Math.min(1, Math.max(0, (now - t0 - i * stagger) / dur)))
      paint(CHIFFRES.map((c, i) => (ks[i] === 1 ? c.affiche : fmt(c, c.cible * (1 - 2 ** (-10 * ks[i]))))))
      if (ks.every((k) => k === 1)) { setDone(true); return }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); paint(CHIFFRES.map((c) => c.affiche)) }
  }, [play])

  return { refs, done }
}

/* ---------- ouverture : titre, accroche, les 3 chiffres ---------- */
function Ouverture() {
  const { animate, intro, frozen } = useLandingMotion()
  const play = animate && intro
  const { refs, done } = useCounters(animate && !frozen)
  const kpisRef = useRef(null)
  useScrollScene(kpisRef, liveScene)
  const srcRef = useRef(null)
  useScrollScene(srcRef, liveScene)

  const enter = (delay, y = 16) => ({
    initial: play ? { opacity: 0, y } : false,
    animate: { opacity: 1, y: 0 },
    transition: { duration: DURATION.base, delay, ease: EASE },
  })

  return (
    <section className="lp-open" aria-labelledby="lp-open-title">
      <div className="lp-open__inner">
        <motion.p className="lp-eyebrow lp-open__eyebrow" {...enter(0.05, 10)}>{OUVERTURE.eyebrow}</motion.p>

        <MaskLines
          as="h1"
          id="lp-open-title"
          className="lp-open__title"
          lines={[
            <span key="first">
              <span className="lp-open__row lp-open__row--soft">{OUVERTURE.title[0][0]}</span>{' '}
              <span className="lp-open__row">{OUVERTURE.title[0][1]}</span>
            </span>,
            <span key="second">
              <span className="lp-open__row lp-open__row--soft">{OUVERTURE.title[1][0]}</span>{' '}
              <span className="lp-open__row">
                <Scribble delay={1.2}><span className="lp-accent">{OUVERTURE.highlight}</span></Scribble>
              </span>
            </span>,
          ]}
          delay={0.14}
          immediate
          play={intro}
        />

        <motion.p className="lp-open__lead" {...enter(0.62)}>{OUVERTURE.lead}</motion.p>

        <motion.dl ref={kpisRef} className={`ri-kpis ri-live${done ? ' is-done' : ''}`} {...enter(0.5)}>
          {CHIFFRES.map((c, i) => (
            <div className="ri-kpi" key={c.id}>
              <ImmoIcon name={KPI_ICONS[c.id]} />
              <dt>{c.titre}</dt>
              <dd className="ri-kpi__v">
                <span className="lp-sr">{c.affiche}</span>
                <span aria-hidden="true" ref={(el) => { refs.current[i] = el }}>{c.affiche}</span>
              </dd>
              <dd className="ri-kpi__l">
                {c.souligne ? (
                  <><span className="ri-mark">{c.souligne}</span>{c.legende.slice(c.souligne.length)}</>
                ) : c.legende}
              </dd>
            </div>
          ))}
        </motion.dl>
        <motion.p ref={srcRef} className="ri-src" {...enter(0.8)}>
          <span className="lp-sr">{SOURCE}</span>
          <span aria-hidden="true">
            {SOURCE.split(' ').map((w, i, all) => (
              <Fragment key={i}>
                <span className="ri-wave" style={{ '--i': i }}>{w}</span>
                {i < all.length - 1 ? ' ' : null}
              </Fragment>
            ))}
          </span>
        </motion.p>
      </div>
    </section>
  )
}

/* ---------- la méthode : trois vagues, dans les blocs du « système complet » ---------- */
function Methode() {
  const rootRef = useRef(null)
  useScrollScene(rootRef, liveScene)
  return (
    <section className="lp-sys ri-met ri-live" ref={rootRef} aria-labelledby="ri-met-title">
      <div className="lp-sys__grid">
        <div className="lp-sys__copy">
          <Reveal as="p" className="lp-eyebrow">{METHODE.eyebrow}</Reveal>
          <MaskLines id="ri-met-title" className="lp-title" lines={METHODE.title} />
          <Reveal className="lp-sys__text" delay={0.15}><p>{METHODE.text}</p></Reveal>
        </div>
        <ol className="lp-sys__cards ri-met__cards">
          {VAGUES.map((w, i) => (
            <Reveal as="li" key={w.n} className="lp-sys__card ri-met__card" delay={i * 0.09} amount={0.2}>
              <div className="lp-sys__head">
                <ImmoIcon name={WAVE_ICONS[i]} />
                <span className="lp-sys__num">{w.n}{w.quand ? ` · ${w.quand}` : ''}</span>
              </div>
              <div className="lp-sys__body">
                <h3 className="lp-sys__label">{w.titre}</h3>
                <p className="lp-sys__note">{w.texte}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default function ResultatsImmo() {
  const environment = useLandingEnvironment(PATH)
  const reduced = usePrefersReducedMotion()
  const viewTrackedRef = useRef(false)

  const motionSettings = useMemo(() => ({
    animate: !reduced && !environment.staticRender,
    intro: !environment.prerendered,
    accents: !reduced,
    frozen: environment.staticRender,
    lite: environment.lite,
  }), [reduced, environment])

  useEffect(() => {
    // Un seul ViewContent par affichage (StrictMode rejoue les effets en développement).
    if (viewTrackedRef.current) return
    viewTrackedRef.current = true
    trackLandingView(PATH)
  }, [])

  useEffect(() => {
    let cancelled = false
    const refresh = () => { if (!cancelled) ScrollTrigger.refresh(true) }
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    const hash = decodeURIComponent(window.location.hash.slice(1))
    const frame = hash ? window.requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView()) : 0
    return () => {
      cancelled = true
      window.removeEventListener('load', refresh)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <PageLayout footer={null} topNavbar={false} mobileNav={false}>
      <LandingMotionContext.Provider value={motionSettings}>
        <PageSEO {...SEO} path={PATH} />
        <div className="lp lp--top ri-top">
          <Ouverture />
        </div>
        <div className="lp-reels ri-reels" style={{ '--lp-reels-count': REELS.length }}>
          <MediaCloudsSection items={REELS} showHeader={false} />
        </div>
        <article className="lp" aria-label="Lancer votre programme avec Supra v3">
          <ImmoFinder anchorId={FORM_ANCHOR} />
          <Methode />
          <Services />
          <Demarrage />
          <ImmoFinder anchorId={`${FORM_ANCHOR}-bas`} />
          <StickyCta formAnchor={FORM_ANCHOR} />
        </article>
        <LandingFooter />
      </LandingMotionContext.Provider>
    </PageLayout>
  )
}
