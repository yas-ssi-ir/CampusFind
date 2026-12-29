import { Link } from 'react-router-dom'
import { ArrowRight, Download, LockKeyhole } from 'lucide-react'
import { Notice } from './Ui'
import { LienAnnonce, Statut } from './FicheEspace'
import { date, useEnvoi } from '../services/outils'
import http from '../services/http'

const extensions = { 'application/pdf': 'pdf', 'image/jpeg': 'jpeg', 'image/png': 'png' }

function Preuve({ id }) {
  const { send, busy, error } = useEnvoi()
  async function telecharger() {
    let fichier
    try {
      const response = await http.get('/reclamations/' + id + '/preuve', { responseType: 'blob' })
      fichier = response.data
    } catch (e) {
      if (e.response?.status === 403) throw new Error('Vous ne pouvez pas consulter cette preuve.')
      if (e.response?.status === 404) throw new Error('Cette preuve est introuvable.')
      throw e
    }
    const extension = extensions[fichier.type]
    if (!extension || !fichier.size) throw new Error('La preuve reçue est vide ou illisible.')
    const lien = document.createElement('a')
    const url = URL.createObjectURL(fichier)
    try {
      lien.href = url
      lien.download = 'preuve.' + extension
      lien.click()
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
  }
  return (
    <>
      <button className="link mt-2" type="button" disabled={busy} onClick={() => send(telecharger)}>
        <Download size={16} />
        {busy ? 'Téléchargement…' : 'Télécharger la preuve'}
      </button>
      <Notice error={error} />
    </>
  )
}

export default function Demande({ r, recue = false, children, terminee }) {
  return (
    <article className="bloc-espace demande">
      {recue ? (
        <div className="ligne">
          <h3><span aria-hidden="true">{r.demandeur.charAt(0)}</span>{r.demandeur}</h3>
          <Statut code={r.statut} />
        </div>
      ) : <LienAnnonce id={r.annonceId}>Voir l’annonce <ArrowRight aria-hidden="true" /></LienAnnonce>}
      <small>Demande du {date(r.createdAt, true)}</small>
      <p className="description">{r.message}</p>
      <div className="secret">
        <strong><LockKeyhole aria-hidden="true" />Signe distinctif privé</strong>
        <div>{r.justification}</div>
        {r.preuve && <Preuve id={r.id} />}
        {!r.preuve && <small>Aucun justificatif joint</small>}
      </div>
      {recue && r.statut === 'ACCEPTEE' && !terminee && (
        <Link to="/restitutions">Voir les rendez-vous <ArrowRight aria-hidden="true" /></Link>
      )}
      {children}
    </article>
  )
}
