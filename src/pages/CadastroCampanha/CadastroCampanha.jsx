
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'

const campanhaInicial = {
  titulo: '',
  descricao: '',
  tipoCampanha: 'APADRINHAMENTO_NATAL',
  tipoParticipacao: 'AMBOS',
  modalidade: 'CONTINUA',
  dataInicio: '',
  dataFim: '',
  prazoParticipacao: '',
  tipoLocal: 'ENDERECO_SEDE',
  localCidade: '',
  localEstado: '',
  localBairro: '',
  localRua: '',
  localNumero: '',
  localComplemento: '',
  imagemUrl: '',
}

function CadastroCampanha() {
  const navigate = useNavigate()

  const [dados, setDados] = useState(campanhaInicial)
  const [atividades, setAtividades] = useState([])
  const [programacoes, setProgramacoes] = useState([])
  const [cartinhas, setCartinhas] = useState([])

  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [carregando, setCarregando] = useState(false)

  const ongId = localStorage.getItem('ongId')

  function atualizarCampo(event) {
    const { name, value } = event.target

    setDados((anterior) => ({
      ...anterior,
      [name]: value,
    }))
  }

  function adicionarAtividade() {
    setAtividades((anterior) => [
      ...anterior,
      { titulo: '', descricao: '' },
    ])
  }

  function atualizarAtividade(index, campo, valor) {
    setAtividades((anterior) =>
      anterior.map((atividade, i) =>
        i === index ? { ...atividade, [campo]: valor } : atividade
      )
    )
  }

  function removerAtividade(index) {
    setAtividades((anterior) =>
      anterior.filter((_, i) => i !== index)
    )
  }

  function adicionarProgramacao() {
    setProgramacoes((anterior) => [
      ...anterior,
      {
        dataEvento: '',
        horarioInicio: '',
        horarioFim: '',
      },
    ])
  }

  function atualizarProgramacao(index, campo, valor) {
    setProgramacoes((anterior) =>
      anterior.map((programacao, i) =>
        i === index
          ? { ...programacao, [campo]: valor }
          : programacao
      )
    )
  }

  function removerProgramacao(index) {
    setProgramacoes((anterior) =>
      anterior.filter((_, i) => i !== index)
    )
  }

  function adicionarCartinha() {
    setCartinhas((anterior) => [
      ...anterior,
      {
        titulo: '',
        mensagem: '',
        sugestaoPresente: '',
      },
    ])
  }

  function atualizarCartinha(index, campo, valor) {
    setCartinhas((anterior) =>
      anterior.map((cartinha, i) =>
        i === index
          ? { ...cartinha, [campo]: valor }
          : cartinha
      )
    )
  }

  function removerCartinha(index) {
    setCartinhas((anterior) =>
      anterior.filter((_, i) => i !== index)
    )
  }

  function montarPayload() {
    return {
      titulo: dados.titulo.trim(),
      descricao: dados.descricao.trim(),

      tipoCampanha: dados.tipoCampanha,
      tipoParticipacao: dados.tipoParticipacao,
      modalidade: dados.modalidade,

      dataInicio:
        dados.modalidade === 'CONTINUA'
          ? null
          : dados.dataInicio || null,

      dataFim:
        dados.modalidade === 'CONTINUA'
          ? null
          : dados.dataFim || null,

      prazoParticipacao:
        dados.prazoParticipacao
          ? `${dados.prazoParticipacao}:00`
          : null,

      tipoLocal: dados.tipoLocal,

      localCidade:
        dados.tipoLocal === 'OUTRO_ENDERECO'
          ? dados.localCidade.trim()
          : null,

      localEstado:
        dados.tipoLocal === 'OUTRO_ENDERECO'
          ? dados.localEstado.trim().toUpperCase()
          : null,

      localBairro:
        dados.tipoLocal === 'OUTRO_ENDERECO'
          ? dados.localBairro.trim()
          : null,

      localRua:
        dados.tipoLocal === 'OUTRO_ENDERECO'
          ? dados.localRua.trim()
          : null,

      localNumero:
        dados.tipoLocal === 'OUTRO_ENDERECO'
          ? dados.localNumero.trim()
          : null,

      localComplemento:
        dados.tipoLocal === 'OUTRO_ENDERECO'
          ? dados.localComplemento.trim() || null
          : null,

      imagemUrl: dados.imagemUrl.trim() || null,

      atividadesVoluntarias:
        dados.tipoParticipacao !== 'DOACAO'
          ? atividades
              .filter((item) => item.titulo.trim())
              .map((item) => ({
                titulo: item.titulo.trim(),
                descricao: item.descricao.trim(),
              }))
          : [],

      programacoes:
        dados.modalidade !== 'CONTINUA'
          ? programacoes.map((item) => ({
              dataEvento: item.dataEvento || null,
              horarioInicio: item.horarioInicio
                ? `${item.horarioInicio}:00`
                : null,
              horarioFim: item.horarioFim
                ? `${item.horarioFim}:00`
                : null,
            }))
          : [],

      cartinhas:
        dados.tipoCampanha === 'APADRINHAMENTO_NATAL'
          ? cartinhas
              .filter((item) => item.titulo.trim())
              .map((item) => ({
                titulo: item.titulo.trim(),
                mensagem: item.mensagem.trim(),
                sugestaoPresente: item.sugestaoPresente.trim(),
              }))
          : [],
    }
  }

  async function cadastrarCampanha(event) {
    event.preventDefault()

    setErro('')
    setSucesso('')

    if (!ongId) {
      setErro(
        'Não encontramos a ONG vinculada ao seu login. Entre novamente na sua conta.'
      )
      return
    }

    if (!dados.titulo.trim() || !dados.descricao.trim()) {
      setErro('Preencha o título e a descrição da campanha.')
      return
    }

    if (
      dados.modalidade !== 'CONTINUA' &&
      (!dados.dataInicio || !dados.dataFim)
    ) {
      setErro('Informe as datas de início e término do evento.')
      return
    }

    if (
      dados.modalidade !== 'CONTINUA' &&
      dados.dataInicio > dados.dataFim
    ) {
      setErro('A data de término não pode ser anterior à data de início.')
      return
    }

    if (dados.tipoLocal === 'OUTRO_ENDERECO') {
      const enderecoIncompleto =
        !dados.localCidade.trim() ||
        !dados.localEstado.trim() ||
        !dados.localBairro.trim() ||
        !dados.localRua.trim() ||
        !dados.localNumero.trim()

      if (enderecoIncompleto) {
        setErro('Preencha os dados do endereço da campanha.')
        return
      }
    }

    if (
      dados.modalidade !== 'CONTINUA' &&
      programacoes.length === 0
    ) {
      setErro('Adicione pelo menos uma programação para o evento.')
      return
    }

    if (dados.modalidade !== 'CONTINUA') {
      const programacaoIncompleta = programacoes.some(
        (item) =>
          !item.dataEvento ||
          !item.horarioInicio ||
          !item.horarioFim
      )

      if (programacaoIncompleta) {
        setErro('Preencha todos os campos das programações.')
        return
      }

      const programacaoInvalida = programacoes.some(
        (item) => item.horarioInicio >= item.horarioFim
      )

      if (programacaoInvalida) {
        setErro('O horário de término deve ser posterior ao início.')
        return
      }
    }

    const payload = montarPayload()

    // Diagnóstico: mostrar o JSON completo antes da requisição.
    console.log('========== PAYLOAD COMPLETO ==========')
    console.log(JSON.stringify(payload, null, 2))
    console.log('ONG ID:', ongId)
    console.log('======================================')

    try {
      setCarregando(true)

      const resposta = await api.post(
        `/campanhas/ong/${ongId}`,
        payload
      )

      console.log('Campanha cadastrada:', resposta.data)

      setSucesso('Campanha cadastrada com sucesso!')

      setTimeout(() => {
        navigate('/campanhas')
      }, 1200)

    } catch (error) {
      console.error('Erro ao cadastrar campanha:', error)
      console.error('Status HTTP:', error.response?.status)

      console.error(
        'Resposta do backend:',
        JSON.stringify(error.response?.data, null, 2)
      )

      console.error(
        'Payload enviado:',
        JSON.stringify(payload, null, 2)
      )

      const respostaBackend = error.response?.data

      let mensagemErro = 'Não foi possível cadastrar a campanha.'

      if (typeof respostaBackend === 'string') {
        mensagemErro = respostaBackend
      } else if (respostaBackend) {
        mensagemErro =
          respostaBackend.message ||
          respostaBackend.erro ||
          respostaBackend.error ||
          JSON.stringify(respostaBackend)
      }

      setErro(
        `Erro ${error.response?.status || ''}: ${mensagemErro}`
      )

    } finally {
      setCarregando(false)
    }
  }

  return (
    <main>
      <h1>Cadastrar campanha</h1>
      <p>Preencha as informações para divulgar uma nova campanha.</p>

      <form onSubmit={cadastrarCampanha}>
        <section>
          <h2>Informações da campanha</h2>

          <label htmlFor="titulo">Título</label>
          <input
            id="titulo"
            name="titulo"
            value={dados.titulo}
            onChange={atualizarCampo}
            required
          />

          <label htmlFor="descricao">Descrição</label>
          <textarea
            id="descricao"
            name="descricao"
            value={dados.descricao}
            onChange={atualizarCampo}
            required
          />

          <label htmlFor="tipoCampanha">Tipo de campanha</label>
          <select
            id="tipoCampanha"
            name="tipoCampanha"
            value={dados.tipoCampanha}
            onChange={atualizarCampo}
            required
          >
            <option value="APADRINHAMENTO_NATAL">Apadrinhamento de Natal</option>
            <option value="QUENTINHAS_SOLIDARIAS">Quentinhas solidárias</option>
            <option value="ARRECADACAO_ROUPAS">Arrecadação de roupas</option>
            <option value="ARRECADACAO_ALIMENTOS">Arrecadação de alimentos</option>
            <option value="CAMPANHA_DOACOES">Campanha de doações</option>
            <option value="OUTRAS_ACOES_SOCIAIS">Outras ações sociais</option>
          </select>

          <label htmlFor="tipoParticipacao">Como as pessoas podem participar?</label>
          <select
            id="tipoParticipacao"
            name="tipoParticipacao"
            value={dados.tipoParticipacao}
            onChange={atualizarCampo}
            required
          >
            <option value="DOACAO">Doação</option>
            <option value="VOLUNTARIADO">Voluntariado</option>
            <option value="AMBOS">Doação e voluntariado</option>
          </select>

          <label htmlFor="imagemUrl">URL da imagem (opcional)</label>
          <input
            id="imagemUrl"
            name="imagemUrl"
            type="url"
            value={dados.imagemUrl}
            onChange={atualizarCampo}
            placeholder="https://..."
          />
        </section>

        <section>
          <h2>Modalidade e datas</h2>

          <label htmlFor="modalidade">Modalidade</label>
          <select
            id="modalidade"
            name="modalidade"
            value={dados.modalidade}
            onChange={(event) => {
              atualizarCampo(event)
              setProgramacoes([])
            }}
          >
            <option value="CONTINUA">Campanha contínua</option>
            <option value="EVENTO_UM_DIA">Evento de um dia</option>
            <option value="EVENTO_VARIOS_DIAS">Evento de vários dias</option>
          </select>

          {dados.modalidade !== 'CONTINUA' && (
            <>
              <label htmlFor="dataInicio">Data de início</label>
              <input
                id="dataInicio"
                name="dataInicio"
                type="date"
                value={dados.dataInicio}
                onChange={atualizarCampo}
                required
              />

              <label htmlFor="dataFim">Data de término</label>
              <input
                id="dataFim"
                name="dataFim"
                type="date"
                value={dados.dataFim}
                onChange={atualizarCampo}
                required
              />
            </>
          )}

          <label htmlFor="prazoParticipacao">
            Prazo para participar (opcional)
          </label>
          <input
            id="prazoParticipacao"
            name="prazoParticipacao"
            type="datetime-local"
            value={dados.prazoParticipacao}
            onChange={atualizarCampo}
          />
        </section>

        {dados.modalidade !== 'CONTINUA' && (
          <section>
            <h2>Programação do evento</h2>

            {programacoes.map((programacao, index) => (
              <div key={index}>
                <h3>Programação {index + 1}</h3>

                <label>Data</label>
                <input
                  type="date"
                  value={programacao.dataEvento}
                  onChange={(event) =>
                    atualizarProgramacao(
                      index,
                      'dataEvento',
                      event.target.value
                    )
                  }
                  required
                />

                <label>Horário de início</label>
                <input
                  type="time"
                  value={programacao.horarioInicio}
                  onChange={(event) =>
                    atualizarProgramacao(
                      index,
                      'horarioInicio',
                      event.target.value
                    )
                  }
                  required
                />

                <label>Horário de término</label>
                <input
                  type="time"
                  value={programacao.horarioFim}
                  onChange={(event) =>
                    atualizarProgramacao(
                      index,
                      'horarioFim',
                      event.target.value
                    )
                  }
                  required
                />

                <button
                  type="button"
                  onClick={() => removerProgramacao(index)}
                >
                  Remover programação
                </button>
              </div>
            ))}

            <button type="button" onClick={adicionarProgramacao}>
              + Adicionar programação
            </button>
          </section>
        )}

        <section>
          <h2>Local da campanha</h2>

          <label htmlFor="tipoLocal">Onde acontecerá?</label>
          <select
            id="tipoLocal"
            name="tipoLocal"
            value={dados.tipoLocal}
            onChange={atualizarCampo}
          >
            <option value="ENDERECO_SEDE">Endereço da sede da ONG</option>
            <option value="OUTRO_ENDERECO">Outro endereço</option>
            <option value="WHATSAPP">Contato pelo WhatsApp</option>
          </select>

          {dados.tipoLocal === 'OUTRO_ENDERECO' && (
            <>
              <label htmlFor="localCidade">Cidade</label>
              <input
                id="localCidade"
                name="localCidade"
                value={dados.localCidade}
                onChange={atualizarCampo}
                required
              />

              <label htmlFor="localEstado">Estado (UF)</label>
              <input
                id="localEstado"
                name="localEstado"
                maxLength={2}
                value={dados.localEstado}
                onChange={atualizarCampo}
                required
              />

              <label htmlFor="localBairro">Bairro</label>
              <input
                id="localBairro"
                name="localBairro"
                value={dados.localBairro}
                onChange={atualizarCampo}
                required
              />

              <label htmlFor="localRua">Rua</label>
              <input
                id="localRua"
                name="localRua"
                value={dados.localRua}
                onChange={atualizarCampo}
                required
              />

              <label htmlFor="localNumero">Número</label>
              <input
                id="localNumero"
                name="localNumero"
                value={dados.localNumero}
                onChange={atualizarCampo}
                required
              />

              <label htmlFor="localComplemento">Complemento</label>
              <input
                id="localComplemento"
                name="localComplemento"
                value={dados.localComplemento}
                onChange={atualizarCampo}
              />
            </>
          )}
        </section>

        {dados.tipoParticipacao !== 'DOACAO' && (
          <section>
            <h2>Atividades voluntárias</h2>
            <p>
              Cadastre as atividades em que os voluntários poderão ajudar.
            </p>

            {atividades.map((atividade, index) => (
              <div key={index}>
                <h3>Atividade {index + 1}</h3>

                <label>Título</label>
                <input
                  value={atividade.titulo}
                  onChange={(event) =>
                    atualizarAtividade(
                      index,
                      'titulo',
                      event.target.value
                    )
                  }
                />

                <label>Descrição</label>
                <textarea
                  value={atividade.descricao}
                  onChange={(event) =>
                    atualizarAtividade(
                      index,
                      'descricao',
                      event.target.value
                    )
                  }
                />

                <button
                  type="button"
                  onClick={() => removerAtividade(index)}
                >
                  Remover atividade
                </button>
              </div>
            ))}

            <button type="button" onClick={adicionarAtividade}>
              + Adicionar atividade
            </button>
          </section>
        )}

        {dados.tipoCampanha === 'APADRINHAMENTO_NATAL' && (
          <section>
            <h2>Cartinhas de Natal</h2>
            <p>Adicione as cartinhas que poderão ser apadrinhadas.</p>

            {cartinhas.map((cartinha, index) => (
              <div key={index}>
                <h3>Cartinha {index + 1}</h3>

                <label>Título</label>
                <input
                  value={cartinha.titulo}
                  onChange={(event) =>
                    atualizarCartinha(
                      index,
                      'titulo',
                      event.target.value
                    )
                  }
                />

                <label>Mensagem</label>
                <textarea
                  value={cartinha.mensagem}
                  onChange={(event) =>
                    atualizarCartinha(
                      index,
                      'mensagem',
                      event.target.value
                    )
                  }
                />

                <label>Sugestão de presente</label>
                <input
                  value={cartinha.sugestaoPresente}
                  onChange={(event) =>
                    atualizarCartinha(
                      index,
                      'sugestaoPresente',
                      event.target.value
                    )
                  }
                />

                <button
                  type="button"
                  onClick={() => removerCartinha(index)}
                >
                  Remover cartinha
                </button>
              </div>
            ))}

            <button type="button" onClick={adicionarCartinha}>
              + Adicionar cartinha
            </button>
          </section>
        )}

        {erro && <p role="alert">{erro}</p>}
        {sucesso && <p role="status">{sucesso}</p>}

        <button type="submit" disabled={carregando}>
          {carregando ? 'Cadastrando...' : 'Cadastrar campanha'}
        </button>
      </form>
    </main>
  )
}

export default CadastroCampanha
