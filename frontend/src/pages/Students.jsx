import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaPlus, FaSearch, FaEdit, FaTrash, FaEye, FaTimes, FaGraduationCap } from 'react-icons/fa';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [buses, setBuses] = useState([]);
  const [pickups, setPickups] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [routeFilter, setRouteFilter] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' | 'edit' | 'view'
  const [currentStudent, setCurrentStudent] = useState(null);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form Fields
  const [studentIdCard, setStudentIdCard] = useState('');
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [phone, setPhone] = useState('');
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [address, setAddress] = useState('');
  const [routeId, setRouteId] = useState('');
  const [busId, setBusId] = useState('');
  const [pickupPointId, setPickupPointId] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch student listings and setup dropdown values (routes, buses, stops)
  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentRes, routeRes, busRes, pickupRes] = await Promise.all([
        axios.get('/students'),
        axios.get('/routes'),
        axios.get('/buses'),
        axios.get('/routes/pickup/points')
      ]);
      setStudents(studentRes.data);
      setRoutes(routeRes.data);
      setBuses(busRes.data);
      setPickups(pickupRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch data directory.');
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setStudentIdCard('');
    setName('');
    setClassName('');
    setPhone('');
    setParentName('');
    setParentEmail('');
    setParentPhone('');
    setAddress('');
    setRouteId('');
    setBusId('');
    setPickupPointId('');
    setError('');
  };

  const handleOpenAddModal = () => {
    clearForm();
    setModalType('add');
    setShowModal(true);
  };

  const handleOpenEditModal = (student) => {
    clearForm();
    setCurrentStudent(student);
    setStudentIdCard(student.student_id_card || '');
    setName(student.name || '');
    setClassName(student.class_name || '');
    setPhone(student.phone || '');
    setParentName(student.parent_name || '');
    setParentEmail(student.parent_email || '');
    setParentPhone(student.parent_phone || '');
    setAddress(student.address || '');
    setRouteId(student.route_id || '');
    setBusId(student.bus_id || '');
    setPickupPointId(student.pickup_point_id || '');
    setModalType('edit');
    setShowModal(true);
  };

  const handleOpenViewModal = (student) => {
    setCurrentStudent(student);
    setModalType('view');
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      student_id_card: studentIdCard,
      name,
      class_name: className,
      phone,
      parent_name: parentName,
      parent_email: parentEmail,
      parent_phone: parentPhone,
      address,
      route_id: routeId ? parseInt(routeId) : null,
      bus_id: busId ? parseInt(busId) : null,
      pickup_point_id: pickupPointId ? parseInt(pickupPointId) : null
    };

    try {
      if (modalType === 'add') {
        await axios.post('/students', payload);
        setSuccess('Student added successfully.');
      } else {
        await axios.put(`/students/${currentStudent.id}`, payload);
        setSuccess('Student details updated.');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to submit form.');
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm('Are you sure you want to remove this student? This operation is permanent.')) return;
    setError('');
    setSuccess('');
    try {
      await axios.delete(`/students/${id}`);
      setSuccess('Student record deleted successfully.');
      fetchData();
    } catch (err) {
      console.error(err);
      setError('Failed to delete student.');
    }
  };

  // Search and Filter Logic
  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.student_id_card.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.parent_name && student.parent_name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesRoute = routeFilter === '' || student.route_id === parseInt(routeFilter);

    return matchesSearch && matchesRoute;
  });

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

      {/* Toolbar Area */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto flex-1 max-w-xl">
          {/* Search bar */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 text-xs">
              <FaSearch />
            </span>
            <input
              type="text"
              placeholder="Search by Name, ID, or Parent..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-navy-900/60 border border-navy-800 rounded-2xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-brand-500 transition-all focus:ring-2 focus:ring-brand-500/10"
            />
          </div>

          {/* Route filter */}
          <select
            value={routeFilter}
            onChange={(e) => setRouteFilter(e.target.value)}
            className="bg-navy-900/60 border border-navy-800 rounded-2xl px-4 py-2.5 text-xs text-slate-400 outline-none focus:border-brand-500 transition-all cursor-pointer"
          >
            <option value="">All Routes</option>
            {routes.map(route => (
              <option key={route.id} value={route.id}>{route.route_number} - {route.route_name}</option>
            ))}
          </select>
        </div>

        {/* Add Student Button */}
        <button
          onClick={handleOpenAddModal}
          className="w-full sm:w-auto bg-brand-600 hover:bg-brand-500 text-white font-semibold px-5 py-2.5 rounded-2xl text-xs transition-all shadow-md shadow-brand-600/25 flex items-center justify-center space-x-2"
        >
          <FaPlus />
          <span>Add New Student</span>
        </button>
      </div>

      {/* Data Table */}
      <div className="glass-panel border-navy-800 rounded-3xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-20 text-slate-500 text-xs space-y-2">
            <FaGraduationCap className="text-4xl text-slate-700 mx-auto mb-2" />
            <p className="font-semibold text-slate-400">No student records found</p>
            <p className="text-[10px]">Try adjusting your search criteria or add a student.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-navy-950/60 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-navy-800/80">
                  <th className="px-6 py-4">Student ID</th>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">Class</th>
                  <th className="px-6 py-4">Assigned Route</th>
                  <th className="px-6 py-4">Assigned Bus</th>
                  <th className="px-6 py-4">Parent Name</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800/60 text-slate-300 text-xs">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-navy-900/20 transition-colors">
                    <td className="px-6 py-4 font-semibold text-brand-400 font-mono">{student.student_id_card}</td>
                    <td className="px-6 py-4 font-bold text-slate-100">{student.name}</td>
                    <td className="px-6 py-4">{student.class_name}</td>
                    <td className="px-6 py-4">
                      {student.route_name ? (
                        <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-900/50">
                          {student.route_number}
                        </span>
                      ) : (
                        <span className="text-slate-600">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {student.bus_number ? (
                        <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-900/50 font-mono">
                          {student.bus_number}
                        </span>
                      ) : (
                        <span className="text-slate-600">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p>{student.parent_name}</p>
                      <span className="text-[10px] text-slate-500">{student.parent_phone}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center space-x-2.5">
                        <button
                          onClick={() => handleOpenViewModal(student)}
                          className="p-2 bg-navy-850 hover:bg-brand-500/10 text-slate-400 hover:text-brand-400 border border-navy-800 hover:border-brand-500/20 rounded-xl transition-all"
                          title="View Profile"
                        >
                          <FaEye className="text-xs" />
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(student)}
                          className="p-2 bg-navy-850 hover:bg-amber-500/10 text-slate-400 hover:text-amber-400 border border-navy-800 hover:border-amber-500/20 rounded-xl transition-all"
                          title="Edit"
                        >
                          <FaEdit className="text-xs" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(student.id)}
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

      {/* CRUD Overlay Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl bg-navy-900 border border-navy-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-8 max-h-[90vh]">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-navy-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-100 text-sm uppercase tracking-wider">
                {modalType === 'add' ? 'Add New Student' : modalType === 'edit' ? 'Modify Student Details' : 'Student Full Profile'}
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-500 hover:text-slate-200 p-1 rounded-lg hover:bg-navy-850"
              >
                <FaTimes />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              {modalType === 'view' ? (
                // View Profile Layout
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2 flex items-center space-x-4 bg-navy-950/40 p-4 border border-navy-800 rounded-2xl">
                    <div className="w-12 h-12 rounded-full bg-brand-600/10 text-brand-400 flex items-center justify-center text-2xl font-bold border border-brand-500/20">
                      {currentStudent.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-100">{currentStudent.name}</h4>
                      <p className="text-[10px] text-slate-500">Student ID card: {currentStudent.student_id_card}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-slate-500">Class & Grade</span>
                    <p className="font-semibold text-slate-300">{currentStudent.class_name}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-500">Student Phone</span>
                    <p className="font-semibold text-slate-300">{currentStudent.phone || 'N/A'}</p>
                  </div>
                  
                  <div className="col-span-2 grid grid-cols-3 gap-4 bg-navy-950/20 p-4 border border-navy-800/50 rounded-2xl">
                    <h5 className="col-span-3 text-[10px] font-bold text-brand-400 uppercase tracking-wider border-b border-navy-800/80 pb-1">Transport Allocations</h5>
                    <div>
                      <span className="text-slate-500">Assigned Route</span>
                      <p className="font-semibold text-slate-300 mt-0.5">{currentStudent.route_name ? `${currentStudent.route_number} - ${currentStudent.route_name}` : 'Unassigned'}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Assigned Bus</span>
                      <p className="font-semibold text-slate-300 mt-0.5">{currentStudent.bus_number || 'Unassigned'}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Pickup Stop</span>
                      <p className="font-semibold text-slate-300 mt-0.5">{currentStudent.pickup_point_name || 'Unassigned'}</p>
                    </div>
                  </div>

                  <div className="col-span-2 grid grid-cols-2 gap-4 bg-navy-950/20 p-4 border border-navy-800/50 rounded-2xl">
                    <h5 className="col-span-2 text-[10px] font-bold text-indigo-400 uppercase tracking-wider border-b border-navy-800/80 pb-1">Parent Information</h5>
                    <div>
                      <span className="text-slate-500">Parent Name</span>
                      <p className="font-semibold text-slate-300 mt-0.5">{currentStudent.parent_name}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Parent Phone</span>
                      <p className="font-semibold text-slate-300 mt-0.5">{currentStudent.parent_phone}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500">Parent Email</span>
                      <p className="font-semibold text-slate-300 mt-0.5">{currentStudent.parent_email}</p>
                    </div>
                  </div>

                  <div className="col-span-2 space-y-1">
                    <span className="text-slate-500">Home Address</span>
                    <p className="font-semibold text-slate-300 leading-relaxed">{currentStudent.address || 'N/A'}</p>
                  </div>

                  {/* Close / Back to List CTA */}
                  <div className="col-span-2 flex justify-end pt-4 border-t border-navy-800/80 mt-2">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-5 py-2.5 bg-navy-850 hover:bg-navy-800 text-slate-300 rounded-xl font-semibold border border-navy-800 transition-all cursor-pointer"
                    >
                      Back to List
                    </button>
                  </div>
                </div>
              ) : (
                // Add / Edit Form
                <form onSubmit={handleFormSubmit} className="space-y-6">
                  
                  {/* Basic Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <h4 className="col-span-1 sm:col-span-2 text-[10px] font-bold text-brand-400 uppercase tracking-wider border-b border-navy-800/80 pb-1">Student Details</h4>
                    
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Student ID Code</label>
                      <input
                        type="text"
                        required
                        value={studentIdCard}
                        onChange={(e) => setStudentIdCard(e.target.value)}
                        placeholder="e.g. STD202615"
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Student Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Class / Grade</label>
                      <input
                        type="text"
                        required
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        placeholder="e.g. Class 10"
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Student Phone Number</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Contact Number (Optional)"
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Parent Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <h4 className="col-span-1 sm:col-span-2 text-[10px] font-bold text-indigo-400 uppercase tracking-wider border-b border-navy-800/80 pb-1">Parent Guardian Contact Details</h4>
                    
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Parent Email (Required for Portal Login)</label>
                      <input
                        type="email"
                        required
                        value={parentEmail}
                        onChange={(e) => setParentEmail(e.target.value)}
                        placeholder="parent@example.com"
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Parent Name</label>
                      <input
                        type="text"
                        required
                        value={parentName}
                        onChange={(e) => setParentName(e.target.value)}
                        placeholder="Parent / Guardian Name"
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Parent Phone</label>
                      <input
                        type="text"
                        value={parentPhone}
                        onChange={(e) => setParentPhone(e.target.value)}
                        placeholder="Phone Number"
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Home Address</label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Residential Address"
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-brand-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Route & Bus Dropdowns */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <h4 className="col-span-1 sm:col-span-3 text-[10px] font-bold text-amber-400 uppercase tracking-wider border-b border-navy-800/80 pb-1">Transport & Route Assignment</h4>
                    
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Route Path</label>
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
                      <label className="block text-slate-400 mb-1.5 font-medium">Assigned Bus</label>
                      <select
                        value={busId}
                        onChange={(e) => setBusId(e.target.value)}
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none focus:border-brand-500 transition-all cursor-pointer"
                      >
                        <option value="">Unassigned</option>
                        {buses.map(bus => (
                          <option key={bus.id} value={bus.id}>{bus.bus_number} ({bus.status})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Pickup Point Stop</label>
                      <select
                        value={pickupPointId}
                        onChange={(e) => setPickupPointId(e.target.value)}
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none focus:border-brand-500 transition-all cursor-pointer"
                      >
                        <option value="">Unassigned</option>
                        {pickups
                          // Filter stops based on selected route to keep assignments logical
                          .filter(p => !routeId || p.route_id === parseInt(routeId))
                          .map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({p.landmark})</option>
                          ))
                        }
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
                      {modalType === 'add' ? 'Save Student' : 'Apply Changes'}
                    </button>
                  </div>

                </form>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Students;
