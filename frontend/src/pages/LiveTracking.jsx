import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MapComponent from '../components/MapComponent';
import { FaBus, FaCompass, FaCircle, FaInfoCircle } from 'react-icons/fa';

const LiveTracking = () => {
  const [buses, setBuses] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [routeStops, setRouteStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBuses();
    const intervalId = setInterval(fetchBuses, 5000); // Poll coordinates every 5 seconds
    return () => clearInterval(intervalId);
  }, []);

  // Update stops list when selected bus changes
  useEffect(() => {
    if (selectedBus && selectedBus.route_id) {
      fetchRouteStops(selectedBus.route_id);
    } else {
      setRouteStops([]);
    }
  }, [selectedBus]);

  const fetchBuses = async () => {
    try {
      const response = await axios.get('/tracking');
      const busList = response.data;
      setBuses(busList);
      
      // Keep selected bus references synchronized with new coordinates
      if (selectedBus) {
        const updated = busList.find(b => b.bus_id === selectedBus.bus_id);
        if (updated) setSelectedBus(updated);
      } else if (busList.length > 0) {
        setSelectedBus(busList[0]);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to query live coordinate services.');
    } finally {
      setLoading(false);
    }
  };

  const fetchRouteStops = async (routeId) => {
    try {
      const response = await axios.get(`/routes/pickup/points?route_id=${routeId}`);
      setRouteStops(response.data);
    } catch (err) {
      console.error('Error fetching stop nodes:', err);
    }
  };

  const handleSelectBus = (bus) => {
    setSelectedBus(bus);
  };

  if (loading && buses.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-xs">
      
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs px-4 py-3 rounded-xl text-center">
          {error}
        </div>
      )}

      {/* Main Panel grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[750px]">
        
        {/* Left Side: Fleet Directory */}
        <div className="glass-panel border-navy-800 rounded-3xl p-5 flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between border-b border-navy-800 pb-3.5 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Fleet Directory</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Select a bus to inspect route coordinates</p>
            </div>
            {/* Live Indicator */}
            <div className="flex items-center space-x-1.5 bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-800/40">
              <FaCircle className="text-[6px] text-emerald-400 animate-pulse" />
              <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">Live</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1.5">
            {buses.map((bus) => (
              <div
                key={bus.id}
                onClick={() => handleSelectBus(bus)}
                className={`p-4 border rounded-2xl cursor-pointer transition-all ${
                  selectedBus?.bus_id === bus.bus_id
                    ? 'bg-brand-950/40 border-brand-500 shadow-md'
                    : 'bg-navy-950/20 border-navy-800 hover:border-navy-700'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-2.5">
                    <span className="text-sm text-brand-400"><FaBus /></span>
                    <span className="font-bold text-slate-200 font-mono tracking-wider">{bus.bus_number}</span>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    bus.status === 'Active' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30' :
                    'bg-amber-950 text-amber-400 border border-amber-900/30'
                  }`}>
                    {bus.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-navy-850 text-[10px] text-slate-400">
                  <div>
                    <span>Active Route</span>
                    <p className="font-semibold text-slate-300 mt-0.5 truncate">{bus.route_name || 'Unassigned'}</p>
                  </div>
                  <div>
                    <span>Speed Dial</span>
                    <p className="font-semibold text-slate-300 mt-0.5">{parseFloat(bus.speed).toFixed(1)} km/h</p>
                  </div>
                  <div className="col-span-2">
                    <span>Coordinates</span>
                    <p className="font-semibold text-slate-300 mt-0.5 font-mono truncate">
                      {parseFloat(bus.latitude).toFixed(4)}, {parseFloat(bus.longitude).toFixed(4)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Map & Coordinates Inspection */}
        <div className="lg:col-span-2 flex flex-col h-full space-y-4">
          <div className="glass-panel border-navy-800 rounded-3xl p-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <span className="text-base text-brand-400"><FaCompass /></span>
              <div>
                <h4 className="font-bold text-slate-200">
                  Tracking Bus: {selectedBus ? selectedBus.bus_number : 'Unselected'}
                </h4>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Route: {selectedBus && selectedBus.route_name ? `${selectedBus.route_number} - ${selectedBus.route_name}` : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Map canvas */}
          <div className="flex-1 min-h-0 relative">
            <MapComponent 
              routeStops={routeStops} 
              busLocation={selectedBus} 
              showPath={true} 
            />
          </div>

          {/* Simulation Help banner */}
          <div className="glass-panel border-navy-800 rounded-3xl p-4 bg-brand-950/15 border-brand-500/20 flex items-start space-x-3">
            <span className="text-base text-brand-400 mt-0.5"><FaInfoCircle /></span>
            <div className="space-y-1">
              <h5 className="font-bold text-brand-400 uppercase tracking-wider text-[10px]">Coordinate Simulation Info</h5>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                The Express backend simulates real-world bus operations by advancing bus coordinates along their designated route stops every 6 seconds. The frontend polls these updates dynamically to yield seamless live marker transitions on the dark-mode cartography.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LiveTracking;
