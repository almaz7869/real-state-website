import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Vite doesn't resolve Leaflet's default marker asset paths automatically —
// this re-registers them so pins render correctly.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function PropertyMap({ latitude, longitude, title, location }) {
  if (!latitude || !longitude) {
    return (
      <div className="map-unavailable">
        <span className="stamp">No coordinates on file for this listing</span>
      </div>
    );
  }

  const position = [latitude, longitude];

  return (
    <MapContainer center={position} zoom={14} scrollWheelZoom={false} style={{ height: '320px', width: '100%', borderRadius: '4px' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={position}>
        <Popup>
          <strong>{title}</strong><br />{location}
        </Popup>
      </Marker>
    </MapContainer>
  );
}
