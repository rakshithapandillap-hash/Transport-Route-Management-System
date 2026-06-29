import React, { useState } from 'react';
import axios from 'axios';
import { FaFileDownload, FaUserGraduate, FaUserTie, FaBus, FaRoute, FaMoneyBillWave, FaInfoCircle } from 'react-icons/fa';

const Reports = () => {
  const [downloading, setDownloading] = useState(null); // Type currently exporting
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const reportCards = [
    {
      type: 'student',
      title: 'Student Roster Report',
      description: 'Generates a register of all enrolled students, including parent names, phone numbers, assigned routes, and pickup points.',
      icon: <FaUserGraduate className="text-xl text-brand-400" />,
      theme: 'border-brand-500/20 hover:border-brand-500/40 shadow-brand-500/5'
    },
    {
      type: 'driver',
      title: 'Fleet Drivers Registry',
      description: 'Generates driver profiles including licensing codes, years of experience, current duty statuses, and mapped bus allocations.',
      icon: <FaUserTie className="text-xl text-indigo-400" />,
      theme: 'border-indigo-500/20 hover:border-indigo-500/40 shadow-indigo-500/5'
    },
    {
      type: 'bus',
      title: 'Bus Fleet Inventory',
      description: 'Compiles seating capacities, operational statuses (Active/Maintenance), assigned driver names, and active route codes.',
      icon: <FaBus className="text-xl text-amber-400" />,
      theme: 'border-amber-500/20 hover:border-amber-500/40 shadow-amber-500/5'
    },
    {
      type: 'route',
      title: 'Routes & Stops Summary',
      description: 'Extracts route path distances, starting landmarks, total student traveler counts, and total number of stop locations.',
      icon: <FaRoute className="text-xl text-cyan-400" />,
      theme: 'border-cyan-500/20 hover:border-cyan-500/40 shadow-cyan-500/5'
    },
    {
      type: 'fee',
      title: 'Financial Collections log',
      description: 'Compiles transport billing fees charged, payment clearances (Paid/Pending/Overdue), due date sheets, and clearance logs.',
      icon: <FaMoneyBillWave className="text-xl text-emerald-400" />,
      theme: 'border-emerald-500/20 hover:border-emerald-500/40 shadow-emerald-500/5'
    }
  ];

  const handleDownload = async (type) => {
    setDownloading(type);
    setError('');
    setSuccess('');

    try {
      const response = await axios.get(`/reports/export/${type}`, {
        responseType: 'blob' // Crucial flag for downloading raw CSV files
      });

      // Construct a local file download link in browser
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report_${type}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setSuccess(`Exported ${type.toUpperCase()} report successfully.`);
    } catch (err) {
      console.error('Error downloading CSV report:', err);
      setError(`Failed to compile and download ${type} report.`);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-xs max-w-4xl mx-auto">
      
      {/* Alert feeds */}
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

      {/* Info Card */}
      <div className="glass-panel border-navy-800 rounded-3xl p-5 flex items-start space-x-3.5 bg-navy-950/20">
        <FaInfoCircle className="text-lg text-brand-400 mt-0.5" />
        <div className="space-y-1">
          <h4 className="font-bold text-slate-200">CSV Reports Compilation Engine</h4>
          <p className="text-slate-400 leading-relaxed text-[11px]">
            This utility compile real-world transport audit logs in raw Comma-Separated Values (CSV) formats. The compiled reports include proper column headers, comma-escaped strings, and can be imported directly into spreadsheet software like Microsoft Excel, Google Sheets, or database analyzers.
          </p>
        </div>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reportCards.map((card) => (
          <div 
            key={card.type} 
            className={`glass-panel rounded-3xl p-5 border flex flex-col justify-between h-56 transition-all hover:-translate-y-1 shadow-lg ${card.theme}`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-navy-950/60 rounded-xl border border-navy-800 flex items-center justify-center">
                  {card.icon}
                </div>
                <h3 className="font-bold text-slate-100 text-[13px]">{card.title}</h3>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">{card.description}</p>
            </div>

            {/* Export CTA Button */}
            <button
              onClick={() => handleDownload(card.type)}
              disabled={downloading !== null}
              className="mt-4 flex items-center justify-center space-x-2 bg-navy-950 border border-navy-800 hover:bg-brand-600 hover:border-brand-500 hover:text-white text-slate-300 font-bold py-2.5 rounded-xl transition-all w-full text-[10px] uppercase tracking-wider disabled:opacity-50"
            >
              {downloading === card.type ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-slate-300 border-t-transparent rounded-full animate-spin" />
                  <span>Compiling Registry...</span>
                </>
              ) : (
                <>
                  <FaFileDownload />
                  <span>Download CSV Roster</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>

    </div>
  );
};

export default Reports;
