import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { 
  FaUserGraduate, 
  FaUserTie, 
  FaBus, 
  FaRoute, 
  FaMapMarkerAlt, 
  FaCoins, 
  FaFileInvoiceDollar, 
  FaCheckCircle 
} from 'react-icons/fa';

// Register ChartJS elements for React rendering
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const DashboardAdmin = () => {
  const [stats, setStats] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get('/dashboard/stats');
      setStats(response.data);
      
      const recsRes = await axios.get('/routes/optimization/recommendations');
      setRecommendations(recsRes.data.recommendations || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-rose-500 font-semibold">{error}</div>
    );
  }

  const { cards, charts, recentActivities } = stats;

  // Stat Card Definitions
  const cardData = [
    { title: 'Total Students', value: cards.totalStudents, icon: <FaUserGraduate />, color: 'bg-brand-500/10 text-brand-400 border-brand-500/20' },
    { title: 'Total Drivers', value: cards.totalDrivers, icon: <FaUserTie />, color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
    { title: 'Total Buses', value: cards.totalBuses, icon: <FaBus />, color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    { title: 'Total Routes', value: cards.totalRoutes, icon: <FaRoute />, color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
    { title: 'Pickup Points', value: cards.totalPickups, icon: <FaMapMarkerAlt />, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    { title: 'Active Buses', value: cards.activeBuses, icon: <FaCheckCircle />, color: 'bg-teal-500/10 text-teal-400 border-teal-500/20' },
    { title: 'Fees Collected', value: `₹${parseFloat(cards.feesCollected).toLocaleString()}`, icon: <FaCoins />, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    { title: 'Pending Amount', value: `₹${parseFloat(cards.pendingFees).toLocaleString()}`, icon: <FaFileInvoiceDollar />, color: 'bg-rose-500/10 text-rose-400 border-rose-500/20' }
  ];

  // Chart 1: Students per Route Data
  const routeChartData = {
    labels: charts.studentsPerRoute.map(item => item.route_number),
    datasets: [{
      label: 'Students Assigned',
      data: charts.studentsPerRoute.map(item => item.student_count),
      backgroundColor: 'rgba(14, 165, 233, 0.75)',
      borderColor: 'rgba(14, 165, 233, 1)',
      borderWidth: 1.5,
      borderRadius: 8
    }]
  };

  // Chart 2: Fee Status Distribution Data
  // We'll run a quick fetch on fee collections to chart ratio
  const collected = parseFloat(cards.feesCollected);
  const pending = parseFloat(cards.pendingFees);
  
  const feeChartData = {
    labels: ['Collected Amount', 'Pending Amount'],
    datasets: [{
      data: [collected, pending],
      backgroundColor: ['rgba(16, 185, 129, 0.75)', 'rgba(244, 63, 94, 0.75)'],
      borderColor: ['rgba(16, 185, 129, 1)', 'rgba(244, 63, 94, 1)'],
      borderWidth: 1.5
    }]
  };

  // Chart 3: Bus Capacity vs Utilization Data
  const busChartData = {
    labels: charts.busUtilization.map(item => item.bus_number),
    datasets: [
      {
        label: 'Assigned Students',
        data: charts.busUtilization.map(item => item.student_count),
        backgroundColor: 'rgba(245, 158, 11, 0.75)',
        borderRadius: 6
      },
      {
        label: 'Max Seating Capacity',
        data: charts.busUtilization.map(item => item.capacity),
        backgroundColor: 'rgba(44, 58, 91, 0.65)',
        borderRadius: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#94a3b8', font: { family: 'Outfit' } }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748b' } },
      y: { grid: { color: 'rgba(44, 58, 91, 0.3)' }, ticks: { color: '#64748b' } }
    }
  };

  return (
    <div className="space-y-8 pb-12 animate-fade-in">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cardData.map((card, i) => (
          <div key={i} className="glass-panel hover-card rounded-2xl p-5 flex items-center justify-between border-navy-800">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{card.title}</span>
              <p className="text-2xl font-bold text-slate-100">{card.value}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center text-xl ${card.color}`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Visual Analytics Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Graph 1: Students Per Route */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border-navy-800 flex flex-col h-80">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Students Distribution Per Route</h3>
          <div className="flex-1 min-h-0">
            <Bar data={routeChartData} options={chartOptions} />
          </div>
        </div>

        {/* Graph 2: Fee Collections Ratio */}
        <div className="glass-panel rounded-2xl p-6 border-navy-800 flex flex-col h-80">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Collections Statistics</h3>
          <div className="flex-1 min-h-0 relative flex items-center justify-center">
            {collected === 0 && pending === 0 ? (
              <div className="text-xs text-slate-500">No transactions recorded</div>
            ) : (
              <Doughnut 
                data={feeChartData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { labels: { color: '#94a3b8', font: { family: 'Outfit' } } }
                  }
                }} 
              />
            )}
          </div>
        </div>

        {/* Graph 3: Bus Seating Utilization */}
        <div className="lg:col-span-3 glass-panel rounded-2xl p-6 border-navy-800 flex flex-col h-80">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Bus Seating Utilization (Assigned vs Limit)</h3>
          <div className="flex-1 min-h-0">
            <Bar data={busChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Route Optimization Recommendations */}
      {recommendations.length > 0 && (
        <div className="glass-panel rounded-2xl p-6 border-navy-800 space-y-4">
          <div className="flex items-center space-x-2">
            <span className="text-amber-500 text-lg">💡</span>
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Route Optimization Suggestions</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec, i) => (
              <div 
                key={i} 
                className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 ${
                  rec.type === 'Danger' 
                    ? 'bg-rose-950/20 border-rose-500/20 text-rose-300' 
                    : rec.type === 'Warning'
                      ? 'bg-amber-950/20 border-amber-500/20 text-amber-300'
                      : 'bg-blue-950/20 border-blue-500/20 text-blue-300'
                }`}
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-black/30 px-2 py-0.5 rounded">
                      {rec.type}
                    </span>
                    <h4 className="font-bold text-xs text-slate-200">{rec.title}</h4>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">{rec.description}</p>
                </div>
                <div className="border-t border-slate-700/20 pt-2 flex items-center justify-between text-[10px]">
                  <span className="text-slate-500 font-semibold uppercase">Action:</span>
                  <span className="font-bold text-slate-200">{rec.action}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity Section */}

      <div className="glass-panel rounded-2xl p-6 border-navy-800">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-5">System Recent Operations</h3>
        <div className="space-y-3.5">
          {recentActivities.length === 0 ? (
            <div className="text-center py-6 text-sm text-slate-500">No operations recorded yet.</div>
          ) : (
            recentActivities.map((act) => (
              <div key={act.id} className="flex items-start justify-between p-4 border border-navy-800/60 bg-navy-950/20 rounded-xl">
                <div className="space-y-1">
                  <span className={`text-[9px] font-bold px-1.5 py-0.25 rounded uppercase ${
                    act.type === 'Delay' ? 'bg-amber-950/80 text-amber-400 border border-amber-800/40' :
                    act.type === 'Fee Due' ? 'bg-rose-950/80 text-rose-400 border border-rose-800/40' :
                    act.type === 'Route Change' ? 'bg-cyan-950/80 text-cyan-400 border border-cyan-800/40' :
                    'bg-slate-800 text-slate-400 border border-slate-700/50'
                  }`}>
                    {act.type}
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed pt-1">{act.message}</p>
                </div>
                <span className="text-[10px] text-slate-500 whitespace-nowrap pl-4">
                  {new Date(act.sent_at).toLocaleDateString()} {new Date(act.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardAdmin;
