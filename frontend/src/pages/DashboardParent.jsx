import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MapComponent from '../components/MapComponent';
import { 
  FaUserGraduate, 
  FaBus, 
  FaUserTie, 
  FaMapMarkerAlt, 
  FaRoute, 
  FaMoneyBillWave, 
  FaPhoneAlt, 
  FaCircle 
} from 'react-icons/fa';

const DashboardParent = () => {
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [routeStops, setRouteStops] = useState([]);
  const [busLocation, setBusLocation] = useState(null);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchParentData();
  }, []);

  // Poll bus coordinates every 5 seconds to show live movement
  useEffect(() => {
    let intervalId;
    if (selectedChild && selectedChild.bus_id) {
      fetchBusLocation();
      intervalId = setInterval(fetchBusLocation, 5000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [selectedChild]);

  const fetchParentData = async () => {
    try {
      // 1. Fetch children students
      const response = await axios.get('/students');
      const childrenList = response.data;
      setChildren(childrenList);

      if (childrenList.length > 0) {
        setSelectedChild(childrenList[0]);
        // 2. Fetch pickup stops for their route
        if (childrenList[0].route_id) {
          const stopsRes = await axios.get(`/routes/pickup/points?route_id=${childrenList[0].route_id}`);
          setRouteStops(stopsRes.data);
        }
        // 3. Fetch fees for student
        const feesRes = await axios.get(`/fees?student_id=${childrenList[0].id}`);
        setFees(feesRes.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch child details.');
    } finally {
      setLoading(false);
    }
  };

  const handleChildSelect = async (child) => {
    setSelectedChild(child);
    setRouteStops([]);
    setBusLocation(null);
    setFees([]);
    try {
      if (child.route_id) {
        const stopsRes = await axios.get(`/routes/pickup/points?route_id=${child.route_id}`);
        setRouteStops(stopsRes.data);
      }
      const feesRes = await axios.get(`/fees?student_id=${child.id}`);
      setFees(feesRes.data);
    } catch (err) {
      console.error('Error changing student tab details:', err);
    }
  };

  const fetchBusLocation = async () => {
    if (!selectedChild || !selectedChild.id) return;
    try {
      // Fetch live bus tracking coordinates
      const response = await axios.get(`/tracking/student/${selectedChild.id}`);
      setBusLocation(response.data);
    } catch (err) {
      console.warn('Failed to retrieve live coordinates, bus might be stationary.', err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-rose-500 font-semibold">{error}</div>
    );
  }

  if (children.length === 0) {
    return (
      <div className="glass-panel border-navy-800 rounded-2xl p-12 text-center max-w-xl mx-auto mt-12">
        <h3 className="text-lg font-bold text-slate-300">No Children Enrolled</h3>
        <p className="text-sm text-slate-500 mt-2">
          It looks like there are no student accounts registered under your email address yet. Please contact the school administrator to link your account.
        </p>
      </div>
    );
  }

  // Load active driver details from the tracking state or default
  const activeDriverName = busLocation?.driver_name || 'Driver Not Assigned';
  const activeDriverPhone = busLocation?.driver_phone || 'N/A';

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      
      {/* Student Selector Tab Row */}
      {children.length > 1 && (
        <div className="flex items-center space-x-3 bg-navy-900/50 p-2 rounded-2xl border border-navy-800/80">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-3">Switch Child:</span>
          {children.map((child) => (
            <button
              key={child.id}
              onClick={() => handleChildSelect(child)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                selectedChild?.id === child.id
                  ? 'bg-emerald-600/90 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
                  : 'text-slate-400 bg-navy-950/40 border-navy-800 hover:text-slate-200'
              }`}
            >
              {child.name}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Child Profile & Transport Specifics */}
        <div className="space-y-6">
          
          {/* Card 1: Student Profile */}
          <div className="glass-panel border-navy-800 rounded-2xl p-5 space-y-4 hover-card">
            <div className="flex items-center space-x-3 border-b border-navy-800/80 pb-3">
              <div className="w-10 h-10 bg-emerald-600/10 text-emerald-400 rounded-xl flex items-center justify-center text-lg">
                <FaUserGraduate />
              </div>
              <div>
                <h3 className="font-bold text-slate-200">{selectedChild.name}</h3>
                <span className="text-[10px] text-slate-500">ID: {selectedChild.student_id_card}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-y-3.5 text-xs">
              <div>
                <span className="text-slate-500">Class</span>
                <p className="font-semibold text-slate-300">{selectedChild.class_name}</p>
              </div>
              <div>
                <span className="text-slate-500">Pickup Stop</span>
                <p className="font-semibold text-slate-300 truncate" title={selectedChild.pickup_point_name || 'Unassigned'}>
                  {selectedChild.pickup_point_name || 'Unassigned'}
                </p>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500">Home Address</span>
                <p className="font-semibold text-slate-300 leading-relaxed">{selectedChild.address || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Card 2: Route & Bus Details */}
          <div className="glass-panel border-navy-800 rounded-2xl p-5 space-y-4 hover-card">
            <div className="flex items-center space-x-3 border-b border-navy-800/80 pb-3">
              <div className="w-10 h-10 bg-blue-600/10 text-blue-400 rounded-xl flex items-center justify-center text-lg">
                <FaRoute />
              </div>
              <div>
                <h3 className="font-bold text-slate-200">Transport Schedule</h3>
                <span className="text-[10px] text-slate-500">Route: {selectedChild.route_number || 'N/A'}</span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center bg-navy-950/40 p-2.5 rounded-lg border border-navy-800/30">
                <span className="text-slate-400">Assigned Route</span>
                <span className="font-semibold text-slate-200">{selectedChild.route_name || 'Unassigned'}</span>
              </div>
              <div className="flex justify-between items-center bg-navy-950/40 p-2.5 rounded-lg border border-navy-800/30">
                <span className="text-slate-400">Bus Plate No.</span>
                <span className="font-semibold text-amber-400 font-mono bg-amber-950/20 px-1.5 py-0.5 rounded border border-amber-900/30">
                  {selectedChild.bus_number || 'Unassigned'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Driver Profile & Contacts */}
          <div className="glass-panel border-navy-800 rounded-2xl p-5 space-y-4 hover-card">
            <div className="flex items-center space-x-3 border-b border-navy-800/80 pb-3">
              <div className="w-10 h-10 bg-indigo-600/10 text-indigo-400 rounded-xl flex items-center justify-center text-lg">
                <FaUserTie />
              </div>
              <div>
                <h3 className="font-bold text-slate-200">Assigned Driver</h3>
                <span className="text-[10px] text-slate-500">Fleet Operations</span>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Name</span>
                <span className="font-semibold text-slate-200">{activeDriverName}</span>
              </div>

              {activeDriverPhone !== 'N/A' && (
                <a
                  href={`tel:${activeDriverPhone}`}
                  className="flex items-center justify-center space-x-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-xl transition-all shadow-md shadow-emerald-600/10 mt-1"
                >
                  <FaPhoneAlt className="text-xs" />
                  <span>Call Driver ({activeDriverPhone})</span>
                </a>
              )}
            </div>
          </div>

          {/* Card 4: Fee Breakdown Status */}
          <div className="glass-panel border-navy-800 rounded-2xl p-5 space-y-4 hover-card">
            <div className="flex items-center space-x-3 border-b border-navy-800/80 pb-3">
              <div className="w-10 h-10 bg-rose-600/10 text-rose-400 rounded-xl flex items-center justify-center text-lg">
                <FaMoneyBillWave />
              </div>
              <div>
                <h3 className="font-bold text-slate-200">Transport Fee Status</h3>
                <span className="text-[10px] text-slate-500">Billing Log</span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {fees.length === 0 ? (
                <p className="text-center py-2 text-slate-500">No invoices generated</p>
              ) : (
                fees.map((fee) => (
                  <div key={fee.id} className="flex justify-between items-center bg-navy-950/40 p-3 rounded-xl border border-navy-800/50">
                    <div>
                      <p className="font-bold text-slate-200">₹{parseFloat(fee.amount).toLocaleString()}</p>
                      <span className="text-[10px] text-slate-500">Due: {fee.due_date}</span>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      fee.status === 'Paid' ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/40' :
                      fee.status === 'Pending' ? 'bg-amber-950/80 text-amber-400 border border-amber-800/40' :
                      'bg-rose-950/80 text-rose-400 border border-rose-800/40'
                    }`}>
                      {fee.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Live GPS Map Area */}
        <div className="xl:col-span-2 flex flex-col space-y-4 h-[780px]">
          <div className="glass-panel border-navy-800 rounded-2xl p-4 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Live Bus Tracker</h3>
              <p className="text-xs text-slate-500 mt-0.5">Real-time GPS updates for Route {selectedChild.route_number || 'N/A'}</p>
            </div>
            
            {/* Live Indicator Badge */}
            <div className="flex items-center space-x-2 bg-emerald-950/40 px-3.5 py-1.5 border border-emerald-800/40 rounded-full">
              <FaCircle className="text-[8px] text-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">GPS Live Feed</span>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            {selectedChild.bus_id ? (
              <MapComponent 
                routeStops={routeStops} 
                busLocation={busLocation} 
                showPath={true} 
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center glass-panel border-navy-800 rounded-2xl text-slate-500 p-8">
                <FaBus className="text-4xl text-slate-600 mb-3" />
                <h4 className="font-bold text-sm">No Bus Assigned</h4>
                <p className="text-xs mt-1 text-center">There is no active bus assigned to this student route yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardParent;
