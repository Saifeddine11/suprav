import { Link } from 'react-router-dom'
import PageV3 from '../v3/PageV3.jsx'
import { Swash, SwashR } from '../v3/PageHero.jsx'
import { Btn, WaBtn } from '../v3/ui.jsx'
import { CLIENT, CHIFFRES, SOURCE, VIDEOS, AUTRES_VIDEOS, VAGUES, OG_IMAGE } from '../../data/resultats-immo.js'
import initResultatsImmo from './initResultatsImmo.js'
import './resultats-immo.css'

const SITE = 'https://www.suprav3.com'
const PATH = '/resultats/immobilier'
const [CPL, LEADS, ROI] = CHIFFRES
const sp = (s) => s.replace(/[\u00a0\u202f]/g, ' ')
const DESC = `Meta Ads pour ${CLIENT} à Marrakech : ${sp(LEADS.affiche)} contacts acheteurs, ${sp(CPL.affiche)} par lead, ROI ${sp(ROI.affiche)}. Les vidéos publicitaires et la méthode en 3 vagues.`

const SEO = {
  title: `Résultats Meta Ads immobilier : ${sp(LEADS.affiche)} leads à ${sp(CPL.affiche)}`,
  description: DESC,
  path: PATH,
  image: OG_IMAGE,
  schema: {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${SITE}${PATH}#page`,
        url: `${SITE}${PATH}`,
        name: 'Résultats Meta Ads immobilier',
        description: DESC,
        inLanguage: 'fr',
        primaryImageOfPage: OG_IMAGE,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Résultats immobilier', item: `${SITE}${PATH}` },
        ],
      },
    ],
  },
}

const WA_TXT = "Bonjour Supra v3, j'ai vu vos résultats en immobilier et je souhaite parler de mon programme."
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function SoundOffIc() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16.5 9.5l5 5M21.5 9.5l-5 5" /></svg>
}
function PlayIc() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
}
function CloseIc() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
}

