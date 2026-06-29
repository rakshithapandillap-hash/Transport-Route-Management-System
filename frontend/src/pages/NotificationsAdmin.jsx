import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaBell, FaPlus, FaTrash, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const NotificationsAdmin = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Broadcaster Form
  const [type, setType] = useState('Delay');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState('All');
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/notifications');
      setNotifications(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch notifications list.');
    } finally {
      setLoading(false);
    }
  };

  const handleBroadcastSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (message.trim().length === 0) {
      return setError('Message content cannot be blank.');
    }

    try {
      await axios.post('/notifications', {
        type,
        message,
        target_role: targetRole
      });

      setSuccess('Alert broadcast posted and SMS queue simulation logged.');
      setMessage('');
      fetchNotifications();
    } catch (err) {
      console.error(err);
      setError('Failed to broadcast notification.');
    }
  };

  const handleDeleteNotification = async (id) => {
    if (!window.confirm('Delete this notification log entry?')) return;
    setError('');
    setSuccess('');
    try {
      await axios.delete(`/notifications/${id}`);
      setSuccess('Notification deleted.');
      fetchNotifications();
    } catch (err) {
      console.error(err);
      setError('Failed to remove notification.');
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-xs max-w-4xl mx-auto">
      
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Side: Broadcaster Form */}
        <div className="glass-panel border-navy-800 rounded-3xl p-5 flex flex-col h-fit space-y-4">
          <div className="flex items-center space-x-2 border-b border-navy-800 pb-3 mb-1">
            <FaBell className="text-brand-400 text-base" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">New Broadcast</h3>
          </div>

          <form onSubmit={handleBroadcastSubmit} className="space-y-4">
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Alert Category</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none cursor-pointer focus:border-brand-500 transition-all"
              >
                <option value="Delay">Delay Alert</option>
                <option value="Fee Due">Fee Reminder</option>
                <option value="Route Change">Route Change</option>
                <option value="General">General Notice</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Target Audience</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none cursor-pointer focus:border-brand-500 transition-all"
              >
                <option value="All">All Portal Users (Public)</option>
                <option value="Parent">Parents Only</option>
                <option value="Admin">Administrators Only</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Message Body</label>
              <textarea
                required
                rows="4"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write warning details, schedule disruptions, or announcements..."
                className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 placeholder-slate-500 outline-none focus:border-brand-500 resize-none transition-all leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2.5 rounded-xl transition-all shadow-md shadow-brand-600/15 flex items-center justify-center space-x-2"
            >
              <FaPlus />
              <span>Broadcast Notice</span>
            </button>
          </form>
        </div>

        {/* Right Side: Broadcast log history */}
        <div className="md:col-span-2 glass-panel border-navy-800 rounded-3xl p-5 flex flex-col h-[600px] overflow-hidden">
          <div className="flex items-center justify-between border-b border-navy-800 pb-3 mb-4">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Broadcast history</h3>
            <span className="text-[10px] bg-navy-950 text-slate-500 px-2 py-0.5 rounded border border-navy-850">
              {notifications.length} logs
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-20 text-slate-500">No broadcasts recorded.</div>
            ) : (
              notifications.map((notif) => (
                <div 
                  key={notif.id} 
                  className="flex items-start justify-between p-4 border border-navy-800/80 bg-navy-950/20 rounded-xl hover:border-navy-700/60 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[9px] font-bold px-1.5 py-0.25 rounded uppercase ${
                        notif.type === 'Delay' ? 'bg-amber-950/80 text-amber-400 border border-amber-800/40' :
                        notif.type === 'Fee Due' ? 'bg-rose-950/80 text-rose-400 border border-rose-800/40' :
                        notif.type === 'Route Change' ? 'bg-cyan-950/80 text-cyan-400 border border-cyan-800/40' :
                        'bg-slate-800 text-slate-400 border border-slate-700/50'
                      }`}>
                        {notif.type}
                      </span>
                      <span className="text-[9px] text-slate-500">Audience: {notif.target_role}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{notif.message}</p>
                    <span className="text-[9px] text-slate-500 block">
                      Posted: {new Date(notif.sent_at).toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={() => handleDeleteNotification(notif.id)}
                    className="p-1.5 bg-navy-850 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 border border-navy-800 rounded-lg transition-all"
                    title="Delete log"
                  >
                    <FaTrash className="text-[10px]" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default NotificationsAdmin;
