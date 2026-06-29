import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUserEdit, FaTasks, FaRoute, FaUserCheck, FaChevronDown, FaChevronUp } from 'react-icons/fa';

const Assignments = () => {
  const [students, setStudents] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [buses, setBuses] = useState([]);
  const [pickups, setPickups] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('matrix'); // 'matrix' | 'roster'
  const [expandedRoute, setExpandedRoute] = useState(null); // ID of expanded route card
  
  // Assignment edit states
  const [editingStudent, setEditingStudent] = useState(null);
  const [routeId, setRouteId] = useState('');
  const [busId, setBusId] = useState('');
  const [pickupId, setPickupId] = useState('');

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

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
      setError('Failed to fetch allocations directory.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = (student) => {
    setEditingStudent(student);
    setRouteId(student.route_id || '');
    setBusId(student.bus_id || '');
    setPickupId(student.pickup_point_id || '');
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setEditingStudent(null);
  };

  const handleSaveAssignment = async (studentId) => {
    setError('');
    setSuccess('');
    const payload = {
      route_id: routeId ? parseInt(routeId) : null,
      bus_id: busId ? parseInt(busId) : null,
      pickup_point_id: pickupId ? parseInt(pickupId) : null
    };

    try {
      await axios.put(`/students/${studentId}`, payload);
      setSuccess('Assignments successfully applied.');
      setEditingStudent(null);
      fetchData();
    } catch (err) {
      console.error(err);
      setError('Failed to apply assignments.');
    }
  };

  const toggleRouteExpand = (routeId) => {
    if (expandedRoute === routeId) {
      setExpandedRoute(null);
    } else {
      setExpandedRoute(routeId);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-xs">
      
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

      {/* Tab Switcher Toolbar */}
      <div className="flex border-b border-navy-800">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`flex items-center space-x-2 px-6 py-3 border-b-2 font-bold uppercase tracking-wider text-[11px] transition-all ${
            activeTab === 'matrix'
              ? 'border-brand-500 text-slate-100 bg-brand-500/5'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <FaTasks /> <span>Allocation Matrix</span>
        </button>
        <button
          onClick={() => setActiveTab('roster')}
          className={`flex items-center space-x-2 px-6 py-3 border-b-2 font-bold uppercase tracking-wider text-[11px] transition-all ${
            activeTab === 'roster'
              ? 'border-brand-500 text-slate-100 bg-brand-500/5'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <FaRoute /> <span>Route-Wise student Roster</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : activeTab === 'matrix' ? (
        
        /* Tab 1: Allocation Matrix Table */
        <div className="glass-panel border-navy-800 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-navy-950/60 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-navy-800/80">
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Assigned Route</th>
                  <th className="px-6 py-4">Assigned Bus</th>
                  <th className="px-6 py-4">Pickup Stop</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800/60 text-slate-300">
                {students.map((student) => {
                  const isEditing = editingStudent?.id === student.id;
                  return (
                    <tr key={student.id} className="hover:bg-navy-900/10 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-100">
                        <p>{student.name}</p>
                        <span className="text-[10px] text-slate-500 font-normal">ID: {student.student_id_card} | {student.class_name}</span>
                      </td>

                      {/* Route Assignment field */}
                      <td className="px-6 py-4">
                        {isEditing ? (
                          <select
                            value={routeId}
                            onChange={(e) => setRouteId(e.target.value)}
                            className="bg-navy-950 border border-navy-800 rounded-lg p-1.5 text-slate-300 outline-none"
                          >
                            <option value="">Unassigned</option>
                            {routes.map(r => <option key={r.id} value={r.id}>{r.route_number} - {r.route_name}</option>)}
                          </select>
                        ) : student.route_name ? (
                          <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-900/50">
                            {student.route_number} - {student.route_name}
                          </span>
                        ) : (
                          <span className="text-slate-600 italic">Unassigned</span>
                        )}
                      </td>

                      {/* Bus Assignment field */}
                      <td className="px-6 py-4">
                        {isEditing ? (
                          <select
                            value={busId}
                            onChange={(e) => setBusId(e.target.value)}
                            className="bg-navy-950 border border-navy-800 rounded-lg p-1.5 text-slate-300 outline-none"
                          >
                            <option value="">Unassigned</option>
                            {buses.map(b => <option key={b.id} value={b.id}>{b.bus_number}</option>)}
                          </select>
                        ) : student.bus_number ? (
                          <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-900/50 font-mono">
                            {student.bus_number}
                          </span>
                        ) : (
                          <span className="text-slate-600 italic">Unassigned</span>
                        )}
                      </td>

                      {/* Stop Assignment field */}
                      <td className="px-6 py-4">
                        {isEditing ? (
                          <select
                            value={pickupId}
                            onChange={(e) => setPickupId(e.target.value)}
                            className="bg-navy-950 border border-navy-800 rounded-lg p-1.5 text-slate-300 outline-none"
                          >
                            <option value="">Unassigned</option>
                            {pickups
                              .filter(p => !routeId || p.route_id === parseInt(routeId))
                              .map(p => <option key={p.id} value={p.id}>{p.name}</option>)
                            }
                          </select>
                        ) : student.pickup_point_name ? (
                          <span className="text-slate-300 font-semibold">{student.pickup_point_name}</span>
                        ) : (
                          <span className="text-slate-600 italic">Unassigned</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        {isEditing ? (
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              onClick={() => handleSaveAssignment(student.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-all font-semibold flex items-center space-x-1"
                            >
                              <FaUserCheck /> <span>Save</span>
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="px-2.5 py-1 bg-navy-800 hover:bg-navy-700 text-slate-400 rounded-lg transition-all font-semibold"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="text-center">
                            <button
                              onClick={() => handleStartEdit(student)}
                              className="p-2 bg-navy-850 hover:bg-brand-500/10 text-slate-400 hover:text-brand-400 border border-navy-800 rounded-xl transition-all"
                              title="Modify Assignment"
                            >
                              <FaUserEdit className="text-xs" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      ) : (
        
        /* Tab 2: Route-Wise student Roster Card Tree */
        <div className="space-y-4 max-w-4xl mx-auto">
          {routes.map((route) => {
            // Filter students assigned to this route
            const routeStudents = students.filter(s => s.route_id === route.id);
            const isExpanded = expandedRoute === route.id;
            
            // Find active bus plate and driver name linked to this route
            // In our query, getRoutes joins buses on route_id
            const assignedBusPlate = route.bus_number || 'Unassigned';
            // Let's locate the driver name from driver list assigned to this bus
            const assignedBus = buses.find(b => b.route_id === route.id);
            const assignedDriver = assignedBus?.driver_name || 'Driver Unassigned';

            return (
              <div key={route.id} className="glass-panel border-navy-800 rounded-2xl overflow-hidden hover:border-navy-700 transition-all">
                {/* Header Selector bar */}
                <div 
                  onClick={() => toggleRouteExpand(route.id)}
                  className="px-6 py-4 flex items-center justify-between cursor-pointer bg-navy-950/20 hover:bg-navy-900/10 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <span className="text-[10px] bg-brand-500/10 text-brand-400 px-2 py-0.5 rounded border border-brand-500/20 font-bold uppercase">
                      {route.route_number}
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-100">{route.route_name}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Start: {route.start_location} | Distance: {route.distance} km</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-6 text-[10px]">
                    <div className="text-right hidden sm:block">
                      <span className="text-slate-500 uppercase tracking-wider block">Assigned Students</span>
                      <span className="text-xs font-bold text-slate-200">{routeStudents.length} Students</span>
                    </div>
                    {isExpanded ? <FaChevronUp className="text-slate-400" /> : <FaChevronDown className="text-slate-400" />}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="p-6 border-t border-navy-850 bg-navy-950/30 space-y-5 animate-fade-in">
                    {/* Fleet Stats Banner */}
                    <div className="grid grid-cols-2 gap-4 bg-navy-950/50 p-4 border border-navy-800 rounded-xl max-w-xl text-[10px] uppercase">
                      <div>
                        <span className="text-slate-500 block">Assigned Fleet Bus</span>
                        <span className="text-xs font-bold text-amber-400 font-mono mt-0.5 block">{assignedBusPlate}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Route Duty Driver</span>
                        <span className="text-xs font-bold text-slate-200 mt-0.5 block">{assignedDriver}</span>
                      </div>
                    </div>

                    {/* Student List */}
                    <div className="space-y-2.5">
                      <h5 className="font-bold text-slate-400 uppercase tracking-wider text-[9px] border-b border-navy-800 pb-1">Traveling Students</h5>
                      {routeStudents.length === 0 ? (
                        <p className="text-slate-600 italic py-2">No students assigned to this route route path.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {routeStudents.map((st) => (
                            <div key={st.id} className="p-3 border border-navy-800 bg-navy-900/40 rounded-xl space-y-1">
                              <p className="font-bold text-slate-200 text-xs">{st.name}</p>
                              <p className="text-[10px] text-slate-500">{st.class_name} | ID: {st.student_id_card}</p>
                              {st.pickup_point_name && (
                                <p className="text-[10px] text-brand-400 pt-0.5">Stop: {st.pickup_point_name}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default Assignments;
