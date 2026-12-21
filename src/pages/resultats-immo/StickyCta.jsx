import { useEffect, useState } from 'react'
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react'
import { PrimaryCta } from '../../components/landing/LandingPrimitives.jsx'
import { EASE, useLandingMotion } from '../../components/landing/landingMotion.js'
import { STICKY } from '../../data/resultats-immo.js'

/*
 * Barre d'action collée en bas de l'écran : elle monte une fois l'ouverture passée et redescend dès
 * que la carte d'un formulaire (au moins 60 %) ou le pied de page est à l'écran (le visiteur a déjà l'action sous les yeux).
 * Le clic suit le même suivi que les autres boutons (cta_click, cta_place « barre-bas »).
 */
export default function StickyCta({ formAnchor }) {
  const { animate } = useLandingMotion()
  const [show, setShow] = useState(false)
  const [target, setTarget] = useState(formAnchor)

  useEffect(() => {
    const opening = document.querySelector('.lp-open')
    const blockers = [...document.querySelectorAll('.lp-finder__card, .lp-footer')]
    if (!opening) return undefined

    const seen = new Map()
    let frame = 0
    const update = () => {
      frame = 0
      // la barre arrive quand le bas de l'ouverture (les 3 chiffres) passe au-dessus du milieu de l'écran
      const past = opening.getBoundingClientRect().bottom < window.innerHeight * 0.5
      const blocked = blockers.some((node) => seen.get(node))
      setShow(past && !blocked)
      // premier formulaire déjà dépassé : on envoie vers celui du bas plutôt que de remonter
      const first = document.getElementById(formAnchor)
      setTarget(first && first.getBoundingClientRect().top < 0 ? `${formAnchor}-bas` : formAnchor)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => seen.set(entry.target, entry.intersectionRatio >= 0.6))
      schedule()
    }, { threshold: [0, 0.3, 0.6, 0.9] })

    blockers.forEach((node) => observer.observe(node))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [formAnchor])

  return (
    <AnimatePresence>
      {show ? (
        <motion.aside
          className="ri-sticky"
          aria-label="Passer à l'action"
          initial={animate ? { y: 120, opacity: 0 } : false}
          animate={{ y: 0, opacity: 1 }}
          exit={animate ? { y: 120, opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
        >
          <p className="ri-sticky__text">
            <span className="ri-sticky__dot" aria-hidden="true" />
            <span>
              <strong>{STICKY.title}</strong>
              <span className="ri-sticky__sub">{STICKY.sub}</span>
            </span>
          </p>
          <PrimaryCta href={`#${target}`} place="barre-bas" className="ri-sticky__btn">
            {STICKY.button}
          </PrimaryCta>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  )
}
