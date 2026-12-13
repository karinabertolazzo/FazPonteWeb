import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import api from '../../services/api'
import './MapaOngs.css'

const CENTRO_PADRAO = [-22.9, -43.2]

function distanciaKm(a, b) {
  const raio = 6371
  const paraRad = (graus) => (graus * Math.PI) / 180
  const dLat = paraRad(b[0] - a[0])
  const dLng = paraRad(b[1] - a[1])
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(paraRad(a[0])) * Math.cos(paraRad(b[0])) * Math.sin(dLng / 2) ** 2

  return 2 * raio * Math.asin(Math.sqrt(h))
}

function formatarDistancia(km) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
}

function montarEndereco(ong) {
  const rua = [ong.rua, ong.numero].filter(Boolean).join(', ')
  const cidade = [ong.cidade, ong.estado].filter(Boolean).join('/')

  return [rua, ong.bairro, cidade].filter(Boolean).join(' - ')
}

function linkWhatsapp(numero) {
  const digitos = String(numero || '').replace(/\D/g, '')

  if (digitos.length < 10) return null

  return `https://wa.me/${digitos.startsWith('55') ? digitos : `55${digitos}`}`
}

function resumir(texto, limite = 130) {
  if (!texto) return ''

  return texto.length > limite ? `${texto.slice(0, limite).trim()}...` : texto
}

function AjustarVista({ pontos, posicao }) {
  const mapa = useMap()

  useEffect(() => {
    if (posicao) {
      mapa.flyTo(posicao, 13)
    } else if (pontos.length === 1) {
      mapa.setView(pontos[0], 14)
    } else if (pontos.length > 1) {
      mapa.fitBounds(pontos, { padding: [40, 40], maxZoom: 14 })
    }
  }, [mapa, pontos, posicao])

  return null
}

async function localizarPorIp() {
  const fontes = [
    async () => {
      const resposta = await fetch('https://ipwho.is/', {
        signal: AbortSignal.timeout(6000),
      })
      const dados = await resposta.json()

      if (!dados.success) throw new Error('Sem resultado')

      return [Number(dados.latitude), Number(dados.longitude)]
    },
    async () => {
      const resposta = await fetch('https://get.geojs.io/v1/ip/geo.json', {
        signal: AbortSignal.timeout(6000),
      })
      const dados = await resposta.json()

      return [Number(dados.latitude), Number(dados.longitude)]
    },
  ]

  for (const buscar of fontes) {
    try {
      const ponto = await buscar()

      if (!Number.isNaN(ponto[0]) && !Number.isNaN(ponto[1])) {
        return ponto
      }
    } catch {
      // Tenta a próxima fonte.
    }
  }

  return null
}

