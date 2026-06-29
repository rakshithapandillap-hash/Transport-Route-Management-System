import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCoins, FaFileInvoiceDollar, FaCheckCircle, FaSearch, FaPlus, FaTimes, FaUndo } from 'react-icons/fa';

const Fees = () => {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total_collected: 0, total_pending: 0, total_overdue: 0 });
  
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form Fields
  const [studentId, setStudentId] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('Pending');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [feeRes, studentRes, statsRes] = await Promise.all([
        axios.get('/fees'),
        axios.get('/students'),
        axios.get('/fees/stats')
      ]);
      setFees(feeRes.data);
      setStudents(studentRes.data);
      if (statsRes.data && statsRes.data.summary) {
        setStats(statsRes.data.summary);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch fee details.');
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setStudentId('');
    setAmount('');
    setDueDate('');
    setStatus('Pending');
    setRemarks('');
    setError('');
  };

  const handleOpenAddModal = () => {
    clearForm();
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      student_id: parseInt(studentId),
      amount: parseFloat(amount),
      due_date: dueDate,
      status,
      remarks
    };

    try {
      await axios.post('/fees', payload);
      setSuccess('Fee invoice logged successfully.');
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to submit fee form.');
    }
  };

  const handleUpdateStatus = async (feeId, currentStatus) => {
    const nextStatus = currentStatus === 'Pending' || currentStatus === 'Overdue' ? 'Paid' : 'Pending';
    if (!window.confirm(`Mark this record as ${nextStatus.toUpperCase()}?`)) return;
    
    setError('');
    setSuccess('');
    try {
      await axios.put(`/fees/${feeId}`, { status: nextStatus });
      setSuccess(`Record status marked as ${nextStatus}.`);
      fetchData();
    } catch (err) {
      console.error(err);
      setError('Failed to update fee record.');
    }
  };

  const filteredFees = fees.filter(fee => {
    const matchesSearch = 
      fee.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fee.student_id_card.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === '' || fee.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-xs">
      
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

      {/* Aggregated KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-panel rounded-2xl p-5 border-navy-800 flex items-center justify-between hover-card">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Fees Collected</span>
            <p className="text-xl font-bold text-emerald-400">₹{(stats.total_collected || 0).toLocaleString()}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg">
            <FaCoins />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 border-navy-800 flex items-center justify-between hover-card">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Pending Amount</span>
            <p className="text-xl font-bold text-amber-400">₹{(stats.total_pending || 0).toLocaleString()}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-lg">
            <FaFileInvoiceDollar />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 border-navy-800 flex items-center justify-between hover-card">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Overdue Deficits</span>
            <p className="text-xl font-bold text-rose-400">₹{(stats.total_overdue || 0).toLocaleString()}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center text-lg">
            <FaFileInvoiceDollar />
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        
        {/* Search & Status selector */}
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto flex-1 max-w-xl">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
              <FaSearch />
            </span>
            <input
              type="text"
              placeholder="Search by Student Name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-navy-900/60 border border-navy-800 rounded-2xl pl-9 pr-4 py-2.5 text-slate-200 placeholder-slate-500 outline-none focus:border-brand-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-navy-900/60 border border-navy-800 rounded-2xl px-4 py-2.5 text-slate-400 outline-none focus:border-brand-500 cursor-pointer"
          >
            <option value="">All Invoices</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        {/* Action Button */}
        <button
          onClick={handleOpenAddModal}
          className="w-full sm:w-auto bg-brand-600 hover:bg-brand-500 text-white font-semibold px-5 py-2.5 rounded-2xl transition-all shadow-md shadow-brand-600/25 flex items-center justify-center space-x-2"
        >
          <FaPlus />
          <span>Generate Invoice</span>
        </button>
      </div>

      {/* Ledger Table */}
      <div className="glass-panel border-navy-800 rounded-3xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredFees.length === 0 ? (
          <div className="text-center py-20 text-slate-500">No invoices logged.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-navy-950/60 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-navy-800/80">
                  <th className="px-6 py-4">Student Particulars</th>
                  <th className="px-6 py-4">Billing Amount</th>
                  <th className="px-6 py-4">Payment Status</th>
                  <th className="px-6 py-4">Due Date</th>
                  <th className="px-6 py-4">Settled Date</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4 text-center">Receipt Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800/60 text-slate-300">
                {filteredFees.map((fee) => (
                  <tr key={fee.id} className="hover:bg-navy-900/20 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-100">
                      <p>{fee.student_name}</p>
                      <span className="text-[10px] text-slate-500 font-normal">ID: {fee.student_id_card} | Parent: {fee.parent_name}</span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-200">₹{parseFloat(fee.amount).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        fee.status === 'Paid' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30' :
                        fee.status === 'Pending' ? 'bg-amber-950 text-amber-400 border border-amber-900/30' :
                        'bg-rose-950 text-rose-400 border border-rose-900/30'
                      }`}>
                        {fee.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono">{fee.due_date}</td>
                    <td className="px-6 py-4 font-mono text-slate-400">{fee.paid_date || '—'}</td>
                    <td className="px-6 py-4 text-slate-400 italic truncate max-w-xs">{fee.remarks || 'Transport fees'}</td>
                    <td className="px-6 py-4">
                      <div className="text-center">
                        <button
                          onClick={() => handleUpdateStatus(fee.id, fee.status)}
                          className={`px-3 py-1 rounded-xl font-semibold border transition-all ${
                            fee.status === 'Paid'
                              ? 'bg-navy-850 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border-navy-800'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600 shadow shadow-emerald-600/10'
                          }`}
                        >
                          {fee.status === 'Paid' ? 'Undo Payment' : 'Mark Settled'}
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

      {/* Invoice Generator Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-navy-900 border border-navy-800 rounded-3xl shadow-2xl">
            <div className="px-6 py-4 border-b border-navy-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-100 text-sm uppercase tracking-wider">Generate Fee Invoice</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-200">
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Select Student</label>
                <select
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none cursor-pointer"
                >
                  <option value="">Choose Student...</option>
                  {students.map(st => (
                    <option key={st.id} value={st.id}>{st.name} ({st.student_id_card})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Billing Amount (INR)</label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 15000"
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Invoice Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-400 outline-none cursor-pointer"
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Remarks / Description</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. Term 2 Transport Fee"
                  className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-navy-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-navy-850 hover:bg-navy-800 text-slate-400 rounded-xl font-semibold border border-navy-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-semibold transition-all shadow-md"
                >
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Fees;
