import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaSignOutAlt, FaBell, FaUserCircle } from 'react-icons/fa';
import axios from 'axios';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Dynamic headers based on URL pathing
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return user?.role === 'admin' ? 'Administrative Control Center' : 'Parent Visibility Portal';
    if (path === '/students') return 'Student Information Catalog';
    if (path === '/drivers') return 'Transport Fleet Drivers Directory';
    if (path === '/buses') return 'Active Fleet Buses Management';
    if (path === '/routes') return 'Route Pathings & Stop Landmarks';
    if (path === '/assignments') return 'Student Assignment Matrix';
    if (path === '/tracking') return 'Real-Time GPS Fleet Tracking';
    if (path === '/fees') return 'Student Fee Collection Registers';
    if (path === '/notifications') return 'Broadcaster & Broadcast Log';
    if (path === '/reports') return 'CSV Performance Reports Export';
    return 'Transport Management Dashboard';
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('/notifications');
      setNotifications(response.data.slice(0, 5)); // Keep only latest 5
    } catch (err) {
      console.error('Error fetching notifications inside navbar:', err);
    }
  };

  return (
    <header className="h-16 border-b border-navy-800/80 bg-navy-900/40 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-20">
      {/* Dynamic Header Description */}
      <div>
        <h2 className="font-bold text-lg text-slate-100 animate-fade-in">
          {getPageTitle()}
        </h2>
      </div>

      {/* User Controls & Alert Dropdown */}
      <div className="flex items-center space-x-6">
        {/* Notification Bell Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-navy-800/50 rounded-xl transition-all relative"
            title="View Alerts"
          >
            <FaBell className="text-lg" />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full border border-navy-900" />
            )}
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-3 w-80 glass-panel border border-navy-800 rounded-2xl shadow-2xl py-3 z-50 animate-fade-in">
              <div className="px-4 pb-2 border-b border-navy-800/85 flex justify-between items-center">
                <span className="text-xs font-bold uppercase text-brand-400 tracking-wider">Latest Alerts</span>
                <span className="text-[10px] bg-brand-950 text-brand-400 px-1.5 py-0.5 rounded border border-brand-900">
                  {notifications.length} notifications
                </span>
              </div>
              <div className="max-h-60 overflow-y-auto mt-2">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    No active notifications
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className="px-4 py-2.5 border-b border-navy-800/50 hover:bg-navy-800/30 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <span className={`text-[9px] font-bold px-1.5 py-0.25 rounded uppercase ${
                          notif.type === 'Delay' ? 'bg-amber-950/80 text-amber-400 border border-amber-800/40' :
                          notif.type === 'Fee Due' ? 'bg-rose-950/80 text-rose-400 border border-rose-800/40' :
                          notif.type === 'Route Change' ? 'bg-cyan-950/80 text-cyan-400 border border-cyan-800/40' :
                          'bg-slate-800 text-slate-400 border border-slate-700/50'
                        }`}>
                          {notif.type}
                        </span>
                        <span className="text-[9px] text-slate-500">
                          {new Date(notif.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{notif.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Info Capsule */}
        <div className="flex items-center space-x-3 px-3 py-1.5 border border-navy-800/80 bg-navy-950/40 rounded-2xl">
          <FaUserCircle className="text-xl text-brand-500" />
          <div className="text-left hidden md:block">
            <p className="text-xs font-semibold text-slate-200">{user?.name}</p>
          </div>
        </div>

        {/* Logout CTA */}
        <button
          onClick={logout}
          className="flex items-center space-x-2 text-slate-400 hover:text-rose-400 bg-navy-950/40 hover:bg-rose-500/10 border border-navy-800/80 hover:border-rose-500/20 px-3.5 py-2 rounded-2xl text-xs font-medium transition-all duration-200"
          title="Sign Out"
        >
          <FaSignOutAlt />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