/* ---------- en-tête : titre et 3 chiffres (compteurs) ---------- */
function Hero() {
  return (
    <section className="phero dark ri-hero" id="top">
      <div className="aur" aria-hidden="true">
        <canvas className="mesh" id="mesh" />
        <div className="vig" />
        <div className="grain" />
      </div>
      <div className="wrap">
        <div className="c ri-hin">
          <nav className="crumbs ia" aria-label="Fil d'Ariane" style={{ '--d': '0ms' }}>
            <Link to="/">Accueil</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Résultats immobilier</span>
          </nav>
          <h1 className="h1 ri-t">
            <span className="kick ia" style={{ '--d': '60ms' }}>Meta Ads · Immobilier · {CLIENT}</span>
            <span className="ia" style={{ '--d': '140ms' }}>Des vidéos qui font venir <Swash>des acheteurs</Swash>.</span>
          </h1>

          <ul className="ri-nums" id="ri-nums">
            {CHIFFRES.map((c, i) => (
              <li key={c.id} className="ri-n ia" style={{ '--d': `${260 + i * 110}ms` }}>
                <span className="ri-k">{c.titre}</span>
                <b className="ri-v">
                  <span className="ri-sr">{c.affiche}</span>
                  <span aria-hidden="true" data-cnt={c.id}>{c.affiche}</span>
                </b>
                <i className="ri-bar" aria-hidden="true" />
                <span className="ri-l">{c.legende}</span>
              </li>
            ))}
          </ul>
          <p className="ri-src ia" style={{ '--d': '620ms' }}>{SOURCE}</p>

          <div className="ph-x ia" style={{ '--d': '700ms' }}>
            <Btn href="#contact" tone="ac">Parler de mon programme</Btn>
            <WaBtn text={WA_TXT} />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- les vidéos : grille sur ordinateur, carrousel sur mobile ---------- */
function Rail({ items, label }) {
  return (
    <div className="ri-rail">
      <ul className="ri-vgrid" aria-label={label}>
        {items.map((v, i) => (
          <li key={v.id} className="ri-vi" data-r={(i % 4) * 80}>
            <button type="button" className="ri-vc" data-src={v.src} data-poster={v.poster} data-cap={`${v.angle} · ${v.titre}`}
              aria-label={`Regarder la vidéo « ${v.titre} » avec le son, ${v.duree} secondes`}>
              <span className="ri-media">
                <img src={v.poster} alt="" width="720" height="1280" loading="lazy" decoding="async" />
                <video muted playsInline loop preload="none" aria-hidden="true" tabIndex={-1} />
              </span>
              <span className="ri-top">
                <span className="ri-chip"><em>{String(i + 1).padStart(2, '0')}</em>{v.angle}</span>
                <span className="ri-mute" aria-hidden="true"><SoundOffIc /></span>
              </span>
              <span className="ri-play" aria-hidden="true"><PlayIc /></span>
              <span className="ri-bot">
                <b>{v.titre}</b>
                <span className="ri-dur">{mmss(v.duree)}</span>
              </span>
              <i className="ri-prog" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div className="ri-dots" aria-hidden="true">
        {items.map((v) => <i key={v.id} />)}
      </div>
    </div>
  )
}

function Videos() {
  return (
    <section className="sec wrap ri-vids" id="videos" aria-labelledby="ri-vid-t">
      <div className="c">
        <div className="chead" data-r>
          <div className="l">
            <span className="nb"><b>{VIDEOS.length} publicités</b>Emara Estates</span>
            <h2 className="h2" id="ri-vid-t">Un angle par vidéo, <span className="it">un seul but</span>.</h2>
          </div>
          <p className="ri-hint">Touchez ou cliquez une vidéo pour l'écouter avec le son.</p>
        </div>
        <Rail items={VIDEOS} label="Publicités Emara Estates" />
        {AUTRES_VIDEOS.length ? (
          <div className="ri-more">
            <div className="ri-more-h" data-r>
              <h3>Autres films immobiliers</h3>
              <p>Hors campagne Emara : d'autres clients, sans lien avec les chiffres ci-dessus.</p>
            </div>
            <Rail items={AUTRES_VIDEOS} label="Autres films immobiliers" />
          </div>
        ) : null}
      </div>
      <dialog className="vdlg ri-dlg" id="ri-dlg" aria-label="Lecture de la vidéo">
        <video controls playsInline preload="none" />
        <button type="button" className="x" aria-label="Fermer"><CloseIc /></button>
        <p className="cap" />
      </dialog>
    </section>
  )
}

/* ---------- la méthode : une ligne en 3 vagues qui se dessine au défilement ---------- */
/* Crêtes à x = 200, 600 et 1000 sur 1200 : centres des 3 colonnes de texte. */
const WAVE = 'M0 232 C80 232 130 150 200 150 S330 218 400 218 S530 105 600 105 S730 192 800 192 S930 40 1000 40 S1130 120 1200 120'
const CRESTS = [[200, 150], [600, 105], [1000, 40]]

function Methode() {
  return (
    <section className="sec mist wrap ri-met" id="methode" aria-labelledby="ri-met-t">
      <div className="c">
        <div className="shead" data-r>
          <span className="nb"><b>Méthode</b>Juin → novembre 2026</span>
          <h2 className="h2" id="ri-met-t">Trois vagues, <SwashR>pas une seule pub</SwashR>.</h2>
        </div>
        <div className="ri-wave" id="ri-wave">
          <svg viewBox="0 0 1200 260" aria-hidden="true">
            <defs>
              <linearGradient id="riWaveG" x1="0" x2="1">
                <stop offset="0" stopColor="#E8491C" stopOpacity=".35" />
                <stop offset="1" stopColor="#E8491C" />
              </linearGradient>
            </defs>
            <path className="ri-wbase" d={WAVE} />
            <path className="ri-wline" d={WAVE} pathLength="1" stroke="url(#riWaveG)" />
          </svg>
          {CRESTS.map(([x, y], i) => (
            <span key={x} className="ri-crest" data-k={i} style={{ left: `${(x / 1200) * 100}%`, top: `${(y / 260) * 100}%` }} aria-hidden="true"><i /></span>
          ))}
        </div>
        <ol className="ri-steps">
          {VAGUES.map((w, i) => (
            <li key={w.n} className="ri-step" data-k={i} data-r={i * 90}>
              <span className="ri-wn">{w.n}{w.quand ? <em> · {w.quand}</em> : null}</span>
              <h3>{w.titre}</h3>
              <p>{w.texte}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default function ResultatsImmo() {
  return (
    <PageV3 seo={SEO} init={initResultatsImmo} className="ri">
      <Hero />
      <Videos />
      <Methode />
    </PageV3>
  )
}
