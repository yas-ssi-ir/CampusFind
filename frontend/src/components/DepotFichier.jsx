import { useState, useEffect } from 'react'
import { CloudUpload, Paperclip } from 'lucide-react'
export default function DepotFichier({ prive = false, error }) {
  const [file, setFile] = useState()
  const [src, setSrc] = useState()
  const name = prive ? 'preuve' : 'photo'
  useEffect(() => {
    if (file?.type.startsWith('image/')) {
      const url = URL.createObjectURL(file)
      setSrc(url)
      return () => URL.revokeObjectURL(url)
    }
    setSrc(null)
  }, [file])
  return (
    <div className="champ wide">
      <label htmlFor={name}>
        {prive ? 'Preuve privée' : 'Photo de l’objet'} <small>(facultatif)</small>
      </label>
      <div className="upload">
        {src ? <img src={src} alt="Aperçu du fichier" /> : file ? <Paperclip /> : <CloudUpload />}
        <div>
          <strong>{file?.name || 'Choisir un fichier'}</strong>
          <small>JPEG, PNG{prive ? ' ou PDF' : ''} · 5 Mo par défaut</small>
        </div>
        <input
          type="file"
          name={name}
          id={name}
          aria-describedby={name + '-detail'}
          aria-invalid={!!error?.fields?.[name]}
          accept={'image/png,image/jpeg' + (prive ? ',application/pdf' : '')}
          onChange={(e) => setFile(e.target.files[0])}
        />
      </div>
      {file && (
        <button
          className="link"
          type="button"
          onClick={() => {
            document.getElementById(name).value = ''
            setFile(null)
          }}
        >
          Retirer le fichier
        </button>
      )}
      <small id={name + '-detail'} className="err">
        {error?.fields?.[name]}
      </small>
    </div>
  )
}
