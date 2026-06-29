import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaPlus, FaSearch, FaEdit, FaTrash, FaIdCard, FaTimes } from 'react-icons/fa';

const Drivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' | 'edit'
  const [currentDriver, setCurrentDriver] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [driverIdCard, setDriverIdCard] = useState('');
  const [phone, setPhone] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [experience, setExperience] = useState('');
  const [busId, setBusId] = useState('');
  const [status, setStatus] = useState('Active');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [driverRes, busRes] = await Promise.all([
        axios.get('/drivers'),
        axios.get('/buses')
      ]);
      setDrivers(driverRes.data);
      setBuses(busRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load driver directory.');
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setName('');
    setDriverIdCard('');
    setPhone('');
    setLicenseNumber('');
    setExperience('');
    setBusId('');
    setStatus('Active');
    setError('');
  };

  const handleOpenAddModal = () => {
    clearForm();
    setModalType('add');
    setShowModal(true);
  };

  const handleOpenEditModal = (driver) => {
    clearForm();
    setCurrentDriver(driver);
    setName(driver.name || '');
    setDriverIdCard(driver.driver_id_card || '');
    setPhone(driver.phone || '');
    setLicenseNumber(driver.license_number || '');
    setExperience(driver.experience || '');
    setBusId(driver.bus_id || '');
    setStatus(driver.status || 'Active');
    setModalType('edit');
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      name,
      driver_id_card: driverIdCard,
      phone,
      license_number: licenseNumber,
      experience: parseInt(experience),
      bus_id: busId ? parseInt(busId) : null,
      status
    };

    try {
      if (modalType === 'add') {
        await axios.post('/drivers', payload);
        setSuccess('Driver registered successfully.');
      } else {
        await axios.put(`/drivers/${currentDriver.id}`, payload);
        setSuccess('Driver profile updated.');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error processing request.');
    }
  };

  const handleDeleteDriver = async (id) => {
    if (!window.confirm('Are you sure you want to remove this driver?')) return;
    setError('');
    setSuccess('');
    try {
      await axios.delete(`/drivers/${id}`);
      setSuccess('Driver profile deleted.');
      fetchData();
    } catch (err) {
      console.error(err);
      setError('Failed to delete driver.');
    }
  };

  const filteredDrivers = drivers.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.driver_id_card.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.license_number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      
      {/* Alert Banners */}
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
            placeholder="Search by Name, Driver ID, or License..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-navy-900/60 border border-navy-800 rounded-2xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-505 outline-none focus:border-brand-500 transition-all focus:ring-2 focus:ring-brand-500/10"
          />
        </div>

        {/* Action Button */}
        <button
          onClick={handleOpenAddModal}
          className="w-full sm:w-auto bg-brand-600 hover:bg-brand-500 text-white font-semibold px-5 py-2.5 rounded-2xl text-xs transition-all shadow-md shadow-brand-600/25 flex items-center justify-center space-x-2"
        >
          <FaPlus />
          <span>Add New Driver</span>
        </button>
      </div>

      {/* Roster Listing */}
      <div className="glass-panel border-navy-800 rounded-3xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredDrivers.length === 0 ? (
          <div className="text-center py-20 text-slate-500 text-xs space-y-2">
            <FaIdCard className="text-4xl text-slate-700 mx-auto mb-2" />
            <p className="font-semibold text-slate-400">No driver records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-navy-950/60 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-navy-800/80">
                  <th className="px-6 py-4">Driver ID</th>
                  <th className="px-6 py-4">Driver Name</th>
                  <th className="px-6 py-4">Phone Number</th>
                  <th className="px-6 py-4">License Number</th>
                  <th className="px-6 py-4">Experience</th>
                  <th className="px-6 py-4">Assigned Bus</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800/60 text-slate-300 text-xs">
                {filteredDrivers.map((driver) => (
                  <tr key={driver.id} className="hover:bg-navy-900/20 transition-colors">
                    <td className="px-6 py-4 font-semibold text-brand-400 font-mono">{driver.driver_id_card}</td>
                    <td className="px-6 py-4 font-bold text-slate-100">{driver.name}</td>
                    <td className="px-6 py-4 font-mono">{driver.phone}</td>
                    <td className="px-6 py-4 font-mono text-slate-400">{driver.license_number}</td>
                    <td className="px-6 py-4">{driver.experience} Years</td>
                    <td className="px-6 py-4">
                      {driver.bus_number ? (
                        <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-900/50 font-mono">
                          {driver.bus_number}
                        </span>
                      ) : (
                        <span className="text-slate-600">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        driver.status === 'Active' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30' :
                        driver.status === 'On Leave' ? 'bg-amber-950 text-amber-400 border border-amber-900/30' :
                        'bg-rose-950 text-rose-400 border border-rose-900/30'
                      }`}>
                        {driver.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center space-x-2.5">
                        <button
                          onClick={() => handleOpenEditModal(driver)}
                          className="p-2 bg-navy-850 hover:bg-amber-500/10 text-slate-400 hover:text-amber-400 border border-navy-800 hover:border-amber-500/20 rounded-xl transition-all"
                          title="Edit"
                        >
                          <FaEdit className="text-xs" />
                        </button>
                        <button
                          onClick={() => handleDeleteDriver(driver.id)}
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
          <div className="w-full max-w-lg bg-navy-900 border border-navy-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-8">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-navy-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-100 text-sm uppercase tracking-wider">
                {modalType === 'add' ? 'Register New Driver' : 'Update Driver Credentials'}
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
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Driver Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ramesh Gowda"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Driver ID Code</label>
                  <input
                    type="text"
                    required
                    value={driverIdCard}
                    onChange={(e) => setDriverIdCard(e.target.value)}
                    placeholder="e.g. DRV045"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9900112233"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">License Number</label>
                  <input
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="e.g. DL-KA0112345"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Experience (Years)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g. 5"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Assign Bus</label>
                  <select
                    value={busId}
                    onChange={(e) => setBusId(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none focus:border-brand-500 transition-all cursor-pointer"
                  >
                    <option value="">None</option>
                    {buses.map(bus => (
                      <option key={bus.id} value={bus.id}>{bus.bus_number}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Duty Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none focus:border-brand-500 transition-all cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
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
                  {modalType === 'add' ? 'Register Driver' : 'Save Changes'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Drivers;
