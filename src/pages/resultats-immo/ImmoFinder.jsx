import { useCallback, useEffect, useId, useRef, useState } from 'react'
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react'
import { APPEL, FORMULAIRE } from '../../data/resultats-immo.js'
import { whatsappUrlWithMessage } from '../../data/contactChannels.js'
import {
  CONTACT_ERRORS,
  cleanTextInput,
  sendContactRequest,
  validateContactFields,
} from '../../utils/contactRequest.js'
import LandingFinderAmbient from '../../components/landing/LandingFinderAmbient.jsx'
import { ArrowIcon, Reveal } from '../../components/landing/LandingPrimitives.jsx'
import { finderScene } from '../../components/landing/landingFinderScene.js'
import {
  DURATION, EASE, trackContactIntent, trackLandingEvent, useLandingMotion, useScrollScene,
} from '../../components/landing/landingMotion.js'

/*
 * Formulaire court de /resultats/immobilier : mêmes classes, mêmes règles et mêmes événements que le
 * parcours de /votre-projet (ProjectFinder), avec deux questions à choix unique puis nom et téléphone.
 * form_start au premier choix ; generate_lead (Lead côté Meta) seulement quand le serveur accepte la demande.
 */
const STEPS = FORMULAIRE.steps
const CHOICE_STEPS = STEPS.filter((step) => step.options)
const LAST_INDEX = STEPS.length - 1
const AUTO_ADVANCE_MS = 340
const INITIAL_CONTACT = { name: '', phone: '', website: '' }
const pad = (value) => String(value).padStart(2, '0')

const CHOICE_REQUIRED = 'Choisissez une réponse pour continuer.'
const MESSAGE_REJECTED = 'Votre demande ne peut pas être envoyée telle quelle. Merci de réessayer ou de nous écrire sur WhatsApp.'
const LOCAL_NOTE = ' En local, Vite n’exécute pas /api/contact.php : rien n’a été envoyé.'

const optionOf = (step, answers) => step.options.find((option) => option.id === answers[step.id])
const buildSummary = (answers) => CHOICE_STEPS
  .map((step) => ({ id: step.id, label: step.label, value: optionOf(step, answers)?.label || '' }))
  .filter((item) => item.value)

/* Une seule ligne : le serveur retire les retours à la ligne avant de chercher des liens. */
const buildMessage = (summary) => cleanTextInput(
  `Demande via la page résultats immobilier. ${summary.map((item) => `${item.label} : ${item.value}`).join(' | ')}`,
)

const stepVariants = {
  enter: (direction) => ({ opacity: 0, x: direction * 28 }),
  center: { opacity: 1, x: 0 },
  exit: (direction) => ({ opacity: 0, x: direction * -28 }),
}

