import { useEffect, useState } from 'react'
import { urlImagem } from '../../utils/campanhasUtils'
import './SeletorImagem.css'

const TIPOS_ACEITOS = ['image/jpeg', 'image/png', 'image/webp']
const TAMANHO_MAXIMO = 5 * 1024 * 1024

// Campo para escolher uma imagem do computador (opcional).
// - arquivo: File escolhido agora (ou null)
// - urlAtual: imagem que já está salva (ou '')
function SeletorImagem({
  id,
  rotulo = 'Imagem (opcional)',
  arquivo,
  urlAtual,
  onArquivo,
  onRemoverAtual,
  onErro,
}) {
  const [previa, setPrevia] = useState('')

  useEffect(() => {
    if (!arquivo) {
      setPrevia('')
      return undefined
    }

    const url = URL.createObjectURL(arquivo)
    setPrevia(url)

    return () => URL.revokeObjectURL(url)
  }, [arquivo])

  function aoEscolher(event) {
    const escolhido = event.target.files?.[0]
    event.target.value = ''

    if (!escolhido) return

    if (!TIPOS_ACEITOS.includes(escolhido.type)) {
      onErro?.('Use uma imagem JPG, PNG ou WebP.')
      return
    }

    if (escolhido.size > TAMANHO_MAXIMO) {
      onErro?.('A imagem deve ter até 5 MB.')
      return
    }

    onErro?.('')
    onArquivo(escolhido)
  }

  const imagemMostrada = previa || urlImagem(urlAtual)
  const temImagem = Boolean(arquivo || urlAtual)

  function remover() {
    if (arquivo) {
      onArquivo(null)
    } else {
      onRemoverAtual?.()
    }
  }

  return (
    <div className="seletor-imagem">
      <label htmlFor={id} className="seletor-imagem-rotulo">
        {rotulo}
      </label>

      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={aoEscolher}
      />

      <small className="seletor-imagem-dica">
        JPG, PNG ou WebP, até 5 MB.
      </small>

      {imagemMostrada && (
        <div className="seletor-imagem-previa">
          <img src={imagemMostrada} alt="Pré-visualização" />
        </div>
      )}

      {temImagem && (
        <button
          type="button"
          className="seletor-imagem-remover"
          onClick={remover}
        >
          Remover imagem
        </button>
      )}
    </div>
  )
}

export default SeletorImagem