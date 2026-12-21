import { ScrollTrigger } from '../../components/landing/landingMotion.js'

/** Scène ScrollTrigger : pose data-live sur le bloc tant qu'il est à l'écran (les icônes tournent). */
export function liveScene(root) {
  const trigger = ScrollTrigger.create({
    trigger: root,
    start: 'top 96%',
    end: 'bottom 4%',
    onToggle: (self) => root.toggleAttribute('data-live', self.isActive),
  })
  return () => {
    trigger.kill()
    root.removeAttribute('data-live')
  }
}