export default function ImmoFinder({ anchorId }) {
  const rootRef = useRef(null)
  const { animate } = useLandingMotion()
  const [stepIndex, setStepIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [answers, setAnswers] = useState({})
  const [contact, setContact] = useState(INITIAL_CONTACT)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [startedAt] = useState(() => Date.now())
  const advanceTimerRef = useRef(null)
  const focusQuestionRef = useRef(false)
  const pointerPickRef = useRef(null)
  const startedRef = useRef(false)

  /* deux formulaires sur la page : des ids propres à chacun */
  const uid = useId()
  const titleId = `${uid}-title`
  const nameErrId = `${uid}-name-error`
  const phoneErrId = `${uid}-phone-error`
  const choiceErrId = `${uid}-choice-error`

  const step = STEPS[stepIndex]
  const isContactStep = stepIndex === LAST_INDEX
  const summary = buildSummary(answers)
  useScrollScene(rootRef, finderScene)

  useEffect(() => () => window.clearTimeout(advanceTimerRef.current), [])

  const moveTo = (nextIndex, nextDirection) => {
    window.clearTimeout(advanceTimerRef.current)
    focusQuestionRef.current = true
    setDirection(nextDirection)
    setErrors({})
    setStepIndex(nextIndex)
  }

  const pickedByPointer = (optionId, timeStamp) => {
    const pick = pointerPickRef.current
    pointerPickRef.current = null
    return Boolean(pick) && pick.id === optionId && timeStamp - pick.at < 1500
  }

  const markStarted = () => {
    if (startedRef.current) return
    startedRef.current = true
    trackLandingEvent('form_start', { form_name: FORMULAIRE.name })
  }

  const choose = (option, viaPointer) => {
    markStarted()
    setAnswers((current) => ({ ...current, [step.id]: option.id }))
    setErrors({})
    window.clearTimeout(advanceTimerRef.current)
    if (!viaPointer) return
    // Un choix au pointeur fait avancer ; au clavier, on valide avec Entrée ou « Continuer ».
    const from = stepIndex
    advanceTimerRef.current = window.setTimeout(() => {
      focusQuestionRef.current = true
      setDirection(1)
      setStepIndex((current) => (current === from ? from + 1 : current))
    }, AUTO_ADVANCE_MS)
  }

  const submit = async () => {
    const validation = validateContactFields(contact)
    if (Object.keys(validation.errors).length > 0) {
      setErrors(validation.errors)
      return
    }
    // Champ piège rempli : ce n’est pas une personne, rien n’est envoyé.
    if (contact.website) {
      setErrors({ form: CONTACT_ERRORS.network })
      return
    }

    setErrors({})
    setStatus('sending')
    const result = await sendContactRequest({
      ...validation.sanitized,
      email: '',
      message: buildMessage(summary),
      website: '',
      date: 'Demande via la page résultats immobilier',
      time: 'À convenir',
      startedAt,
    })

    if (result.ok) {
      focusQuestionRef.current = true
      setStatus('sent')
      trackLandingEvent('generate_lead', {
        form_name: FORMULAIRE.name,
        project_profile: answers.profil,
        project_timing: answers.lancement,
      })
      return
    }

    const serverErrors = result.errors || {}
    const mapped = {}
    for (const field of ['name', 'phone']) {
      if (serverErrors[field]) mapped[field] = serverErrors[field]
    }
    if (serverErrors.message || serverErrors.email) mapped.form = MESSAGE_REJECTED
    if (Object.keys(mapped).length === 0) mapped.form = `${result.message}${import.meta.env.DEV ? LOCAL_NOTE : ''}`
    setErrors(mapped)
    setStatus('idle')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (status === 'sending') return
    if (isContactStep) {
      submit()
      return
    }
    if (!answers[step.id]) {
      setErrors({ choice: CHOICE_REQUIRED })
      return
    }
    moveTo(stepIndex + 1, 1)
  }

  const handleContactChange = (event) => {
    const { name, value } = event.target
    setContact((current) => ({ ...current, [name]: value }))
    if (errors[name] || errors.form) {
      setErrors((current) => {
        const next = { ...current }
        delete next[name]
        delete next.form
        return next
      })
    }
  }

  const handleContactBlur = (event) => {
    const { name } = event.target
    const fieldError = validateContactFields(contact).errors[name]
    if (!fieldError || !contact[name]) return
    setErrors((current) => ({ ...current, [name]: fieldError }))
  }

  const questionRef = useCallback((node) => {
    if (!node || !focusQuestionRef.current) return
    focusQuestionRef.current = false
    node.focus({ preventScroll: true })
  }, [])

  const doneRef = useCallback((node) => {
    if (!node || !focusQuestionRef.current) return
    focusQuestionRef.current = false
    node.closest('.lp-finder__card')?.scrollIntoView({ block: 'center', behavior: animate ? 'smooth' : 'auto' })
    node.focus({ preventScroll: true })
  }, [animate])

  const whatsappHref = whatsappUrlWithMessage(
    ['Bonjour, j’ai vu vos résultats en immobilier et je souhaite parler de mon programme.', ...summary.map((item) => `${item.label} : ${item.value}`)].join('\n'),
  )
  const firstName = cleanTextInput(contact.name).split(' ')[0]
  const transition = animate ? { duration: DURATION.fast, ease: EASE } : { duration: 0 }

  return (
    <section className="lp-block lp-finder" id={anchorId} ref={rootRef} aria-labelledby={titleId}>
      <div className="lp-panel lp-finder__panel">
        <LandingFinderAmbient />
        <div className="lp-finder__copy">
          <Reveal>
            <h2 className="lp-title lp-title--on-dark" id={titleId}>
              {APPEL.title.map((line) => <span className="lp-title__line" key={line}>{line}{' '}</span>)}
            </h2>
          </Reveal>
          <Reveal as="p" className="lp-lead lp-lead--on-dark" delay={0.1}>{APPEL.text}</Reveal>
          <Reveal as="p" className="lp-finder__small" delay={0.16}>{APPEL.small}</Reveal>

          {summary.length > 0 && status !== 'sent' ? (
            <dl className="lp-finder__recap" aria-label="Vos réponses">
              {summary.map((item) => (
                <div key={item.id}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <Reveal className="lp-glass lp-finder__card" delay={0.15} amount={0.15}>
          {status === 'sent' ? (
            <div className="lp-finder__done" role="status">
              <span className="lp-finder__done-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
              <h3 tabIndex={-1} ref={doneRef}>
                {firstName ? `Merci ${firstName}, c’est bien reçu.` : 'Merci, c’est bien reçu.'}
              </h3>
              <p>Votre demande nous est parvenue. Nous revenons vers vous rapidement.</p>
              <a
                className="lp-link lp-link--on-dark"
                href={whatsappHref}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackContactIntent('whatsapp', 'form_done')}
              >
                Poursuivre sur WhatsApp
                <span aria-hidden="true"> ↗</span>
              </a>
            </div>
          ) : (
            <form className="lp-finder__form" onSubmit={handleSubmit} noValidate aria-label={FORMULAIRE.title}>
              <p className="lp-finder__intro">{FORMULAIRE.title}</p>
              <div className="lp-finder__top">
                <p className="lp-finder__counter" aria-hidden="true">
                  <strong>{pad(stepIndex + 1)}</strong> / {pad(STEPS.length)}
                </p>
                <div
                  className="lp-finder__bar"
                  role="progressbar"
                  aria-label="Progression du formulaire"
                  aria-valuemin={1}
                  aria-valuemax={STEPS.length}
                  aria-valuenow={stepIndex + 1}
                  aria-valuetext={`Étape ${stepIndex + 1} sur ${STEPS.length}`}
                >
                  <motion.span
                    className="lp-finder__bar-fill"
                    initial={false}
                    animate={{ scaleX: (stepIndex + 1) / STEPS.length }}
                    transition={animate ? { duration: 0.7, ease: EASE } : { duration: 0 }}
                  />
                </div>
              </div>
              <p className="lp-sr" aria-live="polite">Étape {stepIndex + 1} sur {STEPS.length}</p>

              <div className="lp-finder__stage">
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div
                    key={step.id}
                    className="lp-finder__step"
                    custom={direction}
                    variants={animate ? stepVariants : undefined}
                    initial={animate ? 'enter' : false}
                    animate="center"
                    exit={animate ? 'exit' : undefined}
                    transition={transition}
                  >
                    {isContactStep ? (
                      <div className="lp-finder__fields">
                        <h3 className="lp-finder__question" tabIndex={-1} ref={questionRef}>{step.question}</h3>

                        <label className="lp-honeypot" aria-hidden="true">
                          <span>Site web</span>
                          <input name="website" type="text" tabIndex={-1} autoComplete="off" value={contact.website} onChange={handleContactChange} />
                        </label>

                        <label className="lp-field">
                          <span className="lp-field__label">Nom complet</span>
                          <input
                            name="name"
                            type="text"
                            autoComplete="name"
                            maxLength={80}
                            required
                            value={contact.name}
                            onChange={handleContactChange}
                            onBlur={handleContactBlur}
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? nameErrId : undefined}
                          />
                          {errors.name ? <span className="lp-field__error" id={nameErrId} role="alert">{errors.name}</span> : null}
                        </label>

                        <label className="lp-field">
                          <span className="lp-field__label">Téléphone ou WhatsApp</span>
                          <input
                            name="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            maxLength={24}
                            required
                            value={contact.phone}
                            onChange={handleContactChange}
                            onBlur={handleContactBlur}
                            aria-invalid={Boolean(errors.phone)}
                            aria-describedby={errors.phone ? phoneErrId : undefined}
                          />
                          {errors.phone ? <span className="lp-field__error" id={phoneErrId} role="alert">{errors.phone}</span> : null}
                        </label>
                      </div>
                    ) : (
                      <fieldset className="lp-finder__choices" aria-describedby={errors.choice ? choiceErrId : undefined}>
                        <legend className="lp-finder__question" tabIndex={-1} ref={questionRef}>{step.question}</legend>
                        <div className="lp-finder__options">
                          {step.options.map((option) => {
                            const checked = answers[step.id] === option.id
                            return (
                              <label
                                key={option.id}
                                className={`lp-option${checked ? ' is-selected' : ''}`}
                                onPointerDown={(event) => { pointerPickRef.current = { id: option.id, at: event.timeStamp } }}
                              >
                                <input
                                  className="lp-option__input"
                                  type="radio"
                                  name={`${uid}-${step.id}`}
                                  value={option.id}
                                  checked={checked}
                                  onChange={(event) => choose(option, pickedByPointer(option.id, event.timeStamp))}
                                  onClick={(event) => {
                                    // Carte déjà choisie : un nouveau clic au pointeur fait simplement avancer.
                                    if (checked && event.detail > 0) choose(option, true)
                                  }}
                                />
                                <span className="lp-option__copy">
                                  <span className="lp-option__label">{option.label}</span>
                                </span>
                                <span className="lp-option__mark" aria-hidden="true" />
                              </label>
                            )
                          })}
                        </div>
                        {errors.choice ? <p className="lp-field__error" id={choiceErrId} role="alert">{errors.choice}</p> : null}
                      </fieldset>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {errors.form ? <p className="lp-finder__alert" role="alert">{errors.form}</p> : null}

              <div className="lp-finder__nav">
                {stepIndex > 0 ? (
                  <button type="button" className="lp-btn lp-btn--ghost" onClick={() => moveTo(stepIndex - 1, -1)} disabled={status === 'sending'}>
                    <span aria-hidden="true">←</span> Retour
                  </button>
                ) : null}
                <motion.button
                  type="submit"
                  className="lp-btn lp-btn--accent"
                  disabled={status === 'sending'}
                  whileHover={animate ? { scale: 1.025 } : undefined}
                  whileTap={animate ? { scale: 0.98 } : undefined}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <span>{isContactStep ? (status === 'sending' ? 'Envoi…' : FORMULAIRE.submit) : 'Continuer'}</span>
                  <ArrowIcon />
                </motion.button>
              </div>

              <p className="lp-finder__microcopy">{FORMULAIRE.microcopy}</p>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  )
}
