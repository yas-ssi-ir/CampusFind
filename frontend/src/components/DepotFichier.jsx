import { useState, useEffect, useRef } from 'react'
import { CloudUpload, FileText, Image, Paperclip, Trash2 } from 'lucide-react'

export default function DepotFichier({ prive = false, error, corriger }) {
  const [file, setFile] = useState()
  const [src, setSrc] = useState()
  const input = useRef(null)
  const name = prive ? 'preuve' : 'photo'
  const erreur = error?.fields?.[name]
  useEffect(() => {
    if (file && ['image/jpeg', 'image/png'].includes(file.type)) {
      const url = URL.createObjectURL(file)
      setSrc(url)
      return () => URL.revokeObjectURL(url)
    }
    setSrc(null)
  }, [file])

  function retirer() {
    input.current.value = ''
    corriger(name)
    setFile(null)
    input.current.focus()
  }

  return (
    <div className="champ">
      <label htmlFor={name}>
        {prive
          ? <><Paperclip aria-hidden="true" />Justificatif privé <small>(facultatif)</small></>
          : <><Image aria-hidden="true" />Photo de l’objet <small>(facultative)</small></>}
      </label>
      <div className={'upload' + (file ? ' choisi' : '')}>
        {src ? <img src={src} alt="" /> : file ? <FileText aria-hidden="true" /> : <CloudUpload aria-hidden="true" />}
        <div>
          <strong>{file?.name || (prive ? 'Joindre un justificatif' : 'Ajouter une photo')}</strong>
          <small id={name + '-formats'}>
            {prive ? 'JPG, PNG ou PDF' : 'JPG ou PNG'} · 5 Mo max.
          </small>
        </div>
        <input
          ref={input}
          type="file"
          name={name}
          id={name}
          aria-describedby={name + '-formats ' + name + '-detail'}
          aria-invalid={!!erreur}
          accept={'image/png,image/jpeg' + (prive ? ',application/pdf' : '')}
          onChange={(e) => setFile(e.target.files[0])}
        />
        {file && (
          <button type="button" aria-label="Retirer le fichier" onClick={retirer}>
            <Trash2 aria-hidden="true" />
          </button>
        )}
      </div>
      <small id={name + '-detail'} className="err">{erreur}</small>
    </div>
  )
}
