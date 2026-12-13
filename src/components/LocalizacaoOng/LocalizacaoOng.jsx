
import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  useMapEvents,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import './LocalizacaoOng.css'

const LOCAL_PADRAO = [-22.8203475, -43.4279776]

function CliqueNoMapa({ aoSelecionar }) {
  useMapEvents({
    click(event) {
      aoSelecionar(event.latlng.lat, event.latlng.lng)
    },
  })

  return null
}

function LocalizacaoOng({ endereco, latitude, longitude, onChange }) {
  const [centro, setCentro] = useState(
    latitude != null && longitude != null
      ? [Number(latitude), Number(longitude)]
      : LOCAL_PADRAO
  )
  const [buscando, setBuscando] = useState(false)
  const [mensagem, setMensagem] = useState(
    latitude != null && longitude != null
      ? 'Localização cadastrada. Você pode ajustar o marcador.'
      : 'Informe o endereço para localizar a ONG.'
  )

  useEffect(() => {
    const rua = endereco?.rua?.trim()
    const numero = endereco?.numero?.trim()
    const cidade = endereco?.cidade?.trim()
    const estado = endereco?.estado?.trim()
    const cep = endereco?.cep?.replace(/\D/g, '')

    if (!cidade || !estado) return

    const controlador = new AbortController()

    const temporizador = setTimeout(async () => {
      setBuscando(true)
      setMensagem('Buscando endereço no mapa...')

      try {
        const parametros = new URLSearchParams({
          city: cidade,
          state: estado,
          country: 'Brazil',
          format: 'jsonv2',
          limit: '1',
          countrycodes: 'br',
        })

        if (rua) {
          parametros.set('street', numero ? `${numero} ${rua}` : rua)
        }

        if (cep) {
          parametros.set('postalcode', cep)
        }

        const resposta = await fetch(
          `https://nominatim.openstreetmap.org/search?${parametros}`,
          { signal: controlador.signal }
        )

        if (!resposta.ok) {
          throw new Error('Falha na consulta')
        }

        const resultados = await resposta.json()

        if (resultados.length > 0) {
          const latitudeEncontrada = Number(resultados[0].lat)
          const longitudeEncontrada = Number(resultados[0].lon)

          setCentro([latitudeEncontrada, longitudeEncontrada])
          onChange(latitudeEncontrada, longitudeEncontrada)

          setMensagem(
            rua
              ? 'Endereço localizado. Clique no mapa para ajustar, se necessário.'
              : 'Localização aproximada da cidade. Ajuste o marcador no mapa.'
          )
        } else {
          setMensagem(
            'Não encontramos esse endereço. Clique no mapa para marcar a localização da ONG.'
          )
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          setMensagem(
            'Não foi possível localizar o endereço automaticamente. Você pode marcar no mapa.'
          )
        }
      } finally {
        if (!controlador.signal.aborted) {
          setBuscando(false)
        }
      }
    }, 1200)

    return () => {
      clearTimeout(temporizador)
      controlador.abort()
    }
  }, [
    endereco?.rua,
    endereco?.numero,
    endereco?.cidade,
    endereco?.estado,
    endereco?.cep,
  ])

  const marcadorValido = latitude != null && longitude != null

  return (
    <section className="localizacao-ong">
      <div className="localizacao-ong__cabecalho">
        <h3>Localização da ONG</h3>
        <p>
          Buscamos o endereço automaticamente. Se necessário, clique no mapa
          para posicionar o marcador no local correto.
        </p>
      </div>

      <p className="localizacao-ong__mensagem" role="status">
        {buscando ? 'Consultando endereço...' : mensagem}
      </p>

      <MapContainer
        key={`${centro[0]}-${centro[1]}`}
        center={centro}
        zoom={marcadorValido ? 17 : 13}
        scrollWheelZoom
        className="localizacao-ong__mapa"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <CliqueNoMapa
          aoSelecionar={(lat, lng) => {
            onChange(lat, lng)
            setMensagem('Localização ajustada manualmente.')
          }}
        />

        {marcadorValido && (
          <CircleMarker
            center={[Number(latitude), Number(longitude)]}
            radius={10}
            pathOptions={{
              color: '#ffffff',
              weight: 3,
              fillColor: '#f07832',
              fillOpacity: 1,
            }}
          />
        )}
      </MapContainer>

      {marcadorValido && (
        <small className="localizacao-ong__coordenadas">
          Latitude: {Number(latitude).toFixed(7)} |
          Longitude: {Number(longitude).toFixed(7)}
        </small>
      )}
    </section>
  )
}

export default LocalizacaoOng
