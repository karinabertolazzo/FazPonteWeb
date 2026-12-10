import { useEffect } from 'react'
import './ModalConfirmacao.css'

function ModalConfirmacao({
  aberto,
  titulo,
  mensagem,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  perigo = false,
  carregando = false,
  onConfirmar,
  onCancelar,
}) {

  useEffect(() => {
    if (!aberto) return

    function aoTeclar(event) {
      if (event.key === 'Escape' && !carregando) onCancelar()
    }

    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [aberto, carregando, onCancelar])

  if (!aberto) return null

  return (
    <div
      className="modal-conf-fundo"
      onClick={() => !carregando && onCancelar()}
    >
      <div
        className="modal-conf-caixa"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-conf-titulo"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id="modal-conf-titulo">{titulo}</h3>
        <p>{mensagem}</p>

        <div className="modal-conf-botoes">
          <button
            type="button"
            className="modal-conf-cancelar"
            onClick={onCancelar}
            disabled={carregando}
          >
            {textoCancelar}
          </button>

          <button
            type="button"
            className={`modal-conf-confirmar ${perigo ? 'is-perigo' : ''}`}
            onClick={onConfirmar}
            disabled={carregando}
          >
            {carregando ? 'Aguarde...' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ModalConfirmacao