import React, { useState, useEffect } from 'react';
import { UserRole, ServiceRequest } from './types';
import { Login } from './components/Login';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardHome } from './components/DashboardHome';
import { DatabaseSection } from './components/DatabaseSection';
import { ServiceSection } from './components/ServiceSection';
import { Home, Layers, Wrench, Boxes, MapPin, Hospital, Database, History, Tags, Truck, Zap, Briefcase, Printer, UserCog, FileText, UserCheck, Settings2 } from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('Administrator');
  const [activeTab, setActiveTab] = useState('HOME');
  const [activeSection, setActiveSection] = useState('service-dashboard');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [initialSelectedRequestId, setInitialSelectedRequestId] = useState<string | null>(null);

  const handleViewJobDetail = (id: string) => {
    setInitialSelectedRequestId(id);
    setActiveTab('SERVICE');
    setActiveSection('request-data');
  };

  const [requests, setRequests] = useState<ServiceRequest[]>([
    { id: 'REQ-2603-001', customer: 'RSUD Medika Bakti', address: 'Jl. Kesehatan No. 1', requester: 'Dr. Ahmad', brand: 'X-Ray', printer: 'V2', sn: 'SN001', type: 'Repair', mode: 'On-Site', priority: 'Critical', problem: 'No power', status: 'Assigned', isDraft: false, technician: 'Ahmad', woNumber: 'WO-2603-001', timestamp: '10 Mar 2026, 10:00:00' },
    { id: 'REQ-2603-002', customer: 'Klinik Utama Sehat', address: 'Jl. Sehat No. 10', requester: 'Suster Ina', brand: 'USG', printer: 'Pro', sn: 'SN002', type: 'Maintenance', mode: 'On-Site', priority: 'Urgent', problem: 'Blurry image', status: 'Pending', isDraft: false, technician: null, timestamp: '11 Mar 2026, 11:00:00' },
    { id: 'REQ-2603-003', customer: 'RS Kasih Bunda', address: 'Jl. Bunda No. 5', requester: 'Bpk. Budi', brand: 'MRI', printer: 'Elite', sn: 'SN003', type: 'Installation', mode: 'On-Site', priority: 'Normal', problem: 'New setup', status: 'In Progress', isDraft: false, technician: 'Budi Santoso', woNumber: 'WO-2603-002', timestamp: '12 Mar 2026, 12:00:00' },
    { id: 'REQ-2603-004', customer: 'Lab Klinik Prodia', address: 'Jl. Kramat Raya No. 150', requester: 'Ibu Maya', brand: 'Hematology', printer: 'X1', sn: 'SN004', type: 'Repair', mode: 'Remote', priority: 'High', problem: 'Software error', status: 'Draft', isDraft: true, technician: null, timestamp: '13 Mar 2026, 13:00:00' },
    { id: 'REQ-2603-005', customer: 'RSUD Medika Bakti', address: 'Jl. Kesehatan No. 1', requester: 'Dr. Ahmad', brand: 'X-Ray', printer: 'V2', sn: 'SN001', type: 'Maintenance', mode: 'On-Site', priority: 'Normal', problem: 'Routine checkup', status: 'Completed', isDraft: false, technician: 'Ahmad', woNumber: 'WO-2602-099', timestamp: '15 Feb 2026, 09:00:00', completedAt: '15 Feb 2026, 11:00:00' },
    { id: 'REQ-2603-006', customer: 'Klinik Sejahtera', address: 'Jl. Sejahtera No. 5', requester: 'Bpk. Anto', brand: 'USG', printer: 'Elite', sn: 'SN006', type: 'Repair', mode: 'On-Site', priority: 'High', problem: 'Probe failure', status: 'Waiting Parts', isDraft: false, technician: 'Budi Santoso', woNumber: 'WO-2603-003', pendingParts: ['Probe Cable', 'Connector'], pendingSince: '2026-03-15', timestamp: '15 Mar 2026, 10:00:00' },
    { id: 'REQ-2603-007', customer: 'RS Harapan Kita', address: 'Jl. Harapan No. 10', requester: 'Ibu Sari', brand: 'MRI', printer: 'Pro', sn: 'SN007', type: 'Repair', mode: 'On-Site', priority: 'Critical', problem: 'Cooling system error', status: 'Waiting Parts', isDraft: false, technician: 'Ahmad', woNumber: 'WO-2603-004', pendingParts: ['Compressor', 'Coolant'], pendingSince: '2026-03-10', timestamp: '10 Mar 2026, 14:00:00' }
  ]);

  const [spareParts, setSpareParts] = useState<any[]>([
    { 
      id: '1', 
      name: 'Motherboard X-Ray V2', 
      officialName: 'Main Board Control System V2.1',
      code: 'SKU-MB-001', 
      factoryPartNumber: 'FL-MB-8821-X',
      brand: 'FLORA',
      type: 'Electronic',
      category: 'Main Board',
      stock: 5, 
      minStock: 2,
      image: 'https://picsum.photos/seed/motherboard/200/200'
    },
    { 
      id: '2', 
      name: 'Power Supply 500W', 
      officialName: 'Switching Power Supply 500W DC',
      code: 'SKU-PS-002', 
      factoryPartNumber: 'JW-PS-500W-A',
      brand: 'JWEI',
      type: 'Power',
      category: 'Power Supply',
      stock: 1, 
      minStock: 3,
      image: 'https://picsum.photos/seed/powersupply/200/200'
    },
    { 
      id: '3', 
      name: 'Sensor Cable 2M', 
      officialName: 'Optical Sensor Connection Cable 2000mm',
      code: 'SKU-CB-003', 
      factoryPartNumber: 'GEN-CB-OPT-2M',
      brand: 'Generic',
      type: 'Cable',
      category: 'Sensor',
      stock: 15, 
      minStock: 5,
      image: 'https://picsum.photos/seed/cable/200/200'
    },
  ]);

  useEffect(() => {
    const logged = localStorage.getItem('isLoggedIn') === 'true';
    if (logged) {
      setIsLoggedIn(true);
      setUserRole((localStorage.getItem('userRole') as UserRole) || 'Administrator');
    }
  }, []);

  const handleLogin = (role: UserRole) => {
    setIsLoggedIn(true);
    setUserRole(role);
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userRole', role);
  };

  const handleLogout = () => {
    if (window.confirm("Yakin ingin keluar dari sistem?")) {
      setIsLoggedIn(false);
      localStorage.clear();
    }
  };

  const switchTab = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'HOME') setActiveSection('service-dashboard');
    else if (tab === 'DATABASE') setActiveSection('customer-list');
    else if (tab === 'SERVICE') setActiveSection('request-data');
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <Header 
        userRole={userRole} 
        activeTab={activeTab} 
        onTabChange={switchTab} 
        onLogout={handleLogout} 
        requests={requests}
      />

      <div className="flex-1 flex w-full relative">
        {activeTab !== 'HOME' && (
          <Sidebar 
            activeTab={activeTab} 
            activeSection={activeSection} 
            onSectionChange={setActiveSection} 
            userRole={userRole} 
          />
        )}

        <main className="flex-1 p-4 md:p-8 min-w-0 bg-[#f8fafc]">
          {activeTab === 'HOME' && (
            <DashboardHome 
              activeSection={activeSection} 
              userRole={userRole} 
              requests={requests}
              spareParts={spareParts}
              onSectionChange={setActiveSection}
              onTabChange={switchTab}
              onViewJobDetail={handleViewJobDetail}
            />
          )}
          
          {activeTab === 'DATABASE' && (
            <DatabaseSection activeSection={activeSection} onSectionChange={setActiveSection} />
          )}

          {activeTab === 'SERVICE' && (
            <ServiceSection 
              activeSection={activeSection} 
              onSectionChange={setActiveSection}
              requests={requests}
              setRequests={setRequests}
              spareParts={spareParts}
              setSpareParts={setSpareParts}
              initialSelectedRequestId={initialSelectedRequestId}
            />
          )}
        </main>
      </div>

      {/* Bottom Nav Mobile */}
      <div className="bottom-nav-fix md:hidden px-4 fixed bottom-0 left-0 right-0 h-20 bg-white border-t border-gray-100 flex justify-around items-center z-[9990] shadow-lg">
        <button 
          onClick={() => switchTab('HOME')}
          className={`flex flex-col items-center justify-center gap-1 transition-transform w-1/3 ${activeTab === 'HOME' ? 'text-blue-600' : 'text-gray-400'}`}
        >
          <Home size={20} /><span className="text-[9px] font-bold uppercase">HOME</span>
        </button>
        <button 
          onClick={() => setIsMenuOpen(true)}
          className="flex flex-col items-center justify-center gap-1 active:scale-90 transition-transform w-1/3 text-gray-600"
        >
          <div className="bg-gray-100 w-12 h-12 rounded-full flex items-center justify-center mb-0.5 border border-gray-200 shadow-sm">
            <Layers size={20} />
          </div>
          <span className="text-[9px] font-black uppercase">MENU</span>
        </button>
        <button 
          onClick={() => switchTab('SERVICE')}
          className={`flex flex-col items-center justify-center gap-1 transition-transform w-1/3 ${activeTab === 'SERVICE' ? 'text-blue-600' : 'text-gray-400'}`}
        >
          <Wrench size={20} /><span className="text-[9px] font-bold uppercase">SERVICE</span>
        </button>
      </div>

      {/* Menu Overlay Mobile */}
      {isMenuOpen && (
        <>
          <div 
            onClick={() => setIsMenuOpen(false)}
            className="fixed inset-0 bg-black/40 z-[9990] backdrop-blur-sm transition-opacity"
          />
          <div className="fixed bottom-0 left-0 right-0 bg-white z-[9999] rounded-t-[2.5rem] shadow-2xl transform transition-transform duration-300 ease-out md:hidden flex flex-col max-h-[85vh]">
            <div className="flex justify-center pt-5 pb-2 shrink-0">
              <div className="w-12 h-1.5 bg-gray-200 rounded-full" />
            </div>
            <div className="px-8 py-4 border-b border-gray-50 text-center shrink-0">
              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Pilih Menu Layar</h4>
            </div>
            <div className="p-6 overflow-y-auto space-y-6 flex-1 pb-10">
              <div className="space-y-6">
                <div>
                  <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Dashboard & Tracker</h5>
                  <div className="grid grid-cols-2 gap-4">
                    <MenuButton icon={<Home size={18} />} label="Dashboard" color="text-blue-500" onClick={() => { switchTab('HOME'); setActiveSection('service-dashboard'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<Boxes size={18} />} label="Spareparts" color="text-orange-500" onClick={() => { switchTab('HOME'); setActiveSection('parts-tracking'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<MapPin size={18} />} label="Milestone" color="text-blue-500" onClick={() => { switchTab('HOME'); setActiveSection('milestone'); setIsMenuOpen(false); }} />
                    {(userRole === 'Administrator' || userRole === 'Manager') && (
                      <MenuButton icon={<History size={18} />} label="Activity Logs" color="text-gray-500" onClick={() => { switchTab('HOME'); setActiveSection('activity-logs'); setIsMenuOpen(false); }} />
                    )}
                  </div>
                </div>
                <div>
                  <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Data & Instalasi</h5>
                  <div className="grid grid-cols-2 gap-4">
                    <MenuButton icon={<Hospital size={18} />} label="Customer" color="text-purple-500" onClick={() => { switchTab('DATABASE'); setActiveSection('customer-list'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<Database size={18} />} label="Installation" color="text-purple-500" onClick={() => { switchTab('DATABASE'); setActiveSection('installation-list'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<Tags size={18} />} label="Types" color="text-blue-600" onClick={() => { switchTab('DATABASE'); setActiveSection('service-types'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<Truck size={18} />} label="Methods" color="text-indigo-600" onClick={() => { switchTab('DATABASE'); setActiveSection('service-methods'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<Zap size={18} />} label="Priorities" color="text-orange-600" onClick={() => { switchTab('DATABASE'); setActiveSection('priorities'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<Briefcase size={18} />} label="Job Titles" color="text-purple-600" onClick={() => { switchTab('DATABASE'); setActiveSection('job-titles'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<Printer size={18} />} label="Brands" color="text-green-600" onClick={() => { switchTab('DATABASE'); setActiveSection('printer-brands'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<UserCog size={18} />} label="Employees" color="text-red-600" onClick={() => { switchTab('DATABASE'); setActiveSection('employees'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<Settings2 size={18} />} label="System Setting" color="text-blue-700" onClick={() => { switchTab('DATABASE'); setActiveSection('system-setting'); setIsMenuOpen(false); }} />
                  </div>
                </div>
                <div>
                  <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Service Operations</h5>
                  <div className="grid grid-cols-2 gap-4">
                    <MenuButton icon={<FileText size={18} />} label="Request" color="text-blue-500" onClick={() => { switchTab('SERVICE'); setActiveSection('request-data'); setIsMenuOpen(false); }} />
                    <MenuButton icon={<UserCheck size={18} />} label="Assign Job" color="text-emerald-500" onClick={() => { switchTab('SERVICE'); setActiveSection('assign-job'); setIsMenuOpen(false); }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const MenuButton = ({ icon, label, color, onClick }: any) => (
  <button 
    onClick={onClick}
    className="flex flex-col items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 active:scale-95 transition-all"
  >
    <div className={`w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-base ${color}`}>
      {icon}
    </div>
    <span className="text-[9px] font-black text-gray-700 uppercase tracking-wide text-center">{label}</span>
  </button>
);

