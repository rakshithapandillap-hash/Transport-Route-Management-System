import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaMoneyBillWave, FaCoins, FaCheckCircle, FaExclamationCircle, FaTimes, FaCreditCard } from 'react-icons/fa';

const ParentFees = () => {
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Checkout Modal
  const [showCheckout, setShowCheckout] = useState(false);
  const [payingFee, setPayingFee] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [cardHolder, setCardHolder] = useState('Rajesh Kumar');
  const [receipt, setReceipt] = useState(null);


  useEffect(() => {
    fetchChildren();
  }, []);

  useEffect(() => {
    if (selectedChild) {
      fetchFees(selectedChild.id);
    }
  }, [selectedChild]);

  const fetchChildren = async () => {
    try {
      const response = await axios.get('/students');
      const childrenList = response.data;
      setChildren(childrenList);

      if (childrenList.length > 0) {
        setSelectedChild(childrenList[0]);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch billing logs.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFees = async (studentId) => {
    try {
      const response = await axios.get(`/fees?student_id=${studentId}`);
      setFees(response.data);
    } catch (err) {
      console.error('Error fetching fees:', err);
    }
  };

  const handleChildSelect = (child) => {
    setSelectedChild(child);
    setFees([]);
  };

  const handleOpenCheckout = (fee) => {
    setPayingFee(fee);
    setShowCheckout(true);
    setSuccessMsg('');
    setReceipt(null);
    setCardHolder('Rajesh Kumar');
    setError('');
  };

  const handleSimulatePayment = async (e) => {
    e.preventDefault();
    setCheckoutLoading(true);
    setError('');

    try {
      const response = await axios.post(`/fees/${payingFee.id}/pay`, { cardHolder });
      setReceipt(response.data.receipt);
      setSuccessMsg('Payment completed successfully!');
      fetchFees(selectedChild.id);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Payment simulation failed.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!receipt) return;
    const txtContent = `----------------------------------------
SCHOOL TRANSPORT SYSTEM - FEE RECEIPT
----------------------------------------
Transaction ID : ${receipt.transactionId}
Date           : ${receipt.paidDate}
Student Name   : ${receipt.studentName}
Paid Amount    : INR ${receipt.amount}
Method         : Card Payment
Cardholder     : ${receipt.cardHolder}
Status         : PAID
----------------------------------------
Thank you for your payment.
`;
    const blob = new Blob([txtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Receipt-${receipt.transactionId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[85vh]">
        <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error && !showCheckout) {
    return <div className="text-center py-12 text-rose-500 font-semibold">{error}</div>;
  }

  if (children.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-12 text-center max-w-md mx-auto mt-12 text-slate-500 text-xs">
        <FaMoneyBillWave className="text-4xl text-slate-700 mx-auto mb-3" />
        <h4 className="font-bold text-sm text-slate-400">No Billing Accounts</h4>
        <p className="mt-1">No billing accounts were found linked to your profile.</p>
      </div>
    );
  }

  // Calculate totals
  const totalPaid = fees.filter(f => f.status === 'Paid').reduce((sum, f) => sum + parseFloat(f.amount), 0);
  const totalUnpaid = fees.filter(f => f.status !== 'Paid').reduce((sum, f) => sum + parseFloat(f.amount), 0);

  return (
    <div className="space-y-6 animate-fade-in text-xs max-w-4xl mx-auto">
      
      {/* Switch child tabs if multiple */}
      {children.length > 1 && (
        <div className="flex items-center space-x-2 bg-navy-900/50 p-1.5 rounded-2xl border border-navy-800/80 w-fit">
          {children.map((child) => (
            <button
              key={child.id}
              onClick={() => handleChildSelect(child)}
              className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all ${
                selectedChild?.id === child.id
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {child.name}
            </button>
          ))}
        </div>
      )}

      {/* Aggregate metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="glass-panel rounded-2xl p-5 border-navy-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Settled Payments</span>
            <p className="text-xl font-bold text-emerald-400">₹{totalPaid.toLocaleString()}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg">
            <FaCheckCircle />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 border-navy-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Unsettled Payments</span>
            <p className="text-xl font-bold text-rose-400">₹{totalUnpaid.toLocaleString()}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center text-lg">
            <FaExclamationCircle />
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="glass-panel border-navy-800 rounded-3xl overflow-hidden">
        {fees.length === 0 ? (
          <div className="text-center py-16 text-slate-500">No invoices logged.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-navy-950/60 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-navy-800/80">
                  <th className="px-6 py-4">Invoice Particulars</th>
                  <th className="px-6 py-4">Due Date</th>
                  <th className="px-6 py-4">Cleared Date</th>
                  <th className="px-6 py-4">Billing Amount</th>
                  <th className="px-6 py-4">Payment Status</th>
                  <th className="px-6 py-4 text-center">Settlement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800/60 text-slate-300">
                {fees.map((fee) => (
                  <tr key={fee.id} className="hover:bg-navy-900/10 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-200">
                      <p>{fee.remarks || 'Transport Facility Fee'}</p>
                      <span className="text-[9px] text-slate-500 font-normal">Student: {fee.student_name}</span>
                    </td>
                    <td className="px-6 py-4 font-mono">{fee.due_date}</td>
                    <td className="px-6 py-4 font-mono text-slate-400">{fee.paid_date || '—'}</td>
                    <td className="px-6 py-4 font-semibold text-slate-200">₹{parseFloat(fee.amount).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        fee.status === 'Paid' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30' :
                        fee.status === 'Pending' ? 'bg-amber-950 text-amber-400 border border-amber-900/30' :
                        'bg-rose-950 text-rose-400 border border-rose-900/30'
                      }`}>
                        {fee.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-center">
                        {fee.status !== 'Paid' ? (
                          <button
                            onClick={() => handleOpenCheckout(fee)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow hover:shadow-lg transition-all flex items-center justify-center space-x-1 mx-auto"
                          >
                            <FaCreditCard className="text-[10px]" />
                            <span>Settle Payment</span>
                          </button>
                        ) : (
                          <span className="text-slate-500 italic">Settle Logged</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Checkout simulator modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-navy-900 border border-navy-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-navy-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-100 text-sm uppercase tracking-wider flex items-center space-x-2">
                <FaCreditCard className="text-emerald-400" />
                <span>Payment Checkout Portal</span>
              </h3>
              <button onClick={() => setShowCheckout(false)} className="text-slate-500 hover:text-slate-200">
                <FaTimes />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {successMsg ? (
                <div className="text-center space-y-4 py-4 animate-fade-in">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-2xl mx-auto border border-emerald-500/20">
                    <FaCheckCircle />
                  </div>
                  <h4 className="font-bold text-slate-200 text-xs">{successMsg}</h4>
                  
                  {receipt && (
                    <div className="bg-navy-950 p-4 border border-navy-850 rounded-2xl text-left space-y-2 text-xs font-mono text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Ref ID:</span>
                        <span>{receipt.transactionId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Student:</span>
                        <span>{receipt.studentName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Amount:</span>
                        <span className="text-emerald-400 font-bold">₹{parseFloat(receipt.amount).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Paid Date:</span>
                        <span>{receipt.paidDate}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-3 pt-2">
                    <button
                      onClick={handleDownloadReceipt}
                      className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all flex items-center justify-center space-x-1 mx-auto"
                    >
                      📥 <span>Download Receipt</span>
                    </button>
                    <button
                      onClick={() => setShowCheckout(false)}
                      className="flex-1 px-4 py-2.5 bg-navy-850 hover:bg-navy-800 text-slate-300 rounded-xl font-bold border border-navy-800 transition-all animate-fade-in"
                    >
                      Return to Ledger
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSimulatePayment} className="space-y-4">
                  {error && (
                    <div className="bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs px-4 py-2.5 rounded-xl text-center">
                      {error}
                    </div>
                  )}

                  <div className="bg-navy-950 p-4 border border-navy-850 rounded-2xl flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-500 block">Settle Invoice Amount</span>
                      <span className="text-sm font-bold text-slate-200 block pt-0.5">₹{parseFloat(payingFee?.amount).toLocaleString()}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-brand-950 text-brand-400 border border-brand-800/40 text-[9px] font-bold uppercase tracking-wider">
                      Secured API
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Cardholder Name</label>
                      <input
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Card Credentials</label>

                      <div className="grid grid-cols-3 gap-3">
                        <input
                          type="text"
                          required
                          maxLength="19"
                          placeholder="4111 2222 3333 4444"
                          className="w-full col-span-2 bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none font-mono"
                        />
                        <input
                          type="password"
                          required
                          maxLength="3"
                          placeholder="CVV"
                          className="w-full bg-navy-950 border border-navy-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={checkoutLoading}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl transition-all shadow-md mt-6 flex items-center justify-center space-x-2"
                  >
                    {checkoutLoading ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>Authorize Payment Simulation</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ParentFees;
