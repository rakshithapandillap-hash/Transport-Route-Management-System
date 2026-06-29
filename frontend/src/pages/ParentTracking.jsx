import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MapComponent from '../components/MapComponent';
import { FaBus, FaPhoneAlt, FaUserGraduate, FaCircle } from 'react-icons/fa';

const ParentTracking = () => {
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [routeStops, setRouteStops] = useState([]);
  const [busLocation, setBusLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchChildren();
  }, []);

  useEffect(() => {
    let intervalId;
    if (selectedChild && selectedChild.bus_id) {
      fetchBusLocation();
      intervalId = setInterval(fetchBusLocation, 5000); // Poll coordinates
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [selectedChild]);

  const fetchChildren = async () => {
    try {
      const response = await axios.get('/students');
      const childrenList = response.data;
      setChildren(childrenList);

      if (childrenList.length > 0) {
        setSelectedChild(childrenList[0]);
        fetchStops(childrenList[0].route_id);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load tracking data.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStops = async (routeId) => {
    if (!routeId) return;
    try {
      const response = await axios.get(`/routes/pickup/points?route_id=${routeId}`);
      setRouteStops(response.data);
    } catch (err) {
      console.error('Error fetching stops:', err);
    }
  };

  const fetchBusLocation = async () => {
    if (!selectedChild) return;
    try {
      const response = await axios.get(`/tracking/student/${selectedChild.id}`);
      setBusLocation(response.data);
    } catch (err) {
      console.warn('Coordinates unavailable:', err.message);
    }
  };

  const handleChildSelect = (child) => {
    setSelectedChild(child);
    setRouteStops([]);
    setBusLocation(null);
    fetchStops(child.route_id);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[85vh]">
        <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return <div className="text-center py-12 text-rose-500 font-semibold">{error}</div>;
  }

  if (children.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-12 text-center max-w-md mx-auto mt-12 text-slate-500 text-xs">
        <FaBus className="text-4xl text-slate-700 mx-auto mb-3" />
        <h4 className="font-bold text-sm text-slate-400">No Active Transport Assignment</h4>
        <p className="mt-1">No children accounts were found linked to your profile.</p>
      </div>
    );
  }

  const getDistanceKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const schoolPosition = [17.3850, 78.4867];
  let distanceText = 'N/A';
  let etaText = 'N/A';

  if (busLocation && busLocation.latitude && busLocation.longitude) {
    const busLat = parseFloat(busLocation.latitude);
    const busLng = parseFloat(busLocation.longitude);
    const distToSchool = getDistanceKm(busLat, busLng, schoolPosition[0], schoolPosition[1]);
    
    distanceText = `${distToSchool.toFixed(2)} km`;

    const speed = parseFloat(busLocation.speed || 0);
    if (distToSchool < 0.1) {
      etaText = 'Arrived at School';
    } else if (speed > 5) {
      const minutes = Math.round((distToSchool / speed) * 60);
      etaText = `${minutes} mins`;
    } else {
      etaText = 'Stationary';
    }
  }

  const driverName = busLocation?.driver_name || 'Unassigned';
  const driverPhone = busLocation?.driver_phone || 'N/A';

  return (
    <div className="space-y-6 animate-fade-in text-xs">
      
      {/* Switch child tabs if multiple */}
      {children.length > 1 && (
        <div className="flex items-center space-x-2 bg-navy-900/50 p-1.5 rounded-2xl border border-navy-800/80 w-fit">
          {children.map((child) => (
            <button
              key={child.id}
              onClick={() => handleChildSelect(child)}
              className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all ${
                selectedChild?.id === child.id
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {child.name}
            </button>
          ))}
        </div>
      )}

      {/* Tracking grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[680px]">
        
        {/* Info panel */}
        <div className="space-y-6">
          <div className="glass-panel border-navy-800 rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-navy-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <span className="text-emerald-400 text-base"><FaUserGraduate /></span>
                <div>
                  <h3 className="font-bold text-slate-200">{selectedChild.name}</h3>
                  <p className="text-[10px] text-slate-500">ID: {selectedChild.student_id_card}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-1 bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-900/40 text-[9px] font-bold text-emerald-400 uppercase tracking-wider">
                <FaCircle className="text-[5px] animate-pulse" />
                <span>Live</span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[9px]">Assigned Bus</span>
                <p className="font-bold text-slate-300 font-mono tracking-wider text-[13px] pt-0.5">{selectedChild.bus_number || 'Unassigned'}</p>
              </div>

              <div>
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[9px]">Pickup Stop</span>
                <p className="font-bold text-slate-300 text-xs pt-0.5">{selectedChild.pickup_point_name || 'Unassigned'}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-navy-800/40 pt-2.5">
                <div>
                  <span className="text-slate-500 font-semibold uppercase tracking-wider text-[8px]">Speed</span>
                  <p className="font-bold text-slate-300 text-xs pt-0.5">{busLocation ? `${parseFloat(busLocation.speed).toFixed(0)} km/h` : '0 km/h'}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold uppercase tracking-wider text-[8px]">Distance</span>
                  <p className="font-bold text-brand-400 text-xs pt-0.5 font-mono">{distanceText}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold uppercase tracking-wider text-[8px]">ETA</span>
                  <p className="font-bold text-emerald-400 text-xs pt-0.5">{etaText}</p>
                </div>
              </div>
            </div>
          </div>


          <div className="glass-panel border-navy-800 rounded-3xl p-5 space-y-4">
            <div className="flex items-center space-x-2.5 border-b border-navy-800 pb-3">
              <span className="text-brand-400 text-base"><FaBus /></span>
              <h3 className="font-bold text-slate-200">Driver Contacts</h3>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Driver Name</span>
                <span className="font-bold text-slate-200">{driverName}</span>
              </div>

              {driverPhone !== 'N/A' && (
                <a
                  href={`tel:${driverPhone}`}
                  className="flex items-center justify-center space-x-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-xl transition-all shadow-md shadow-emerald-600/10 mt-1"
                >
                  <FaPhoneAlt className="text-xs" />
                  <span>Call Driver ({driverPhone})</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Map canvas */}
        <div className="lg:col-span-2 h-full flex flex-col">
          {selectedChild.bus_id ? (
            <MapComponent routeStops={routeStops} busLocation={busLocation} showPath={true} />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center glass-panel border-navy-800 rounded-3xl text-slate-500 p-8">
              <FaBus className="text-3xl text-slate-700 mb-2" />
              <h4 className="font-bold text-sm">No Active Bus Assigned</h4>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ParentTracking;
