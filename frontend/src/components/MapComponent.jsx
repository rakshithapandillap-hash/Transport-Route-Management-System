import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';

// Custom Tailwind-styled Leaflet Markers (Fixes Vite asset path problems and looks highly premium)
const schoolIcon = L.divIcon({
  html: `<div class="w-9 h-9 rounded-full bg-rose-600 border-2 border-slate-100 flex items-center justify-center text-white text-base shadow-xl animate-pulse">🏫</div>`,
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 18]
});

const stopIcon = L.divIcon({
  html: `<div class="w-6 h-6 rounded-full bg-brand-500 border-2 border-slate-100 flex items-center justify-center text-white text-xs shadow-md hover:scale-110 transition-transform">📍</div>`,
  className: '',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const busIcon = L.divIcon({
  html: `<div class="w-9 h-9 rounded-full bg-amber-500 border-2 border-slate-100 flex items-center justify-center text-white text-lg shadow-xl hover:scale-110 transition-transform">🚌</div>`,
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 18]
});

// Haversine formula to compute distance between coordinates in km
const getDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c;
};

// Helper component to auto-recenter the Leaflet map view
const MapRecenter = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom() || 13);
    }
  }, [center, map]);
  return null;
};

const MapComponent = ({ routeStops = [], busLocation = null, showPath = true }) => {
  const schoolPosition = [17.3850, 78.4867]; // Sri Gouthami Educational Institutions Coordinates
  const [mapCenter, setMapCenter] = useState(schoolPosition);
  const [mapStyle, setMapStyle] = useState('dark'); // 'dark' or 'standard'

  // Auto-center map on the active bus if available, else center on school
  useEffect(() => {
    if (busLocation && busLocation.latitude && busLocation.longitude) {
      setMapCenter([parseFloat(busLocation.latitude), parseFloat(busLocation.longitude)]);
    } else if (routeStops.length > 0) {
      setMapCenter([parseFloat(routeStops[0].latitude), parseFloat(routeStops[0].longitude)]);
    }
  }, [busLocation, routeStops]);

  // Combine stops and destination to create the polyline route path
  const polylineCoords = [
    ...routeStops.map(stop => [parseFloat(stop.latitude), parseFloat(stop.longitude)]),
    schoolPosition
  ];

  // Calculate telemetry metrics
  let distanceText = 'N/A';
  let etaText = 'N/A';
  let speedText = '0 km/h';
  let isNearGeofence = false;
  let nearGeofenceName = '';

  if (busLocation && busLocation.latitude && busLocation.longitude) {
    const busLat = parseFloat(busLocation.latitude);
    const busLng = parseFloat(busLocation.longitude);
    const distToSchool = getDistanceKm(busLat, busLng, schoolPosition[0], schoolPosition[1]);
    
    distanceText = `${distToSchool.toFixed(2)} km`;
    speedText = `${parseFloat(busLocation.speed || 0).toFixed(0)} km/h`;

    const speed = parseFloat(busLocation.speed || 0);
    if (distToSchool < 0.1) {
      etaText = 'Arrived';
    } else if (speed > 5) {
      const hours = distToSchool / speed;
      const minutes = Math.round(hours * 60);
      etaText = `${minutes} mins`;
    } else {
      etaText = 'Stationary';
    }

    // Geofencing checks
    if (distToSchool <= 0.5) {
      isNearGeofence = true;
      nearGeofenceName = 'School Zone';
    } else {
      for (const stop of routeStops) {
        const distToStop = getDistanceKm(busLat, busLng, parseFloat(stop.latitude), parseFloat(stop.longitude));
        if (distToStop <= 0.3) {
          isNearGeofence = true;
          nearGeofenceName = stop.name;
          break;
        }
      }
    }
  }

  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden shadow-2xl border border-navy-800 bg-navy-950">
      {/* Floating Style Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={() => setMapStyle(mapStyle === 'dark' ? 'standard' : 'dark')}
          className="bg-navy-900/90 hover:bg-navy-800 border border-navy-800 text-slate-200 hover:text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-lg backdrop-blur-md transition-all duration-200 flex items-center space-x-1.5 active:scale-95"
        >
          <span>🗺️</span>
          <span>{mapStyle === 'dark' ? 'Standard Map' : 'Dark Theme'}</span>
        </button>
      </div>

      {/* Floating Status Overlay Card */}
      {busLocation && busLocation.latitude && busLocation.longitude && (
        <div className="absolute top-4 left-4 z-20 max-w-[280px] bg-navy-900/90 border border-navy-800/80 backdrop-blur-md rounded-2xl p-4 space-y-3 shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between border-b border-navy-800/60 pb-2">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Fleet Telemetry</span>
            {isNearGeofence && (
              <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full animate-pulse">
                Near {nearGeofenceName}
              </span>
            )}
          </div>
          
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-navy-950/60 p-2 rounded-xl border border-navy-800/30">
              <span className="text-[8px] text-slate-500 block uppercase font-semibold">Speed</span>
              <span className="text-xs font-bold text-slate-200 truncate block">{speedText}</span>
            </div>
            <div className="bg-navy-950/60 p-2 rounded-xl border border-navy-800/30">
              <span className="text-[8px] text-slate-500 block uppercase font-semibold">Dist</span>
              <span className="text-xs font-bold text-brand-400 font-mono truncate block">{distanceText}</span>
            </div>
            <div className="bg-navy-950/60 p-2 rounded-xl border border-navy-800/30">
              <span className="text-[8px] text-slate-500 block uppercase font-semibold">ETA</span>
              <span className="text-xs font-bold text-emerald-400 truncate block">{etaText}</span>
            </div>
          </div>
        </div>
      )}

      <MapContainer 
        center={mapCenter} 
        zoom={13} 
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={mapStyle === 'dark' 
            ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" 
            : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"}
        />

        {/* Recenter dynamic hook */}
        <MapRecenter center={mapCenter} />

        {/* Geofence Circles around School (500m) and Stops (300m) */}
        <Circle 
          center={schoolPosition} 
          radius={500} 
          pathOptions={{ color: '#f43f5e', fillColor: '#f43f5e', fillOpacity: 0.08, weight: 1 }} 
        />
        {routeStops.map((stop) => (
          <Circle 
            key={`geofence-${stop.id}`}
            center={[parseFloat(stop.latitude), parseFloat(stop.longitude)]} 
            radius={300} 
            pathOptions={{ color: '#38bdf8', fillColor: '#38bdf8', fillOpacity: 0.05, weight: 1 }} 
          />
        ))}

        {/* Sri Gouthami Educational Institutions Marker */}
        <Marker position={schoolPosition} icon={schoolIcon}>
          <Popup>
            <div className="text-navy-950 p-1">
              <h4 className="font-bold text-xs">Sri Gouthami Educational Institutions</h4>
              <p className="text-[10px] text-slate-500">Main Campus Destination</p>
            </div>
          </Popup>
        </Marker>

        {/* Route Stops Markers */}
        {routeStops.map((stop) => (
          <Marker 
            key={stop.id} 
            position={[parseFloat(stop.latitude), parseFloat(stop.longitude)]} 
            icon={stopIcon}
          >
            <Popup>
              <div className="text-navy-950 p-1">
                <h4 className="font-bold text-xs">{stop.name}</h4>
                <p className="text-[10px] text-slate-500">Landmark: {stop.landmark}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Moving Bus Marker */}
        {busLocation && busLocation.latitude && busLocation.longitude && (
          <Marker 
            position={[parseFloat(busLocation.latitude), parseFloat(busLocation.longitude)]} 
            icon={busIcon}
          >
            <Popup>
              <div className="text-navy-950 p-1">
                <h4 className="font-bold text-xs">Bus {busLocation.bus_number}</h4>
                <p className="text-[10px] text-slate-500">Speed: {busLocation.speed || 0} km/h</p>
                {busLocation.route_name && (
                  <p className="text-[10px] font-semibold text-brand-600 mt-0.5">Route: {busLocation.route_name}</p>
                )}
              </div>
            </Popup>
          </Marker>
        )}

        {/* Route Connecting Line */}
        {showPath && polylineCoords.length > 1 && (
          <Polyline 
            positions={polylineCoords} 
            pathOptions={{ 
              color: '#38bdf8', 
              weight: 4, 
              opacity: 0.8,
              dashArray: '8, 8' 
            }} 
          />
        )}
      </MapContainer>

      {/* Floating Legend Panel */}
      <div className="absolute bottom-4 left-4 z-20 bg-navy-900/90 border border-navy-800 rounded-xl px-3 py-2 text-[10px] space-y-1.5 shadow-lg shadow-black/40">
        <div className="flex items-center space-x-2">
          <span>🏫</span>
          <span className="text-slate-300 font-medium">Sri Gouthami Educational Institutions (Campus)</span>
        </div>
        <div className="flex items-center space-x-2">
          <span>📍</span>
          <span className="text-slate-300 font-medium">Pickup Stops (300m Geofence)</span>
        </div>
        <div className="flex items-center space-x-2 font-semibold">
          <span>🚌</span>
          <span className="text-amber-400">Active Bus (Live GPS)</span>
        </div>
      </div>
    </div>
  );
};

export default MapComponent;
