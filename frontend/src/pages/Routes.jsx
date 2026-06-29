import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MapComponent from '../components/MapComponent';
import { 
  FaPlus, 
  FaSearch, 
  FaEdit, 
  FaTrash, 
  FaRoute, 
  FaMapMarkerAlt, 
  FaBus, 
  FaTimes, 
  FaMapMarkedAlt 
} from 'react-icons/fa';

const Routes = () => {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedRouteDetails, setSelectedRouteDetails] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Route Modal
  const [showRouteModal, setShowRouteModal] = useState(false);
  const [routeModalType, setRouteModalType] = useState('add');
  const [routeName, setRouteName] = useState('');
  const [routeNumber, setRouteNumber] = useState('');
  const [startLocation, setStartLocation] = useState('');
  const [endLocation, setEndLocation] = useState('');
  const [distance, setDistance] = useState('');

  // Stop Modal
  const [showStopModal, setShowStopModal] = useState(false);
  const [stopModalType, setStopModalType] = useState('add');
  const [currentStop, setCurrentStop] = useState(null);
  const [stopName, setStopName] = useState('');
  const [stopLandmark, setStopLandmark] = useState('');
  const [stopLat, setStopLat] = useState('');
  const [stopLng, setStopLng] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async (reselectId = null) => {
    setLoading(true);
    try {
      const response = await axios.get('/routes');
      const routeList = response.data;
      setRoutes(routeList);

      if (routeList.length > 0) {
        const targetId = reselectId || routeList[0].id;
        const defaultRoute = routeList.find(r => r.id === targetId) || routeList[0];
        handleSelectRoute(defaultRoute);
      } else {
        setSelectedRoute(null);
        setSelectedRouteDetails(null);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch routes.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRoute = async (route) => {
    setSelectedRoute(route);
    try {
      const response = await axios.get(`/routes/${route.id}`);
      setSelectedRouteDetails(response.data);
    } catch (err) {
      console.error('Error fetching route detail subfields:', err);
    }
  };

  // Route Form Actions
  const clearRouteForm = () => {
    setRouteName('');
    setRouteNumber('');
    setStartLocation('');
    setEndLocation('');
    setDistance('');
    setError('');
  };

  const handleOpenAddRoute = () => {
    clearRouteForm();
    setRouteModalType('add');
    setShowRouteModal(true);
  };

  const handleOpenEditRoute = (route) => {
    clearRouteForm();
    setRouteName(route.route_name || '');
    setRouteNumber(route.route_number || '');
    setStartLocation(route.start_location || '');
    setEndLocation(route.end_location || '');
    setDistance(route.distance || '');
    setRouteModalType('edit');
    setShowRouteModal(true);
  };

  const handleRouteSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      route_name: routeName,
      route_number: routeNumber,
      start_location: startLocation,
      end_location: endLocation,
      distance: parseFloat(distance)
    };

    try {
      if (routeModalType === 'add') {
        const res = await axios.post('/routes', payload);
        setSuccess('Route path created.');
        fetchRoutes(res.data.routeId);
      } else {
        await axios.put(`/routes/${selectedRoute.id}`, payload);
        setSuccess('Route path updated.');
        fetchRoutes(selectedRoute.id);
      }
      setShowRouteModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error processing route form.');
    }
  };

  const handleDeleteRoute = async (id) => {
    if (!window.confirm('Delete this route? This removes associated pickup stops and student route allocations.')) return;
    setError('');
    setSuccess('');
    try {
      await axios.delete(`/routes/${id}`);
      setSuccess('Route path deleted.');
      fetchRoutes();
    } catch (err) {
      console.error(err);
      setError('Failed to delete route.');
    }
  };

  // Stop Form Actions
  const clearStopForm = () => {
    setStopName('');
    setStopLandmark('');
    setStopLat('');
    setStopLng('');
    setError('');
  };

  const handleOpenAddStop = () => {
    clearStopForm();
    setStopModalType('add');
    setShowStopModal(true);
  };

  const handleOpenEditStop = (stop) => {
    clearStopForm();
    setCurrentStop(stop);
    setStopName(stop.name || '');
    setStopLandmark(stop.landmark || '');
    setStopLat(stop.latitude || '');
    setStopLng(stop.longitude || '');
    setStopModalType('edit');
    setShowStopModal(true);
  };

  const handleStopSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRoute) return;
    setError('');
    setSuccess('');

    const payload = {
      name: stopName,
      landmark: stopLandmark,
      route_id: selectedRoute.id,
      latitude: stopLat ? parseFloat(stopLat) : undefined,
      longitude: stopLng ? parseFloat(stopLng) : undefined
    };

    try {
      if (stopModalType === 'add') {
        await axios.post('/routes/pickup/points', payload);
        setSuccess('Pickup point added.');
      } else {
        await axios.put(`/routes/pickup/points/${currentStop.id}`, payload);
        setSuccess('Pickup point details updated.');
      }
      setShowStopModal(false);
      handleSelectRoute(selectedRoute); // Refresh details
    } catch (err) {
      setError('Failed to process stop form.');
    }
  };

  const handleDeleteStop = async (stopId) => {
    if (!window.confirm('Delete this pickup point?')) return;
    setError('');
    setSuccess('');
    try {
      await axios.delete(`/routes/pickup/points/${stopId}`);
      setSuccess('Pickup point removed.');
      handleSelectRoute(selectedRoute);
    } catch (err) {
      console.error(err);
      setError('Failed to remove stop.');
    }
  };

  const filteredRoutes = routes.filter(r => 
    r.route_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.route_number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      
      {/* Alerts */}
      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs px-4 py-3 rounded-xl text-center">
          {success}
        </div>
      )}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs px-4 py-3 rounded-xl text-center">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Panel: Routes Catalog */}
        <div className="glass-panel border-navy-800 rounded-3xl p-5 space-y-4 h-[750px] flex flex-col">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Routes Catalog</h3>
            <button
              onClick={handleOpenAddRoute}
              className="p-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl transition-all text-xs font-semibold flex items-center justify-center space-x-1"
            >
              <FaPlus />
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 text-xs">
              <FaSearch />
            </span>
            <input
              type="text"
              placeholder="Search routes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-navy-950/50 border border-navy-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-brand-500 transition-all"
            />
          </div>

          {/* Catalog list */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1.5 mt-2">
            {filteredRoutes.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">No routes found</div>
            ) : (
              filteredRoutes.map((route) => (
                <div
                  key={route.id}
                  onClick={() => handleSelectRoute(route)}
                  className={`p-4 border rounded-2xl cursor-pointer transition-all flex justify-between items-center ${
                    selectedRoute?.id === route.id
                      ? 'bg-brand-950/40 border-brand-500 text-slate-100 shadow-md'
                      : 'bg-navy-950/20 border-navy-800 hover:border-navy-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="space-y-1">
                    <span className={`text-[9px] font-bold px-1.5 py-0.25 rounded uppercase ${
                      selectedRoute?.id === route.id ? 'bg-brand-500/20 text-brand-400' : 'bg-navy-900 text-slate-500'
                    }`}>
                      {route.route_number}
                    </span>
                    <p className="font-bold text-slate-200 text-xs pt-1">{route.route_name}</p>
                    <span className="text-[10px] text-slate-500 block">{route.start_location} &rarr; Campus</span>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="text-[10px] font-semibold text-slate-400 block">{route.distance} km</span>
                    <span className="text-[9px] text-slate-500 block">{route.pickup_count} stops</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Panel: Selected Route Detail Dashboard */}
        <div className="lg:col-span-2 flex flex-col space-y-6 h-[750px]">
          {selectedRouteDetails ? (
            <>
              {/* Route Info Card */}
              <div className="glass-panel border-navy-800 rounded-3xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs bg-brand-500/10 text-brand-400 px-2 py-0.5 rounded border border-brand-500/20 font-bold">
                      {selectedRouteDetails.route_number}
                    </span>
                    <h3 className="text-base font-bold text-slate-100">{selectedRouteDetails.route_name}</h3>
                  </div>
                  <p className="text-xs text-slate-400">
                    Path: {selectedRouteDetails.start_location} &rarr; {selectedRouteDetails.end_location} ({selectedRouteDetails.distance} km)
                  </p>
                </div>

                {/* Edit / Delete Buttons */}
                <div className="flex items-center space-x-3 self-end md:self-auto text-xs">
                  <button
                    onClick={() => handleOpenEditRoute(selectedRouteDetails)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-navy-850 hover:bg-amber-500/10 text-slate-400 hover:text-amber-400 border border-navy-800 hover:border-amber-500/20 rounded-xl transition-all"
                  >
                    <FaEdit /> <span>Edit Route</span>
                  </button>
                  <button
                    onClick={() => handleDeleteRoute(selectedRouteDetails.id)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-navy-850 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border border-navy-800 hover:border-rose-500/20 rounded-xl transition-all"
                  >
                    <FaTrash /> <span>Delete Route</span>
                  </button>
                </div>
              </div>

              {/* Map & Stops Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
                
                {/* Pickup stops list */}
                <div className="glass-panel border-navy-800 rounded-3xl p-5 flex flex-col h-full overflow-hidden">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Pickup Points stops</h4>
                    <button
                      onClick={handleOpenAddStop}
                      className="flex items-center space-x-1 px-2.5 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-[10px] font-bold transition-all"
                    >
                      <FaPlus /> <span>Add Stop</span>
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 text-xs">
                    {selectedRouteDetails.pickup_points.length === 0 ? (
                      <div className="text-center py-20 text-slate-500">No stops defined. Click "Add Stop" to assign points.</div>
                    ) : (
                      selectedRouteDetails.pickup_points.map((stop, i) => (
                        <div key={stop.id} className="flex justify-between items-center p-3 border border-navy-800/80 bg-navy-950/20 rounded-xl hover:border-navy-700/60 transition-colors">
                          <div className="space-y-1">
                            <p className="font-bold text-slate-200">
                              <span className="text-slate-500 font-normal pr-1">{i + 1}.</span> {stop.name}
                            </p>
                            <span className="text-[10px] text-slate-500">Landmark: {stop.landmark}</span>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <button
                              onClick={() => handleOpenEditStop(stop)}
                              className="p-1.5 bg-navy-850 hover:bg-amber-500/10 text-slate-400 hover:text-amber-400 border border-navy-800 rounded-lg transition-all"
                            >
                              <FaEdit className="text-[10px]" />
                            </button>
                            <button
                              onClick={() => handleDeleteStop(stop.id)}
                              className="p-1.5 bg-navy-850 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border border-navy-800 rounded-lg transition-all"
                            >
                              <FaTrash className="text-[10px]" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Live Route Map preview */}
                <div className="flex flex-col h-full">
                  <MapComponent 
                    routeStops={selectedRouteDetails.pickup_points} 
                    busLocation={null} 
                    showPath={true} 
                  />
                </div>

              </div>
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center glass-panel border-navy-800 rounded-3xl text-slate-500">
              <FaRoute className="text-5xl text-slate-700 mb-3" />
              <h4 className="font-bold text-sm">Select a Route</h4>
              <p className="text-xs mt-1">Please select or create a route from the left catalog panel.</p>
            </div>
          )}
        </div>

      </div>

      {/* Route Form Modal */}
      {showRouteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-navy-900 border border-navy-800 rounded-3xl shadow-2xl">
            <div className="px-6 py-4 border-b border-navy-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-100 text-sm uppercase tracking-wider">
                {routeModalType === 'add' ? 'Create Route path' : 'Update Route Profile'}
              </h3>
              <button onClick={() => setShowRouteModal(false)} className="text-slate-500 hover:text-slate-200">
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleRouteSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Route Path Name</label>
                <input
                  type="text"
                  required
                  value={routeName}
                  onChange={(e) => setRouteName(e.target.value)}
                  placeholder="e.g. North Route (Yelahanka)"
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Route ID Number</label>
                  <input
                    type="text"
                    required
                    value={routeNumber}
                    onChange={(e) => setRouteNumber(e.target.value)}
                    placeholder="e.g. R-01"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Distance (km)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={distance}
                    onChange={(e) => setDistance(e.target.value)}
                    placeholder="e.g. 15.5"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Start Location</label>
                  <input
                    type="text"
                    required
                    value={startLocation}
                    onChange={(e) => setStartLocation(e.target.value)}
                    placeholder="e.g. Yelahanka"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">End Location</label>
                  <input
                    type="text"
                    required
                    value={endLocation}
                    onChange={(e) => setEndLocation(e.target.value)}
                    placeholder="e.g. School Campus"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-navy-800">
                <button
                  type="button"
                  onClick={() => setShowRouteModal(false)}
                  className="px-4 py-2.5 bg-navy-850 hover:bg-navy-800 text-slate-400 rounded-xl font-semibold border border-navy-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-semibold transition-all shadow-md shadow-brand-600/15"
                >
                  Save Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stop Form Modal */}
      {showStopModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-navy-900 border border-navy-800 rounded-3xl shadow-2xl">
            <div className="px-6 py-4 border-b border-navy-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-100 text-sm uppercase tracking-wider">
                {stopModalType === 'add' ? 'Add Pickup Stop' : 'Edit Pickup Stop'}
              </h3>
              <button onClick={() => setShowStopModal(false)} className="text-slate-500 hover:text-slate-200">
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleStopSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Stop Name</label>
                <input
                  type="text"
                  required
                  value={stopName}
                  onChange={(e) => setStopName(e.target.value)}
                  placeholder="e.g. Hebbal Flyover Stop"
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Landmark Description</label>
                <input
                  type="text"
                  required
                  value={stopLandmark}
                  onChange={(e) => setStopLandmark(e.target.value)}
                  placeholder="e.g. Near Esteem Mall"
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Latitude Coordinates</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={stopLat}
                    onChange={(e) => setStopLat(e.target.value)}
                    placeholder="e.g. 13.0354"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Longitude Coordinates</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={stopLng}
                    onChange={(e) => setStopLng(e.target.value)}
                    placeholder="e.g. 77.5988"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-navy-800">
                <button
                  type="button"
                  onClick={() => setShowStopModal(false)}
                  className="px-4 py-2.5 bg-navy-850 hover:bg-navy-800 text-slate-400 rounded-xl font-semibold border border-navy-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-semibold transition-all"
                >
                  Save Stop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Routes;
