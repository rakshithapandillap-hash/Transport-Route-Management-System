import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaPlus, FaSearch, FaEdit, FaTrash, FaBus, FaTimes } from 'react-icons/fa';

const Buses = () => {
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' | 'edit'
  const [currentBus, setCurrentBus] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form Fields
  const [busNumber, setBusNumber] = useState('');
  const [capacity, setCapacity] = useState('');
  const [routeId, setRouteId] = useState('');
  const [status, setStatus] = useState('Active');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [busRes, routeRes] = await Promise.all([
        axios.get('/buses'),
        axios.get('/routes')
      ]);
      setBuses(busRes.data);
      setRoutes(routeRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch buses directory.');
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setBusNumber('');
    setCapacity('');
    setRouteId('');
    setStatus('Active');
    setError('');
  };

  const handleOpenAddModal = () => {
    clearForm();
    setModalType('add');
    setShowModal(true);
  };

  const handleOpenEditModal = (bus) => {
    clearForm();
    setCurrentBus(bus);
    setBusNumber(bus.bus_number || '');
    setCapacity(bus.capacity || '');
    setRouteId(bus.route_id || '');
    setStatus(bus.status || 'Active');
    setModalType('edit');
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      bus_number: busNumber,
      capacity: parseInt(capacity),
      route_id: routeId ? parseInt(routeId) : null,
      status
    };

    try {
      if (modalType === 'add') {
        await axios.post('/buses', payload);
        setSuccess('Bus registered successfully.');
      } else {
        await axios.put(`/buses/${currentBus.id}`, payload);
        setSuccess('Bus particulars updated.');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error processing request.');
    }
  };

  const handleDeleteBus = async (id) => {
    if (!window.confirm('Are you sure you want to remove this bus? This removes associated tracking entries.')) return;
    setError('');
    setSuccess('');
    try {
      await axios.delete(`/buses/${id}`);
      setSuccess('Bus record deleted.');
      fetchData();
    } catch (err) {
      console.error(err);
      setError('Failed to delete bus record.');
    }
  };

  const filteredBuses = buses.filter(b => 
    b.bus_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.route_name && b.route_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      
      {/* Messages */}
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

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 text-xs">
            <FaSearch />
          </span>
          <input
            type="text"
            placeholder="Search by Bus Number or Route..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-navy-900/60 border border-navy-800 rounded-2xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-brand-500 transition-all focus:ring-2 focus:ring-brand-500/10"
          />
        </div>

        {/* Action Button */}
        <button
          onClick={handleOpenAddModal}
          className="w-full sm:w-auto bg-brand-600 hover:bg-brand-500 text-white font-semibold px-5 py-2.5 rounded-2xl text-xs transition-all shadow-md shadow-brand-600/25 flex items-center justify-center space-x-2"
        >
          <FaPlus />
          <span>Add New Bus</span>
        </button>
      </div>

      {/* Roster Listing */}
      <div className="glass-panel border-navy-800 rounded-3xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredBuses.length === 0 ? (
          <div className="text-center py-20 text-slate-500 text-xs space-y-2">
            <FaBus className="text-4xl text-slate-700 mx-auto mb-2" />
            <p className="font-semibold text-slate-400">No buses registered yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-navy-950/60 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-navy-800/80">
                  <th className="px-6 py-4">Bus Plate Number</th>
                  <th className="px-6 py-4">Seating Capacity</th>
                  <th className="px-6 py-4">Assigned Driver</th>
                  <th className="px-6 py-4">Assigned Route</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800/60 text-slate-300 text-xs">
                {filteredBuses.map((bus) => (
                  <tr key={bus.id} className="hover:bg-navy-900/20 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-100 font-mono tracking-wider">{bus.bus_number}</td>
                    <td className="px-6 py-4">{bus.capacity} seats</td>
                    <td className="px-6 py-4">
                      {bus.driver_name ? (
                        <span className="font-semibold text-slate-200">{bus.driver_name}</span>
                      ) : (
                        <span className="text-slate-600">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {bus.route_name ? (
                        <p className="font-semibold text-slate-200">
                          {bus.route_number} - <span className="text-[11px] text-slate-400 font-normal">{bus.route_name}</span>
                        </p>
                      ) : (
                        <span className="text-slate-600">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        bus.status === 'Active' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30' :
                        bus.status === 'Maintenance' ? 'bg-amber-950 text-amber-400 border border-amber-900/30' :
                        'bg-rose-950 text-rose-400 border border-rose-900/30'
                      }`}>
                        {bus.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center space-x-2.5">
                        <button
                          onClick={() => handleOpenEditModal(bus)}
                          className="p-2 bg-navy-850 hover:bg-amber-500/10 text-slate-400 hover:text-amber-400 border border-navy-800 hover:border-amber-500/20 rounded-xl transition-all"
                          title="Edit"
                        >
                          <FaEdit className="text-xs" />
                        </button>
                        <button
                          onClick={() => handleDeleteBus(bus.id)}
                          className="p-2 bg-navy-850 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border border-navy-800 hover:border-rose-500/20 rounded-xl transition-all"
                          title="Delete"
                        >
                          <FaTrash className="text-xs" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CRUD Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-md bg-navy-900 border border-navy-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-8">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-navy-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-100 text-sm uppercase tracking-wider">
                {modalType === 'add' ? 'Register New Bus' : 'Update Bus Specifications'}
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-500 hover:text-slate-200 p-1 rounded-lg hover:bg-navy-850"
              >
                <FaTimes />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs">
              
              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Bus Plate Number</label>
                <input
                  type="text"
                  required
                  value={busNumber}
                  onChange={(e) => setBusNumber(e.target.value)}
                  placeholder="e.g. KA01AB1234"
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Seating Capacity</label>
                <input
                  type="number"
                  required
                  min="5"
                  max="100"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder="e.g. 40"
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Assign Route</label>
                <select
                  value={routeId}
                  onChange={(e) => setRouteId(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none focus:border-brand-500 transition-all cursor-pointer"
                >
                  <option value="">Unassigned</option>
                  {routes.map(route => (
                    <option key={route.id} value={route.id}>{route.route_number} - {route.route_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Operations Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none focus:border-brand-500 transition-all cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Submit CTA */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-navy-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-navy-850 hover:bg-navy-800 text-slate-400 rounded-xl font-semibold border border-navy-800 hover:text-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-semibold transition-all shadow-md shadow-brand-600/15"
                >
                  {modalType === 'add' ? 'Save Bus' : 'Apply Changes'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Buses;
