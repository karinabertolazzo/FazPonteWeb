
import { MapContainer, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import './NearbyMap.css'

function NearbyMap() {
  return (
    <MapContainer
      center={[-22.8075, -43.4139]}
      zoom={13}
      scrollWheelZoom={true}
      className="nearby-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
    </MapContainer>
  )
}

export default NearbyMap