function MapaOngs({ comTitulo = true }) {
  const [ongs, setOngs] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [posicao, setPosicao] = useState(null)
  const [statusLocal, setStatusLocal] = useState('')
  const [mensagemLocal, setMensagemLocal] = useState('')
  const [cep, setCep] = useState('')
  const [buscandoCep, setBuscandoCep] = useState(false)
  const [erroCep, setErroCep] = useState('')

  useEffect(() => {
    let ativo = true

    api
      .get('/ongs')
      .then((resposta) => {
        if (ativo) setOngs(Array.isArray(resposta.data) ? resposta.data : [])
      })
      .catch(() => {
        if (ativo) setErro('Não foi possível carregar o mapa das ONGs agora.')
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [])

  const ongsNoMapa = useMemo(() => {
    const comCoordenadas = ongs
      .filter((ong) => ong.latitude != null && ong.longitude != null)
      .map((ong) => ({
        ...ong,
        ponto: [Number(ong.latitude), Number(ong.longitude)],
      }))
      .filter((ong) => !Number.isNaN(ong.ponto[0]) && !Number.isNaN(ong.ponto[1]))

    const grupos = new Map()

    comCoordenadas.forEach((ong) => {
      const chave = `${ong.ponto[0].toFixed(4)},${ong.ponto[1].toFixed(4)}`

      if (!grupos.has(chave)) grupos.set(chave, [])
      grupos.get(chave).push(ong)
    })

    const resultado = []

    grupos.forEach((grupo) => {
      if (grupo.length === 1) {
        resultado.push(grupo[0])
        return
      }

      const raio = 0.0007

      grupo.forEach((ong, indice) => {
        const angulo = (2 * Math.PI * indice) / grupo.length

        resultado.push({
          ...ong,
          ponto: [
            ong.ponto[0] + raio * Math.sin(angulo),
            ong.ponto[1] + raio * Math.cos(angulo),
          ],
        })
      })
    })

    return resultado
  }, [ongs])

  const pontos = useMemo(() => ongsNoMapa.map((ong) => ong.ponto), [ongsNoMapa])

  const maisProximas = useMemo(() => {
    if (!posicao) return []

    return ongsNoMapa
      .map((ong) => ({ ...ong, distancia: distanciaKm(posicao, ong.ponto) }))
      .sort((a, b) => a.distancia - b.distancia)
      .slice(0, 4)
  }, [ongsNoMapa, posicao])

  const usarLocalizacaoAproximada = useCallback(async () => {
    const ponto = await localizarPorIp()

    if (ponto) {
      setPosicao(ponto)
      setStatusLocal('aproximada')
      setMensagemLocal(
        'Mostrando uma localização aproximada, baseada na sua conexão. Para mais precisão, informe seu CEP.'
      )
    } else {
      setStatusLocal('falhou')
      setMensagemLocal(
        'Não conseguimos descobrir sua localização automaticamente. Informe seu CEP abaixo.'
      )
    }
  }, [])

  const pedirLocalizacao = useCallback(() => {
    setStatusLocal('buscando')
    setMensagemLocal('')

    if (!navigator.geolocation) {
      usarLocalizacaoAproximada()
      return
    }

    navigator.geolocation.getCurrentPosition(
      (resultado) => {
        setPosicao([resultado.coords.latitude, resultado.coords.longitude])
        setStatusLocal('ok')
        setMensagemLocal('')
      },
      (erroGeo) => {
        console.warn('Geolocalização falhou:', erroGeo.code, erroGeo.message)
        usarLocalizacaoAproximada()
      },
      { timeout: 15000, maximumAge: 300000 }
    )
  }, [usarLocalizacaoAproximada])

  async function localizarPorCep(event) {
    event.preventDefault()

    const digitos = cep.replace(/\D/g, '')

    if (digitos.length !== 8) {
      setErroCep('Digite um CEP com 8 números.')
      return
    }

    setBuscandoCep(true)
    setErroCep('')

    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${digitos}/json/`)

      if (!resposta.ok) throw new Error('Falha na consulta do CEP')

      const endereco = await resposta.json()

      if (endereco.erro) {
        setErroCep('CEP não encontrado. Confira os números.')
        return
      }

      const consultas = [
        [endereco.logradouro, endereco.bairro, endereco.localidade, endereco.uf, 'Brasil'],
        [endereco.bairro, endereco.localidade, endereco.uf, 'Brasil'],
        [endereco.localidade, endereco.uf, 'Brasil'],
      ].map((partes) => partes.filter(Boolean).join(', '))

      for (const consulta of consultas) {
        const busca = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=br&q=${encodeURIComponent(consulta)}`
        )

        if (busca.ok) {
          const achados = await busca.json()

          if (achados.length > 0) {
            setPosicao([Number(achados[0].lat), Number(achados[0].lon)])
            setStatusLocal('ok')
            setMensagemLocal('')
            return
          }
        }

        await new Promise((resolver) => setTimeout(resolver, 1100))
      }

      setErroCep('Não encontramos esse CEP no mapa. Tente outro.')
    } catch {
      setErroCep('Não foi possível consultar o CEP agora. Tente de novo.')
    } finally {
      setBuscandoCep(false)
    }
  }

  useEffect(() => {
    if (localStorage.getItem('token')) {
      pedirLocalizacao()
    }
  }, [pedirLocalizacao])

  return (
    <section
      className="mapa-ongs"
      style={comTitulo ? undefined : { padding: 0, maxWidth: 'none', margin: 0 }}
      aria-labelledby={comTitulo ? 'mapa-ongs-titulo' : undefined}
      aria-label={comTitulo ? undefined : 'Mapa das ONGs'}
    >
      <div
        className="mapa-ongs__topo"
        style={comTitulo ? undefined : { justifyContent: 'flex-end', marginBottom: 16 }}
      >
        {comTitulo && (
          <div>
            <p className="mapa-ongs__eyebrow">Perto de você</p>
            <h2 id="mapa-ongs-titulo" className="mapa-ongs__titulo">
              ONGs no <span>mapa</span>
            </h2>
            <p className="mapa-ongs__texto">
              Encontre ONGs cadastradas, veja o contato e conheça as campanhas.
            </p>
          </div>
        )}

        <button
          type="button"
          className="mapa-ongs__botao"
          onClick={pedirLocalizacao}
          disabled={statusLocal === 'buscando'}
        >
          {statusLocal === 'buscando' ? 'Localizando...' : 'Ver ONGs perto de mim'}
        </button>
      </div>

      {(statusLocal === 'falhou' || statusLocal === 'aproximada') && (
        <div className="mapa-ongs__aviso" role="status">
          <p className="mapa-ongs__aviso-texto">{mensagemLocal}</p>

          <form onSubmit={localizarPorCep} className="mapa-ongs__cep-form">
            <input
              type="text"
              inputMode="numeric"
              value={cep}
              onChange={(event) => setCep(event.target.value)}
              placeholder="Seu CEP (ex.: 26525-010)"
              aria-label="Seu CEP"
              className="mapa-ongs__cep-input"
            />
            <button
              type="submit"
              disabled={buscandoCep}
              className="mapa-ongs__cep-botao"
            >
              {buscandoCep ? 'Buscando...' : 'Usar meu CEP'}
            </button>
          </form>

          {erroCep && (
            <small className="mapa-ongs__cep-erro">{erroCep}</small>
          )}
        </div>
      )}

      {erro && (
        <p className="mapa-ongs__aviso" role="alert">
          {erro}
        </p>
      )}

      <div className="mapa-ongs__conteudo">
        <div className="mapa-ongs__mapa-area">
          <MapContainer
            center={CENTRO_PADRAO}
            zoom={11}
            scrollWheelZoom
            className="mapa-ongs__mapa"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <AjustarVista pontos={pontos} posicao={posicao} />

            {ongsNoMapa.map((ong) => {
              const whatsapp = linkWhatsapp(ong.whatsapp)

              return (
                <CircleMarker
                  key={ong.id}
                  center={ong.ponto}
                  radius={11}
                  pathOptions={{
                    color: '#ffffff',
                    weight: 3,
                    fillColor: '#e87832',
                    fillOpacity: 1,
                  }}
                >
                  <Popup>
                    <div className="mapa-ongs__popup">
                      <strong className="mapa-ongs__popup-nome">{ong.nome}</strong>

                      {ong.descricao && <p>{resumir(ong.descricao)}</p>}

                      <p className="mapa-ongs__popup-linha">
                        <span>Endereço</span> {montarEndereco(ong)}
                      </p>

                      {ong.whatsapp && (
                        <p className="mapa-ongs__popup-linha">
                          <span>WhatsApp</span>{' '}
                          {whatsapp ? (
                            <a href={whatsapp} target="_blank" rel="noreferrer">
                              {ong.whatsapp}
                            </a>
                          ) : (
                            ong.whatsapp
                          )}
                        </p>
                      )}

                      <Link to={`/ongs/${ong.id}`} className="mapa-ongs__popup-link">
                        Conhecer a ONG e suas campanhas
                      </Link>
                    </div>
                  </Popup>
                </CircleMarker>
              )
            })}

            {posicao && (
              <CircleMarker
                center={posicao}
                radius={9}
                pathOptions={{
                  color: '#ffffff',
                  weight: 3,
                  fillColor: '#2563eb',
                  fillOpacity: 1,
                }}
              >
                <Popup>
                  {statusLocal === 'aproximada'
                    ? 'Localização aproximada'
                    : 'Você está aqui'}
                </Popup>
              </CircleMarker>
            )}
          </MapContainer>

          <button
            type="button"
            className="mapa-ongs__botao-mira"
            onClick={pedirLocalizacao}
            disabled={statusLocal === 'buscando'}
            title="Centralizar na minha localização"
            aria-label="Centralizar na minha localização"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="7" />
              <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
              <line x1="12" y1="2" x2="12" y2="5" />
              <line x1="12" y1="19" x2="12" y2="22" />
              <line x1="2" y1="12" x2="5" y2="12" />
              <line x1="19" y1="12" x2="22" y2="12" />
            </svg>
          </button>

          {!carregando && !erro && ongsNoMapa.length === 0 && (
            <p className="mapa-ongs__vazio">
              Ainda não há ONGs com localização no mapa.
            </p>
          )}
        </div>

        {maisProximas.length > 0 && (
          <aside className="mapa-ongs__proximas">
            <h3>Mais próximas de você</h3>
            <ul>
              {maisProximas.map((ong) => (
                <li key={ong.id}>
                  <Link to={`/ongs/${ong.id}`}>
                    <strong>{ong.nome}</strong>
                    <span>
                      {formatarDistancia(ong.distancia)}
                      {ong.cidade ? ` · ${ong.cidade}` : ''}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </section>
  )
}

export default MapaOngs