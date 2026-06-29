import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaBus, 
  FaRoute, 
  FaUserGraduate, 
  FaUserTie, 
  FaMapMarkedAlt, 
  FaMoneyBillWave, 
  FaFileAlt, 
  FaBell, 
  FaTasks, 
  FaChartPie 
} from 'react-icons/fa';

const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  const isAdmin = user.role === 'admin';

  const adminLinks = [
    { path: '/', label: 'Dashboard', icon: <FaChartPie /> },
    { path: '/students', label: 'Students', icon: <FaUserGraduate /> },
    { path: '/drivers', label: 'Drivers', icon: <FaUserTie /> },
    { path: '/buses', label: 'Buses', icon: <FaBus /> },
    { path: '/routes', label: 'Routes & Stops', icon: <FaRoute /> },
    { path: '/assignments', label: 'Assignments', icon: <FaTasks /> },
    { path: '/tracking', label: 'Live Tracking', icon: <FaMapMarkedAlt /> },
    { path: '/fees', label: 'Fee Management', icon: <FaMoneyBillWave /> },
    { path: '/notifications', label: 'Notifications', icon: <FaBell /> },
    { path: '/reports', label: 'Reports Export', icon: <FaFileAlt /> },
  ];

  const parentLinks = [
    { path: '/', label: 'My Child Portal', icon: <FaUserGraduate /> },
    { path: '/tracking', label: 'Track Bus', icon: <FaMapMarkedAlt /> },
    { path: '/fees', label: 'Fees Status', icon: <FaMoneyBillWave /> },
    { path: '/notifications', label: 'Notifications', icon: <FaBell /> },
  ];

  const links = isAdmin ? adminLinks : parentLinks;

  return (
    <aside className="w-64 glass-panel border-r border-navy-800/80 flex flex-col h-screen fixed left-0 top-0 z-30">
      {/* Brand Header */}
      <div className="p-6 border-b border-navy-800/80 flex items-center space-x-3">
        <div className="p-2 bg-brand-600 rounded-lg text-white text-xl">
          <FaBus />
        </div>
        <div>
          <h1 className="font-bold text-sm tracking-tight bg-gradient-to-r from-white to-brand-300 bg-clip-text text-transparent uppercase">
            Sri Gouthami
          </h1>
          <p className="text-[9px] text-brand-400 uppercase tracking-wider font-semibold">
            Educational Institutions
          </p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end
            className={({ isActive }) =>
              `flex items-center space-x-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-brand-600/90 text-white shadow-lg shadow-brand-600/20'
                  : 'text-slate-400 hover:bg-navy-800/60 hover:text-slate-100'
              }`
            }
          >
            <span className="text-base">{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer Profile Snapshot */}
      <div className="p-4 border-t border-navy-800/80 bg-navy-950/40">
        <div className="flex items-center space-x-3 px-2 py-1">
          <div className="w-9 h-9 rounded-full bg-brand-800 flex items-center justify-center font-bold text-slate-100 border border-brand-500/20">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-200 truncate">{user.name}</p>
            <span className="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded bg-brand-950 text-brand-400 border border-brand-800/50 uppercase mt-0.5">
              {user.role}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
