import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaBell, FaInfoCircle } from 'react-icons/fa';

const ParentNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('/notifications');
      setNotifications(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch notice alerts.');
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="space-y-6 animate-fade-in text-xs max-w-2xl mx-auto pb-12">
      
      <div className="glass-panel border-navy-800 rounded-3xl p-5 flex items-center space-x-3.5 bg-navy-950/20">
        <FaInfoCircle className="text-lg text-emerald-400" />
        <div>
          <h4 className="font-bold text-slate-200">School Transport Broadcast Feed</h4>
          <p className="text-slate-400 leading-relaxed text-[11px] mt-0.5">
            This dashboard displays critical scheduling notifications, bus arrival delays, pickup stop adjustments, and fee reminders dispatch records from school administration.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {notifications.length === 0 ? (
          <div className="text-center py-16 text-slate-500 border border-navy-800 rounded-3xl glass-panel">
            <FaBell className="text-3xl text-slate-700 mx-auto mb-2" />
            <p>No new broadcasts available.</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div 
              key={notif.id} 
              className="glass-panel border-navy-800/80 rounded-2xl p-5 hover:border-navy-700/60 transition-all flex items-start justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className={`text-[9px] font-bold px-1.5 py-0.25 rounded uppercase ${
                    notif.type === 'Delay' ? 'bg-amber-950/80 text-amber-400 border border-amber-800/40' :
                    notif.type === 'Fee Due' ? 'bg-rose-950/80 text-rose-400 border border-rose-800/40' :
                    notif.type === 'Route Change' ? 'bg-cyan-950/80 text-cyan-400 border border-cyan-800/40' :
                    'bg-slate-800 text-slate-400 border border-slate-700/50'
                  }`}>
                    {notif.type}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">
                    {new Date(notif.sent_at).toLocaleDateString()} at {new Date(notif.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <p className="text-[11px] text-slate-200 leading-relaxed pt-0.5">{notif.message}</p>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default ParentNotifications;
