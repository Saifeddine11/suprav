import { useRef } from 'react'
import { MaskLines, Reveal } from '../../components/landing/LandingPrimitives.jsx'
import { useScrollScene } from '../../components/landing/landingMotion.js'
import { DEMARRAGE, SERVICES } from '../../data/resultats-immo.js'
import ImmoIcon from './ImmoIcons.jsx'
import { liveScene } from './liveScene.js'

/* « On fait tout » : mêmes blocs que la méthode (système de /votre-projet), six métiers, icônes 3D. */
export function Services() {
  const rootRef = useRef(null)
  useScrollScene(rootRef, liveScene)
  return (
    <section className="lp-sys ri-live ri-srv" ref={rootRef} aria-labelledby="ri-srv-title">
      <div className="lp-sys__grid">
        <div className="lp-sys__copy">
          <Reveal as="p" className="lp-eyebrow">{SERVICES.eyebrow}</Reveal>
          <MaskLines id="ri-srv-title" className="lp-title" lines={SERVICES.title} />
          <Reveal className="lp-sys__text" delay={0.15}>
            {SERVICES.text.map((paragraph, index) => (
              <p key={paragraph} className={index === 0 ? 'lp-sys__lead' : undefined}>{paragraph}</p>
            ))}
          </Reveal>
        </div>
        <ol className="lp-sys__cards ri-srv__cards">
          {SERVICES.items.map((item, index) => (
            <Reveal as="li" key={item.id} className="lp-sys__card" delay={index * 0.07} amount={0.2}>
              <div className="lp-sys__head">
                <ImmoIcon name={item.icon} />
                <span className="lp-sys__num">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <div className="lp-sys__body">
                <h3 className="lp-sys__label">{item.label}</h3>
                <p className="lp-sys__note">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* Passage à l'action : quatre étapes reliées par une ligne qui se trace, puis « pourquoi maintenant ». */
export function Demarrage() {
  return (
    <section className="ri-go" aria-labelledby="ri-go-title">
      <div className="ri-go__inner">
        <Reveal as="p" className="lp-eyebrow ri-go__eyebrow">{DEMARRAGE.eyebrow}</Reveal>
        <MaskLines id="ri-go-title" className="lp-title lp-title--on-dark ri-go__title" lines={DEMARRAGE.title} />

        <ol className="ri-go__steps">
          {DEMARRAGE.steps.map((step, index) => (
            <Reveal as="li" key={step} className="ri-go__step" delay={0.1 + index * 0.12} amount={0.3}>
              <span className="ri-go__num" aria-hidden="true">{index + 1}</span>
              <span className="ri-go__label">{step}</span>
            </Reveal>
          ))}
        </ol>

        <Reveal className="ri-go__why" delay={0.2} amount={0.3}>
          <h3 className="ri-go__why-title">{DEMARRAGE.whyTitle}</h3>
          <ul>
            {DEMARRAGE.why.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </Reveal>

        <Reveal as="p" className="ri-go__quote" delay={0.25} amount={0.5}>{DEMARRAGE.quote}</Reveal>
      </div>
    </section>
  )
}
