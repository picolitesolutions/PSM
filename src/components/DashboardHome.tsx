import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { ClipboardList, ChartLine, Cpu, MapPin, History, Package, Settings, Wrench, AlertCircle, Clock, CheckCircle2, Users, TrendingUp, Calendar, Search, Filter, MoreVertical, Map as MapIcon, ChevronRight, Database, Hospital, Printer, Boxes, UserCheck, Gauge, Layers, FileText, Zap, Plus } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for leaflet default icon
let DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface DashboardHomeProps {
  activeSection: string;
  userRole: string;
  requests: any[];
  spareParts: any[];
  onSectionChange: (section: string) => void;
  onTabChange: (tab: string) => void;
  onViewJobDetail?: (id: string) => void;
  technicianName?: string;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ 
  activeSection, 
  userRole, 
  requests, 
  spareParts,
  onSectionChange,
  onTabChange,
  onViewJobDetail,
  technicianName = 'Ahmad' // Default for demo
}) => {
  const [chartFilter, setChartFilter] = useState<'yearly' | 'monthly' | 'weekly'>('yearly');
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0].substring(0, 7)); // YYYY-MM
  const [filterWeek, setFilterWeek] = useState('');
  const [expandedPartId, setExpandedPartId] = useState<string | null>(null);

  // Calculate Insights/Alerts
  const getInsights = () => {
    const techCounts: Record<string, number> = {};
    const customerCounts: Record<string, number> = {};
    const brandCounts: Record<string, number> = {};
    const partUsage: Record<string, number> = {};

    requests.forEach(req => {
      if (req.technician) techCounts[req.technician] = (techCounts[req.technician] || 0) + 1;
      if (req.customer) customerCounts[req.customer] = (customerCounts[req.customer] || 0) + 1;
      if (req.brand) brandCounts[req.brand] = (brandCounts[req.brand] || 0) + 1;
    });

    // Mock part usage since it's not in the main requests data yet
    const topTech = Object.entries(techCounts).sort((a, b) => b[1] - a[1])[0] || ['None', 0];
    const topCustomer = Object.entries(customerCounts).sort((a, b) => b[1] - a[1])[0] || ['None', 0];
    const topBrand = Object.entries(brandCounts).sort((a, b) => b[1] - a[1])[0] || ['None', 0];

    return {
      topTech: topTech[0],
      topCustomer: topCustomer[0],
      topBrand: topBrand[0],
      topPart: 'Motherboard X-Ray V2' // Mock
    };
  };

  const insights = getInsights();

  const yearlyData = [
    { name: 'Jan', value: 12 }, { name: 'Feb', value: 19 }, { name: 'Mar', value: 8 },
    { name: 'Apr', value: 15 }, { name: 'May', value: 42 }, { name: 'Jun', value: 3 },
    { name: 'Jul', value: 20 }, { name: 'Aug', value: 15 }, { name: 'Sep', value: 25 },
    { name: 'Oct', value: 30 }, { name: 'Nov', value: 10 }, { name: 'Dec', value: 5 }
  ];

  const getChartData = () => {
    if (chartFilter === 'monthly') {
      const daysInMonth = new Date(parseInt(filterDate.split('-')[0]), parseInt(filterDate.split('-')[1]), 0).getDate();
      return Array.from({ length: daysInMonth }, (_, i) => ({
        name: (i + 1).toString(),
        value: Math.floor(Math.random() * 20)
      }));
    }
    if (chartFilter === 'weekly') {
      return [
        { name: 'Mon', value: 5 }, { name: 'Tue', value: 2 }, { name: 'Wed', value: 8 },
        { name: 'Thu', value: 1 }, { name: 'Fri', value: 6 }, { name: 'Sat', value: 9 }, { name: 'Sun', value: 3 }
      ];
    }
    return yearlyData;
  };

  const dummyPartsLog = [
    { part: 'Motherboard X-Ray V2', cust: 'RSUD Medika Bakti', status: 'Pending Return', tech: 'Ahmad', ticket: 'REQ-8821', date: '12 Mar 2026' },
    { part: 'Power Supply 500W', cust: 'Klinik Utama Sehat', status: 'Used', tech: 'Budi S.', ticket: 'REQ-4412', date: '13 Mar 2026' },
    { part: 'Sensor Cable 2M', cust: 'RS Kasih Bunda', status: 'Borrowed', tech: 'Joko', ticket: 'REQ-1290', date: '14 Mar 2026' }
  ];

  const renderInsights = () => {
    // ... (rest of the function remains the same but I'll remove the redundant header)
    const topTechnicians = [
      { name: 'Ahmad', count: 42 },
      { name: 'Budi Santoso', count: 38 },
      { name: 'Siti Aminah', count: 35 },
      { name: 'Dedi Kurniawan', count: 31 },
      { name: 'Linda Sari', count: 28 },
      { name: 'Joko Susilo', count: 25 },
      { name: 'Rina Wati', count: 22 },
      { name: 'Andi Wijaya', count: 19 },
      { name: 'Heri Prasetyo', count: 15 },
      { name: 'Maya Putri', count: 12 }
    ];

    const topCustomers = [
      { name: 'RSUD Medika Bakti', count: 56 },
      { name: 'PT. Indofood Sukses Makmur', count: 48 },
      { name: 'Klinik Utama Sehat', count: 42 },
      { name: 'RS Kasih Bunda', count: 35 },
      { name: 'CV. Warna Warni Ceria', count: 29 },
      { name: 'PT. Maju Bersama Print', count: 24 },
      { name: 'RS Permata Hijau', count: 19 },
      { name: 'Klinik Sejahtera', count: 15 },
      { name: 'PT. Global Printing', count: 12 },
      { name: 'Klinik Medika', count: 8 }
    ];

    const topParts = [
      { name: 'Motherboard X-Ray V2', count: 89 },
      { name: 'Sensor Cable 2M', count: 75 },
      { name: 'Power Supply 500W', count: 64 },
      { name: 'Printhead KM512i', count: 52 },
      { name: 'Ink Filter 5um', count: 48 },
      { name: 'UV Lamp 100W', count: 35 },
      { name: 'Stepper Motor X-Axis', count: 29 },
      { name: 'Timing Belt 5M', count: 22 },
      { name: 'Data Cable LVDS', count: 18 },
      { name: 'Cooling Fan 12V', count: 12 }
    ];

    const topBrands = [
      { name: 'FLORA', count: 124 },
      { name: 'JWEI', count: 98 },
      { name: 'EPSON', count: 76 },
      { name: 'MIMAKI', count: 54 },
      { name: 'ROLAND', count: 42 },
      { name: 'HP', count: 35 },
      { name: 'CANON', count: 28 },
      { name: 'RICOH', count: 19 },
      { name: 'KONICA', count: 15 },
      { name: 'BROTHER', count: 10 }
    ];

    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
          <div>
            <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
              <AlertCircle className="text-blue-700" size={18} /> SERVICE INSIGHTS & ALERTS
            </h3>
            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Top performance metrics & high-attention areas</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <InsightList title="Top 10 Technicians" items={topTechnicians} icon={<UserCheck size={14} />} color="blue" />
          <InsightList title="Top 10 Customers" items={topCustomers} icon={<Hospital size={14} />} color="purple" />
          <InsightList title="Top 10 Parts Used" items={topParts} icon={<Boxes size={14} />} color="orange" />
          <InsightList title="Top 10 Machine Brands" items={topBrands} icon={<Printer size={14} />} color="green" />
        </div>
      </div>
    );
  };

  const InsightList = ({ title, items, icon, color }: { title: string, items: any[], icon: React.ReactNode, color: string }) => {
    const textColors: Record<string, string> = {
      blue: 'text-blue-700',
      purple: 'text-purple-700',
      orange: 'text-orange-700',
      green: 'text-green-700'
    };
    const bgColors: Record<string, string> = {
      blue: 'bg-blue-50',
      purple: 'bg-purple-50',
      orange: 'bg-orange-50',
      green: 'bg-green-50'
    };

    return (
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col h-full">
        <div className={`px-5 py-4 border-b border-gray-50 flex items-center gap-2 ${bgColors[color]}`}>
          <div className={`p-1.5 rounded-lg bg-white shadow-sm ${textColors[color]}`}>
            {icon}
          </div>
          <h4 className={`text-[10px] font-black uppercase tracking-widest ${textColors[color]}`}>{title}</h4>
        </div>
        <div className="flex-1 p-2">
          <div className="space-y-1">
            {items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors group">
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-black text-gray-300 w-4">{idx + 1}</span>
                  <span className="text-[10px] font-bold text-gray-700 uppercase truncate max-w-[120px]">{item.name}</span>
                </div>
                <span className={`text-[10px] font-black ${textColors[color]}`}>{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderOverview = () => (
    <div className="space-y-8">
      <div className="bg-white p-4 md:p-8 rounded-[2rem] border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h3 className="font-black text-gray-500 uppercase text-[10px] tracking-widest flex items-center gap-2">
            <ChartLine className="text-blue-700" size={16} /> SERVICE PERFORMANCE TREND
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 bg-gray-50 p-1 rounded-xl border border-gray-100">
              {['yearly', 'monthly', 'weekly'].map((f) => (
                <button
                  key={f}
                  onClick={() => setChartFilter(f as any)}
                  className={`px-4 py-2 rounded-lg text-[10px] font-bold transition-all ${
                    chartFilter === f ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-blue-600 bg-transparent'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            {chartFilter === 'yearly' ? (
              <select className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-bold text-gray-700 outline-none h-[38px]">
                <option>2026</option>
                <option>2025</option>
              </select>
            ) : chartFilter === 'monthly' ? (
              <input 
                type="month" 
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-bold text-gray-700 outline-none h-[38px]"
              />
            ) : (
              <div className="flex gap-2">
                <input 
                  type="month" 
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-bold text-gray-700 outline-none h-[38px]"
                  title="Select Month"
                />
                <input 
                  type="week" 
                  value={filterWeek}
                  onChange={(e) => setFilterWeek(e.target.value)}
                  className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-bold text-gray-700 outline-none h-[38px]"
                  title="Select Week"
                />
              </div>
            )}
          </div>
        </div>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={getChartData()}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
              <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderMilestone = () => (
    <div className="space-y-6">
      <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
        <MapPin className="text-blue-700" size={18} /> MILESTONE MAP
      </h3>
      <div className="flex flex-col md:flex-row gap-6">
        <div className="md:w-1/4 space-y-4">
          <RegionCard label="REGION WIB" sub="Sumatera, Jawa, Kalbar, Kalteng" value="142" color="indigo" />
          <RegionCard label="REGION WITA" sub="Kaltim, Kalsel, Kalut, Sulawesi, Bali, NTB, NTT" value="86" color="blue" />
          <RegionCard label="REGION WIT" sub="Maluku, Papua" value="34" color="sky" />
        </div>
        <div className="md:w-3/4 bg-white h-[600px] rounded-[2.5rem] border border-gray-100 shadow-sm p-2 relative z-0 overflow-hidden">
          <MapContainer 
            center={[-2.5489, 118.0149]} 
            zoom={4} 
            minZoom={4}
            maxZoom={18}
            style={{ height: '100%', width: '100%' }}
            maxBounds={[[-12.0, 94.0], [7.0, 142.0]]}
            maxBoundsViscosity={1.0}
          >
            <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
            <Marker position={[-6.2088, 106.8456]}>
              <Popup><b className="text-xs">RSUD Jakarta Pusat</b><br/>Status: Aktif</Popup>
            </Marker>
            <Marker position={[-8.4095, 115.1889]}>
              <Popup><b className="text-xs">Klinik Bali Sehat</b><br/>Status: Aktif</Popup>
            </Marker>
          </MapContainer>
        </div>
      </div>
    </div>
  );

  const renderConsolidatedHome = () => {
    if (userRole === 'Technician') {
      const techRequests = requests.filter(r => r.technician === technicianName);
      const stats = {
        assigned: techRequests.filter(r => r.status === 'Assigned').length,
        inProgress: techRequests.filter(r => r.status === 'In Progress' || r.status === 'WIP').length,
        solved: techRequests.filter(r => r.status === 'Solved' || r.status === 'Completed').length,
        unsolved: techRequests.filter(r => r.status === 'Unsolved').length,
        cancelled: techRequests.filter(r => r.status === 'Cancelled').length,
        partsPending: 6, // Mock value for technician
      };

      return (
        <div className="space-y-8 pb-24">
          {/* Technician Status Summary */}
          <div className="space-y-4">
            <h3 className="font-black text-gray-700 uppercase text-xs tracking-widest flex items-center gap-2">
              <Gauge className="text-blue-600" size={16} /> MY STATUS SUMMARY
            </h3>
            <div className="flex overflow-x-auto pb-2 gap-3 no-scrollbar -mx-4 px-4">
              <TechStatItem label="Assigned" value={stats.assigned} color="indigo" />
              <TechStatItem label="In Progress" value={stats.inProgress} color="yellow" />
              <TechStatItem label="Solved" value={stats.solved} color="green" />
              <TechStatItem label="Unsolved" value={stats.unsolved} color="red" />
              <TechStatItem label="Canceled" value={stats.cancelled} color="gray" />
              <TechStatItem label="Parts Pending" value={stats.partsPending} color="red" />
            </div>
          </div>

          {/* Job Assignment List */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-gray-700 uppercase text-xs tracking-widest flex items-center gap-2">
                <ClipboardList className="text-blue-600" size={16} /> MY JOB ASSIGNMENTS
              </h3>
              <button 
                onClick={() => { onTabChange('SERVICE'); onSectionChange('request-data'); }}
                className="text-[10px] font-black text-blue-600 uppercase tracking-widest"
              >
                View All
              </button>
            </div>
            
            <div className="relative mb-4">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input 
                type="text" 
                placeholder="Search jobs..." 
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-100 rounded-2xl text-[10px] font-bold focus:ring-2 focus:ring-blue-500 uppercase tracking-wider shadow-sm" 
              />
            </div>

            <div className="space-y-3">
              {techRequests.length > 0 ? techRequests.map(req => (
                <div 
                  key={req.id} 
                  onClick={() => { 
                    if (onViewJobDetail) {
                      onViewJobDetail(req.id);
                    } else {
                      onTabChange('SERVICE'); 
                      onSectionChange('request-data'); 
                    }
                  }}
                  className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all"
                >
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-blue-700 uppercase">{req.id}</p>
                    <h4 className="text-sm font-black text-gray-800 uppercase leading-tight">{req.customer}</h4>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">{req.brand} {req.printer}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-widest ${getStatusColor(req.status)} bg-opacity-10`}>
                      {req.status}
                    </span>
                    <ChevronRight size={16} className="text-gray-300" />
                  </div>
                </div>
              )) : (
                <div className="text-center py-10 bg-white rounded-[2rem] border border-dashed border-gray-200">
                  <p className="text-xs font-bold text-gray-400 uppercase">No jobs assigned to you yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Spare Parts Quick Access */}
          <div className="space-y-4">
            <h3 className="font-black text-gray-700 uppercase text-xs tracking-widest flex items-center gap-2">
              <Cpu className="text-blue-600" size={16} /> SPARE PARTS TRACKING
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <MenuCard icon={<Wrench size={20} />} label="Borrowed" color="blue" onClick={() => { onTabChange('HOME'); onSectionChange('parts-tracking'); }} />
              <MenuCard icon={<History size={20} />} label="Returned" color="indigo" onClick={() => { onTabChange('HOME'); onSectionChange('parts-tracking'); }} />
              <MenuCard icon={<AlertCircle size={20} />} label="Pending" color="red" onClick={() => { onTabChange('HOME'); onSectionChange('parts-tracking'); }} />
              <MenuCard icon={<Settings size={20} />} label="Used" color="green" onClick={() => { onTabChange('HOME'); onSectionChange('parts-tracking'); }} />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-12 pb-20">
        <div className="sticky top-[64px] md:top-[128px] z-30 bg-[#F8F9FA]/90 backdrop-blur-md py-4 -mx-4 px-4 border-b border-gray-100/50 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tighter">Service Dashboard</h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Real-time performance & operational overview</p>
          </div>
          <button 
            onClick={() => { onTabChange('SERVICE'); onSectionChange('request-data'); }}
            className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-blue-200 transition-all flex items-center gap-2 active:scale-95"
          >
            <Plus size={18} /> New Service Request
          </button>
        </div>

        {/* Original Layout Structure */}
        <div className="space-y-10">
          {/* 1. Status Overview */}
          <div className="space-y-4">
            <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
              <ClipboardList className="text-blue-700" size={18} /> SERVICE STATUS OVERVIEW
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
              <StatCard 
                label="Request" 
                value={requests.filter(r => !r.isDraft && r.status === 'Pending').length.toString()} 
                color="sky" 
                onClick={() => {
                  onTabChange('SERVICE');
                  onSectionChange('request-data');
                }}
              />
              <StatCard 
                label="Assigned" 
                value={requests.filter(r => !r.isDraft && r.status === 'Assigned').length.toString()} 
                color="indigo" 
                onClick={() => {
                  onTabChange('SERVICE');
                  onSectionChange('status-unsolved');
                }}
              />
              <StatCard 
                label="In Progress" 
                value={requests.filter(r => !r.isDraft && (r.status === 'In Progress' || r.status === 'WIP')).length.toString()} 
                color="yellow" 
                onClick={() => {
                  onTabChange('SERVICE');
                  onSectionChange('status-in-progress');
                }}
              />
              <StatCard 
                label="Solved" 
                value={requests.filter(r => !r.isDraft && (r.status === 'Completed' || r.status === 'Solved')).length.toString()} 
                color="green" 
                onClick={() => {
                  onTabChange('SERVICE');
                  onSectionChange('status-solved');
                }}
              />
              <StatCard 
                label="Waiting Parts" 
                value={requests.filter(r => !r.isDraft && r.status === 'Waiting Parts').length.toString()} 
                color="orange" 
                onClick={() => {
                  onTabChange('SERVICE');
                  onSectionChange('status-waiting-parts');
                }}
              />
              <StatCard 
                label="Unsolved" 
                value={requests.filter(r => !r.isDraft && r.status === 'Unsolved').length.toString()} 
                color="red" 
                onClick={() => {
                  onTabChange('SERVICE');
                  onSectionChange('status-unsolved');
                }}
              />
              <StatCard 
                label="Cancelled" 
                value={requests.filter(r => !r.isDraft && r.status === 'Cancelled').length.toString()} 
                color="gray" 
                onClick={() => {
                  onTabChange('SERVICE');
                  onSectionChange('status-cancelled');
                }}
              />
            </div>
          </div>

          {/* 3. Performance Trend */}
          {renderOverview()}

          {/* 2. Insights */}
          {renderInsights()}

          {/* 4. Milestone Map */}
          <div className="space-y-6">
            <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
              <MapPin className="text-blue-700" size={18} /> MILESTONE MAP
            </h3>
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="lg:w-1/4 space-y-4">
                <RegionCard label="REGION WIB" sub="Sumatera, Jawa, Kalbar, Kalteng" value="142" color="indigo" />
                <RegionCard label="REGION WITA" sub="Kaltim, Kalsel, Kalut, Sulawesi, Bali, NTB, NTT" value="86" color="blue" />
                <RegionCard label="REGION WIT" sub="Maluku, Papua" value="34" color="sky" />
              </div>
              <div className="lg:w-3/4 bg-white h-[400px] rounded-[3rem] border border-gray-100 shadow-sm p-2 relative z-0 overflow-hidden">
                <MapContainer 
                  center={[-2.5489, 118.0149]} 
                  zoom={4} 
                  minZoom={4}
                  maxZoom={18}
                  style={{ height: '100%', width: '100%' }} 
                  zoomControl={false}
                  maxBounds={[[-12.0, 94.0], [7.0, 142.0]]}
                  maxBoundsViscosity={1.0}
                >
                  <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
                  <Marker position={[-6.2088, 106.8456]}><Popup><b className="text-xs">RSUD Jakarta Pusat</b></Popup></Marker>
                  <Marker position={[-8.4095, 115.1889]}><Popup><b className="text-xs">Klinik Bali Sehat</b></Popup></Marker>
                </MapContainer>
              </div>
            </div>
          </div>

          {/* 5. Database Quick Access */}
          <div className="space-y-6">
            <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
              <Database className="text-blue-700" size={18} /> DATABASE QUICK ACCESS
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <MenuCard icon={<Hospital size={20} />} label="Customers" color="purple" onClick={() => { onTabChange('DATABASE'); onSectionChange('customer-list'); }} />
              <MenuCard icon={<Database size={20} />} label="Installations" color="blue" onClick={() => { onTabChange('DATABASE'); onSectionChange('installation-list'); }} />
              <MenuCard icon={<Printer size={20} />} label="Brands" color="green" onClick={() => { onTabChange('DATABASE'); onSectionChange('printer-brands'); }} />
              <MenuCard icon={<Boxes size={20} />} label="Parts Catalog" color="orange" onClick={() => { onTabChange('DATABASE'); onSectionChange('parts-catalog'); }} />
              <MenuCard icon={<Users size={20} />} label="Employees" color="red" onClick={() => { onTabChange('DATABASE'); onSectionChange('employees'); }} />
              <MenuCard icon={<Settings size={20} />} label="Settings" color="gray" onClick={() => { onTabChange('DATABASE'); onSectionChange('service-types'); }} />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'ASSIGNED': return 'text-indigo-600 bg-indigo-50';
      case 'IN PROGRESS': case 'WIP': return 'text-yellow-600 bg-yellow-50';
      case 'SOLVED': case 'COMPLETED': return 'text-green-600 bg-green-50';
      case 'UNSOLVED': return 'text-red-600 bg-red-50';
      case 'CANCELLED': return 'text-gray-600 bg-gray-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-7xl mx-auto">
      {activeSection === 'service-dashboard' && renderConsolidatedHome()}
      {activeSection === 'milestone' && renderMilestone()}
      {activeSection === 'parts-tracking' && (
        <div className="space-y-8 pb-24">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
              <Cpu className="text-blue-600" size={18} /> SPAREPART TRACKING
            </h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <TechStatItem label="Borrowed" value="24" color="blue" />
            <TechStatItem label="Returned" value="18" color="indigo" />
            <TechStatItem label="Pending" value="6" color="red" />
            <TechStatItem label="Used" value="56" color="green" />
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <AlertCircle className="text-red-500" size={16} /> UNRETURNED PARTS LIST
            </h4>
            
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input 
                type="text" 
                placeholder="Search unreturned parts..." 
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-100 rounded-2xl text-[10px] font-bold focus:ring-2 focus:ring-blue-500 uppercase tracking-wider shadow-sm" 
              />
            </div>

            <div className="space-y-3">
              {[
                { id: '1', wo: 'WO-2603-001', customer: 'RSUD Medika Bakti', part: 'Motherboard X-Ray V2', officialName: 'Main Logic Board - XR Series', factoryPN: 'PN-9921-XRT', stock: 2, days: 7, qty: 1 },
                { id: '2', wo: 'WO-2603-003', customer: 'RS Kasih Bunda', part: 'Sensor Cable 2M', officialName: 'High-Sensitivity Sensor Cable', factoryPN: 'CBL-200-SENS', stock: 15, days: 3, qty: 2 },
                { id: '3', wo: 'WO-2603-005', customer: 'Klinik Utama Sehat', part: 'Power Supply 500W', officialName: 'Industrial Power Unit 500W', factoryPN: 'PSU-500-IND', stock: 5, days: 12, qty: 1 },
              ].map(item => (
                <div key={item.id} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm space-y-3 transition-all">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-orange-600 uppercase">WO: {item.wo}</p>
                      <h5 className="text-sm font-black text-gray-800 uppercase leading-tight">{item.customer}</h5>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">Borrowed for</p>
                      <p className="text-lg font-black text-gray-800">{item.days} Days</p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-gray-50 flex justify-between items-center">
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Part Name</p>
                      <p className="text-xs font-bold text-gray-700">{item.part}</p>
                    </div>
                    <button 
                      onClick={() => setExpandedPartId(expandedPartId === item.id ? null : item.id)}
                      className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-blue-100 transition-colors"
                    >
                      {expandedPartId === item.id ? 'Hide Details' : 'View Details'}
                    </button>
                  </div>

                  {expandedPartId === item.id && (
                    <div className="mt-3 p-4 bg-gray-50 rounded-2xl space-y-3 border border-gray-100 animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Official Name</p>
                          <p className="text-[10px] font-bold text-gray-700">{item.officialName}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Factory P/N</p>
                          <p className="text-[10px] font-mono font-bold text-blue-700">{item.factoryPN}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Current Stock</p>
                          <p className="text-[10px] font-bold text-gray-700">{item.stock} Units</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Qty Borrowed</p>
                          <p className="text-[10px] font-bold text-gray-700">{item.qty} Units</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const InsightCard = ({ label, value, icon, color, alert }: { label: string, value: string, icon: React.ReactNode, color: string, alert: string }) => {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    purple: 'bg-purple-50 text-purple-700 border-purple-100',
    orange: 'bg-orange-50 text-orange-700 border-orange-100',
    green: 'bg-green-50 text-green-700 border-green-100'
  };

  return (
    <div className={`p-5 rounded-[2rem] border ${colors[color]} shadow-sm flex flex-col gap-3 relative overflow-hidden group hover:shadow-md transition-all`}>
      <div className="flex justify-between items-start">
        <div className="p-2 rounded-xl bg-white shadow-sm">
          {icon}
        </div>
        <span className="text-[8px] font-black uppercase tracking-widest px-2 py-1 bg-white rounded-lg shadow-sm">
          {alert}
        </span>
      </div>
      <div>
        <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">{label}</p>
        <p className="text-sm font-black text-gray-800 uppercase truncate">{value}</p>
      </div>
      <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform">
        {icon}
      </div>
    </div>
  );
};

const TechStatItem = ({ label, value, color }: { label: string, value: number | string, color: string }) => {
  const colors: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    yellow: 'bg-yellow-50 text-yellow-700 border-yellow-100',
    green: 'bg-green-50 text-green-700 border-green-100',
    red: 'bg-red-50 text-red-700 border-red-100',
    gray: 'bg-gray-50 text-gray-700 border-gray-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100'
  };

  return (
    <div className={`min-w-[120px] p-4 rounded-3xl border ${colors[color]} flex flex-col items-center justify-center shadow-sm`}>
      <p className="text-2xl font-black mb-1">{value}</p>
      <p className="text-[9px] font-black uppercase tracking-widest text-center opacity-70">{label}</p>
    </div>
  );
};

export const StatCard = ({ label, value, color, onClick }: { label: string, value: string, color: string, onClick?: () => void }) => {
  const bgColors: Record<string, string> = {
    sky: 'bg-sky-50 border-sky-100',
    indigo: 'bg-indigo-50 border-indigo-100',
    yellow: 'bg-yellow-50 border-yellow-100',
    green: 'bg-green-50 border-green-100',
    orange: 'bg-orange-50 border-orange-100',
    red: 'bg-red-50 border-red-100',
    gray: 'bg-gray-50 border-gray-100'
  };
  const textColors: Record<string, string> = {
    sky: 'text-sky-700',
    indigo: 'text-indigo-700',
    yellow: 'text-yellow-700',
    green: 'text-green-700',
    orange: 'text-orange-700',
    red: 'text-red-700',
    gray: 'text-gray-600'
  };

  return (
    <div 
      onClick={onClick}
      className={`${bgColors[color]} p-6 rounded-[1.5rem] border shadow-sm transition-all ${onClick ? 'cursor-pointer hover:scale-105 active:scale-95 hover:shadow-md' : ''}`}
    >
      <p className={`text-[10px] font-black uppercase mb-2 opacity-70 ${textColors[color]}`}>{label}</p>
      <p className={`text-3xl font-black ${textColors[color]}`}>{value}</p>
    </div>
  );
};

const RegionCard = ({ label, sub, value, color }: { label: string, sub: string, value: string, color: string }) => {
  const borderColors: Record<string, string> = {
    blue: 'border-b-blue-500',
    indigo: 'border-b-indigo-500',
    sky: 'border-b-sky-400',
    orange: 'border-b-orange-400',
    red: 'border-b-red-400'
  };
  const textColors: Record<string, string> = {
    blue: 'text-blue-600',
    indigo: 'text-indigo-600',
    sky: 'text-sky-500',
    orange: 'text-orange-500',
    red: 'text-red-500'
  };
  const bgColors: Record<string, string> = {
    blue: 'bg-blue-50/30',
    indigo: 'bg-indigo-50/30',
    sky: 'bg-sky-50/30',
    orange: 'bg-orange-50/30',
    red: 'bg-red-50/30'
  };

  return (
    <div className={`p-5 rounded-3xl border border-gray-100 border-b-4 ${borderColors[color]} ${bgColors[color]} shadow-sm flex flex-col items-center justify-center text-center transition-all hover:shadow-md hover:-translate-y-1`}>
      <p className={`text-[10px] font-black ${textColors[color]} uppercase mb-0.5 tracking-widest`}>{label}</p>
      <p className="text-[9px] font-bold text-gray-500 mb-2 h-6 px-2 leading-tight">{sub}</p>
      <p className="text-4xl font-black text-gray-800 drop-shadow-sm">{value}</p>
    </div>
  );
};

const PartStatCard = ({ label, value, color, icon }: { label: string, value: string, color: string, icon?: React.ReactNode }) => {
  const borderColors: Record<string, string> = {
    orange: 'border-b-orange-400',
    blue: 'border-b-blue-400',
    red: 'border-b-red-400',
    purple: 'border-b-purple-400',
    indigo: 'border-b-indigo-400',
    green: 'border-b-green-400'
  };
  const iconColors: Record<string, string> = {
    orange: 'text-orange-400 bg-orange-50',
    blue: 'text-blue-400 bg-blue-50',
    red: 'text-red-400 bg-red-50',
    purple: 'text-purple-400 bg-purple-50',
    indigo: 'text-indigo-400 bg-indigo-50',
    green: 'text-green-400 bg-green-50'
  };

  return (
    <div className={`bg-white p-8 rounded-[2.5rem] border border-gray-100 border-b-8 ${borderColors[color]} shadow-sm flex flex-col items-center justify-center text-center`}>
      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${iconColors[color]}`}>
        {icon || <Cpu size={20} />}
      </div>
      <p className="text-5xl font-black text-gray-800 mb-2">{value}</p>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
    </div>
  );
};


const MenuCard = ({ icon, label, color, onClick }: any) => {
  const colors: Record<string, string> = {
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    green: 'bg-green-50 text-green-600 border-green-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100',
    red: 'bg-red-50 text-red-600 border-red-100',
    gray: 'bg-gray-50 text-gray-600 border-gray-100'
  };

  return (
    <button 
      onClick={onClick}
      className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center justify-center gap-3 hover:border-blue-200 hover:shadow-md transition-all group"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform ${colors[color]}`}>
        {icon}
      </div>
      <p className="text-[9px] font-black text-gray-700 uppercase tracking-widest text-center">{label}</p>
    </button>
  );
};

export const LogItem = ({ date, user, action, status, statusColor, target, detail }: any) => (
  <div className="border-b border-gray-50 pb-3">
    <p className="text-[10px] font-bold text-gray-400">{date}</p>
    <p className="text-xs font-bold">
      <span className="text-blue-600 uppercase">{user}</span> {action} {' '}
      {status && <span className={`bg-${statusColor}-100 text-${statusColor}-700 px-2 py-0.5 rounded text-[10px]`}>{status}</span>}
      {target && <b>{target}</b>} {detail}
    </p>
  </div>
);
