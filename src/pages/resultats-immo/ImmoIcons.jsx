/*
 * Icônes 3D de la page résultats immobilier, dans le système de /votre-projet (SystemIcons.jsx,
 * styles .i3 de landing.css) : même lumière, même flottement, mêmes couleurs.
 * Trois icônes sont reprises telles quelles (cible, barres, écrans) ; trois sont propres à la page
 * (pièce, logo Meta, maison, horloge), styles ri-i3 dans resultats-immo.css.
 * Elles ne s'animent que lorsque leur bloc porte data-live (voir liveScene.js).
 */
import SystemIcon from '../../components/landing/SystemIcons.jsx'

/** Forme plate extrudée : couches empilées sur Z, la dernière porte la couleur de face. */
function Slab({ className, layers = 7, step = 0.022, z = 0, children }) {
  return (
    <span className={`i3-slab ${className}`}>
      {Array.from({ length: layers }, (_, index) => (
        <span key={index} style={{ '--z': `${(z + index * step).toFixed(3)}em` }}>
          {index === layers - 1 ? children : null}
        </span>
      ))}
    </span>
  )
}

/* Coût par lead : une pièce épaisse frappée de l'euro, qui pivote. */
function CoinIcon() {
  return (
    <span className="i3__rig ri-rig ri-rig--coin">
      <span className="i3-float" style={{ '--delay': '-1.4s' }}>
        <Slab className="ri-coin ri-coin--back" layers={6} step={0.02} z={-0.12} />
      </span>
      <Slab className="ri-coin" layers={10} step={0.02} />
      <Slab className="ri-coin__in" layers={2} step={0.02} z={0.2}>
        <span className="ri-coin__sym">€</span>
      </Slab>
    </span>
  )
}

/* Leads : le logo Meta en relief, qui pivote, avec une pastille qui flotte (un nouveau contact). */
function MetaIcon() {
  return (
    <span className="i3__rig ri-rig ri-rig--meta">
      <Slab className="ri-meta" layers={10} step={0.02} />
      <span className="i3-float" style={{ '--delay': '-1s' }}>
        <Slab className="ri-meta__ping" layers={4} step={0.02} z={0.3} />
      </span>
    </span>
  )
}

/* Vague 1 : une maison en relief, avec un repère qui flotte au-dessus. */
function HouseIcon() {
  return (
    <span className="i3__rig ri-rig ri-rig--house">
      <Slab className="ri-house" layers={10} step={0.022} />
      <Slab className="ri-house__door" layers={3} step={0.02} z={0.2} />
      <Slab className="ri-house__win" layers={3} step={0.02} z={0.2} />
      <span className="i3-float" style={{ '--delay': '-0.8s' }}>
        <Slab className="ri-pin" layers={4} step={0.02} z={0.34} />
        <Slab className="ri-pin__dot" layers={2} step={0.02} z={0.42} />
      </span>
    </span>
  )
}

/* Vague 3 : une horloge dont l'aiguille tourne, et une pastille d'alerte. */
function ClockIcon() {
  return (
    <span className="i3__rig ri-rig ri-rig--clock">
      <Slab className="ri-clock" layers={9} step={0.022} />
      <Slab className="ri-clock__face" layers={2} step={0.02} z={0.2} />
      <span className="ri-clock__hands">
        <span className="ri-hand ri-hand--h" />
        <span className="ri-hand ri-hand--m" />
        <span className="ri-hand__pin" />
      </span>
      <span className="i3-float" style={{ '--delay': '-1.6s' }}>
        <Slab className="ri-alert" layers={4} step={0.02} z={0.36} />
      </span>
    </span>
  )
}

const OWN = { coin: CoinIcon, meta: MetaIcon, house: HouseIcon, clock: ClockIcon }
const SHARED = { leads: 'ads', roi: 'crm', relance: 'site', video: 'video' }

/** Icône 3D décorative ; `name` ∈ coin | meta | video | leads | roi | house | relance | clock. */
export default function ImmoIcon({ name }) {
  if (SHARED[name]) return <SystemIcon name={SHARED[name]} />
  const Icon = OWN[name] || CoinIcon
  return (
    <span className={`i3 ri-i3--${name}`} aria-hidden="true">
      <span className="i3__ground" />
      <span className="i3__scene">
        <Icon />
      </span>
    </span>
  )
}
