import React, { useEffect, useMemo } from 'react';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const mapContainerStyle = {
  width: '100%',
  height: '260px',
};

const defaultIcon = new L.Icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const requesterIcon = new L.Icon({
  ...defaultIcon.options,
  className: 'leaflet-marker requester-marker',
});

const volunteerIcon = new L.Icon({
  ...defaultIcon.options,
  className: 'leaflet-marker volunteer-marker',
});

const currentUserIcon = new L.Icon({
  ...defaultIcon.options,
  className: 'leaflet-marker current-marker',
});

const MapCenterUpdater = ({ center }) => {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
    }
  }, [map, center]);

  return null;
};

const fallbackCenter = {
  lat: 20.5937,
  lng: 78.9629,
};

const TrackingMap = ({
  requestLocation,
  volunteerLocation,
  currentUserLocation,
  showRoute = true,
}) => {
  const center = useMemo(() => {
    return volunteerLocation || requestLocation || currentUserLocation || fallbackCenter;
  }, [volunteerLocation, requestLocation, currentUserLocation]);

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={13}
      scrollWheelZoom={true}
      style={mapContainerStyle}
    >
      <MapCenterUpdater center={center} />
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
      />

      {requestLocation && (
        <Marker position={[requestLocation.lat, requestLocation.lng]} icon={requesterIcon}>
          <Popup>Requester location</Popup>
          <Tooltip permanent direction="top" offset={[0, -32]}>Request</Tooltip>
        </Marker>
      )}

      {volunteerLocation && (
        <Marker position={[volunteerLocation.lat, volunteerLocation.lng]} icon={volunteerIcon}>
          <Popup>Volunteer location</Popup>
          <Tooltip permanent direction="top" offset={[0, -32]}>Volunteer</Tooltip>
        </Marker>
      )}

      {currentUserLocation && (
        <Marker position={[currentUserLocation.lat, currentUserLocation.lng]} icon={currentUserIcon}>
          <Popup>Your current location</Popup>
          <Tooltip permanent direction="top" offset={[0, -32]}>You</Tooltip>
        </Marker>
      )}

      {showRoute && requestLocation && volunteerLocation && (
        <Polyline
          positions={[
            [volunteerLocation.lat, volunteerLocation.lng],
            [requestLocation.lat, requestLocation.lng],
          ]}
          pathOptions={{ color: '#1d4ed8', weight: 4, opacity: 0.85 }}
        />
      )}
    </MapContainer>
  );
};

export default TrackingMap;
