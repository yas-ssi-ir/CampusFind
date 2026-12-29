import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownWideNarrow, ArrowRight, GraduationCap, SlidersHorizontal, X } from 'lucide-react'
import { useData } from '../services/outils'
import { Data, Vide } from '../components/Ui'
import FiltresAnnonces, { Criteres, Types } from '../components/FiltresAnnonces'
import BarreRecherche from '../components/BarreRecherche'
import CarteAnnonce from '../components/CarteAnnonce'
import casque from '../assets/casque.png'

const cles = ['q', 'type', 'categorieId', 'lieuId', 'date', 'statut']
function parametres(valeurs) {
  const params = new URLSearchParams()
  for (const cle of cles) {
    const valeur = valeurs[cle]?.trim().replace(/\s+/g, ' ')
    if (valeur) params.set(cle, valeur)
  }
  return params
}

function Bandeau({ texte, modifier, suggerer, ouvrir, ouvert, nombre, bouton }) {
  return (
    <div className="bandeau-annonces">
      <div className="decor-annonces" aria-hidden="true">
        <svg viewBox="0 0 320 200" fill="none">
          <path d="M0 90C93 111 68 2 35 43S209 250 338 96" stroke="#7878ec" strokeWidth="2" strokeDasharray="6 7" />
          <path fill="#ff9f48" d="M83 125q1 15 13 16q-12 1-13 16q-2-15-13-16q12-1 13-16Z" />
          <path fill="#4949ff" d="M274 8q1 14 12 15q-11 1-12 15q-2-14-12-15q11-1 12-15Z" />
        </svg>
        <img src={casque} alt="" />
      </div>
      <div className="ecole"><GraduationCap aria-hidden="true" />ENSA d’Oujda</div>
      <h1>Les annonces</h1>
      <div className="rechercher-annonces">
        <BarreRecherche value={texte} onChange={(e) => modifier(e.target.value)} onFocus={suggerer} autoComplete="off" />
        <button type="button" ref={bouton} className="ouvrir-filtres" onClick={ouvrir}
          aria-label="Filtres" aria-expanded={ouvert}>
          <SlidersHorizontal aria-hidden="true" /><span>Filtres</span>{nombre > 0 && <b>{nombre}</b>}
        </button>
      </div>
    </div>
  )
}

function Catalogue({ params, update, listes, viserBilan }) {
  const depart = Object.fromEntries(params)
  const [valeurs, changer] = useState(depart)
  const [mode, afficher] = useState('liste')
  const bouton = useRef(null)
  const bilan = useRef(null)
  const filtres = mode === 'filtres'
  const suggestions = mode === 'suggestions'
  const recherche = parametres(valeurs).toString()
  const [requete, demander] = useState(recherche)
  // Ne proposer que les réponses correspondant encore à la saisie en cours.
  useEffect(() => {
    if (requete === recherche) return
    const delai = setTimeout(() => demander(recherche), 250)
    return () => clearTimeout(delai)
  }, [recherche, requete])
  const reponse = useData('/annonces?' + requete, true)
  const source = requete === recherche ? reponse : {}
  const origine = '/annonces' + (recherche ? '?' + recherche : '')
  const total = source.data?.length
  const nombre = cles.slice(1).filter((cle) => depart[cle]).length

  useLayoutEffect(() => {
    if (viserBilan.current === params.toString() && bilan.current) {
      viserBilan.current = null
      bilan.current.focus()
    }
  }, [mode, params, viserBilan])

  function appliquer(nouveau) {
    const cible = parametres(nouveau)
    const modifie = params.toString() !== cible.toString()
    viserBilan.current = modifie || mode !== 'liste' ? cible.toString() : null
    changer(Object.fromEntries(cible))
    afficher('liste')
    if (modifie) update(cible)
  }
  function fermer() {
    if (filtres) bouton.current.focus()
    else bouton.current.form.elements.namedItem('q').focus()
    changer(depart)
    afficher('liste')
  }
  function clavier(e) {
    if (e.key !== 'Escape' || mode === 'liste') return
    e.preventDefault()
    fermer()
  }
  function cartes(liste) {
    return liste.map((a) => (
      <CarteAnnonce key={a.id} a={a} origine={origine} suggestion={suggestions} />
    ))
  }

  return (
    <div className="annonces" onKeyDown={clavier}>
      <form role="search" onSubmit={(e) => { e.preventDefault(); appliquer(valeurs) }}>
        <Bandeau texte={valeurs.q || ''} bouton={bouton} nombre={nombre} ouvert={filtres}
          suggerer={() => { if (!filtres) afficher('suggestions') }}
          modifier={(q) => { changer({ ...valeurs, q }); if (!filtres) afficher('suggestions') }}
          ouvrir={() => filtres ? fermer() : afficher('filtres')} />
        {filtres && <FiltresAnnonces {...{ valeurs, changer, listes, source, fermer }} />}
        {suggestions && (
          <section className="suggestions" aria-live="polite">
            <div className="encadrement">
              <h2>{valeurs.q?.trim() ? 'Suggestions' : 'Annonces récentes'}</h2>
              <button type="button" aria-label="Fermer les suggestions" onClick={fermer}><X /></button>
            </div>
            <Data source={source}>
              {(liste) => liste.length ? (
                <>
                  {cartes(liste.slice(0, 3))}
                  <button type="submit" className="link">Voir les résultats <ArrowRight aria-hidden="true" /></button>
                </>
              ) : <p role="status">Aucune correspondance. Essayez un autre nom ou un lieu.</p>}
            </Data>
          </section>
        )}
      </form>
      {mode === 'liste' && (
        <section>
          <div className="bilan">
            <h2 ref={bilan} tabIndex={-1} aria-live="polite">
              {total == null ? 'Annonces' : total + (depart.q ? ' résultat' : ' annonce') + (total > 1 ? 's' : '')}
            </h2>
            <Types valeur={depart.type} changer={(type) => appliquer({ ...depart, type })} />
          </div>
          <Criteres valeurs={depart} listes={listes} appliquer={appliquer} />
          <Data source={source}>
            {(liste) => liste.length ? (
              <>
                <div className="liste-annonces">{cartes(liste)}</div>
                <p className="ordre"><ArrowDownWideNarrow aria-hidden="true" />Plus récentes d’abord</p>
              </>
            ) : (
              <Vide>{params.size ? 'Aucune annonce trouvée. Essayez un autre mot ou retirez un filtre.'
                : 'Aucune annonce pour le moment.'}</Vide>
            )}
          </Data>
        </section>
      )}
    </div>
  )
}

export default function Annonces() {
  const [params, update] = useSearchParams()
  // Le catalogue est recréé quand les paramètres changent. Conserver la cible du clavier.
  const viserBilan = useRef(null)
  const listes = { categorieId: useData('/categories'), lieuId: useData('/lieux') }
  return (
    <div className="cadre-site">
      <Catalogue key={params.toString()} params={params} update={update} listes={listes} viserBilan={viserBilan} />
    </div>
  )
}
