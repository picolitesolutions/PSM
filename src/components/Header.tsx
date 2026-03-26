import React, { useState } from 'react';
import { UserRole } from '../types';
import { Power, Settings, Mail, Phone, LogOut } from 'lucide-react';
import { AccountSettingsModal } from './AccountSettingsModal';

interface HeaderProps {
  userRole: UserRole;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  requests: any[];
}

export const Header: React.FC<HeaderProps> = ({ userRole, activeTab, onTabChange, onLogout, requests }) => {
  const [showSettings, setShowSettings] = useState(false);
  const [userData, setUserData] = useState({
    name: 'BUDI SANTOSO',
    email: 'stanchil@gmail.com',
    phone: '+62 812-3456-7890',
    role: userRole,
    avatar: 'https://picsum.photos/seed/budi/150/150'
  });

  const stats = {
    request: requests.filter(r => !r.isDraft && r.status === 'Pending').length,
    assigned: requests.filter(r => !r.isDraft && r.status === 'Assigned').length,
    inProgress: requests.filter(r => !r.isDraft && (r.status === 'In Progress' || r.status === 'WIP')).length,
    solved: requests.filter(r => !r.isDraft && (r.status === 'Completed' || r.status === 'Solved')).length,
    waitingParts: requests.filter(r => !r.isDraft && r.status === 'Waiting Parts').length,
    unsolved: requests.filter(r => !r.isDraft && r.status === 'Unsolved').length,
    cancelled: requests.filter(r => !r.isDraft && r.status === 'Cancelled').length,
  };

  return (
    <header className="bg-white sticky top-0 z-[100] shadow-sm flex flex-col">
      <AccountSettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        userData={userData}
        onUpdateUser={(newData) => setUserData(prev => ({ ...prev, ...newData }))}
        onLogout={onLogout}
      />

      {/* Mobile Header (Sticky) */}
      <div className="md:hidden w-full px-6 py-4 flex justify-between items-center bg-white border-b border-gray-100">
        <div className="flex items-center gap-2">
          <img src="/PICOLITE LOGO HAKI.jpg" alt="Logo" className="h-8 w-auto object-contain" referrerPolicy="no-referrer" />
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-[10px] font-black text-gray-800 leading-none uppercase">{userData.name}</p>
            <p className="text-[8px] font-bold text-gray-400 uppercase mt-0.5">{userRole}</p>
          </div>
          <button 
            onClick={() => setShowSettings(true)}
            className="w-10 h-10 rounded-2xl bg-blue-900 flex items-center justify-center text-white font-bold text-xs shadow-lg overflow-hidden border-2 border-white ring-1 ring-gray-100"
          >
            <img src={userData.avatar} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </button>
        </div>
      </div>

      {/* Desktop Header Top Bar */}
      <div className="hidden md:flex w-full px-8 py-5 justify-between items-center min-h-[120px] bg-white">
        {/* Logo Section */}
        <div className="flex flex-col items-center min-w-[200px]">
          <img src="/PICOLITE LOGO HAKI.jpg" alt="Logo" className="w-[180px] h-auto object-contain" referrerPolicy="no-referrer" />
          <div className="text-[10px] font-black text-blue-800 tracking-[0.2em] uppercase mt-1">Service Management</div>
        </div>
        
        {/* Aesthetic Divider */}
        <div className="h-16 w-[1px] bg-gradient-to-b from-transparent via-gray-200 to-transparent mx-6"></div>
        
        {/* Service Status Stats - Compact */}
        <div className="flex-1 flex justify-center items-center gap-3">
          <HeaderStat label="Request" value={stats.request} color="sky" />
          <HeaderStat label="Assigned" value={stats.assigned} color="indigo" />
          <HeaderStat label="In Progress" value={stats.inProgress} color="yellow" />
          <HeaderStat label="Solved" value={stats.solved} color="green" />
          <HeaderStat label="Waiting Parts" value={stats.waitingParts} color="orange" />
          <HeaderStat label="Unsolved" value={stats.unsolved} color="red" />
          <HeaderStat label="Cancelled" value={stats.cancelled} color="gray" />
        </div>

        {/* Aesthetic Divider */}
        <div className="h-16 w-[1px] bg-gradient-to-b from-transparent via-gray-200 to-transparent mx-6"></div>

        {/* Account Section - Integrated & Larger Photo */}
        <div className="flex items-center gap-5 min-w-[240px] justify-end">
          <div className="flex flex-col items-end">
            <p className="text-sm font-black uppercase leading-none text-gray-800 tracking-tight">{userData.name}</p>
            <p className="text-[10px] font-bold text-blue-600 uppercase mt-1.5 tracking-wider">{userRole}</p>
            <button 
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-1.5 text-[9px] font-black text-gray-400 hover:text-blue-700 transition-colors mt-2 uppercase tracking-widest group"
            >
              <Settings size={12} className="group-hover:rotate-90 transition-transform duration-500" /> Account Settings
            </button>
          </div>
          
          <div className="relative group cursor-pointer" onClick={() => setShowSettings(true)}>
            <div className="w-16 h-16 rounded-[1.5rem] bg-blue-900 flex items-center justify-center text-white font-bold text-2xl shadow-xl border-2 border-white ring-1 ring-gray-100 overflow-hidden transition-transform group-hover:scale-105">
              <img src={userData.avatar} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            
            {/* Settings Dropdown/Tooltip Info */}
            <div className="absolute top-full right-0 mt-4 w-72 bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 p-6 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 transform origin-top-right scale-95 group-hover:scale-100">
              <div className="space-y-5">
                <div className="flex items-center gap-4 pb-4 border-b border-gray-50">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-700 font-black text-lg overflow-hidden">
                    <img src={userData.avatar} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-800 uppercase">{userData.name}</p>
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{userRole}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="bg-gray-50 p-3 rounded-2xl flex items-center gap-3">
                    <Mail size={14} className="text-gray-400" />
                    <div>
                      <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Email Address</p>
                      <p className="text-[11px] font-bold text-gray-700">{userData.email}</p>
                    </div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-2xl flex items-center gap-3">
                    <Phone size={14} className="text-gray-400" />
                    <div>
                      <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Phone Number</p>
                      <p className="text-[11px] font-bold text-gray-700">{userData.phone}</p>
                    </div>
                  </div>
                </div>
                <div className="pt-2 flex flex-col gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowSettings(true);
                    }}
                    className="w-full py-3 bg-blue-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-800 transition-all flex items-center justify-center gap-2"
                  >
                    <Settings size={14} /> Edit Profile
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onLogout();
                    }}
                    className="w-full py-3 bg-gray-50 text-red-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Bar (Desktop Only) */}
      <nav className="hidden md:flex items-center px-8 border-t border-gray-100 bg-white relative w-full">
        <div className="flex justify-center items-center gap-12 flex-1">
          {['HOME', 'DATABASE', 'SERVICE'].map((tab) => (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              className={`px-4 py-3 text-xs font-bold whitespace-nowrap transition-all uppercase tracking-widest border-b-4 ${
                activeTab === tab ? 'border-blue-700 text-blue-700' : 'border-transparent text-gray-400 hover:text-blue-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="absolute right-8 flex items-center h-full">
          <button onClick={onLogout}
            className="text-[10px] font-black text-red-500 hover:text-red-700 uppercase tracking-tighter cursor-pointer flex items-center gap-1.5 transition-colors">
            <Power size={12} /> LOG OUT
          </button>
        </div>
      </nav>
    </header>
  );
};

const HeaderStat = ({ label, value, color }: { label: string, value: number, color: string }) => {
  const colors: Record<string, string> = {
    sky: 'text-sky-600 bg-sky-50 border-sky-100',
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    yellow: 'text-yellow-600 bg-yellow-50 border-yellow-100',
    green: 'text-green-600 bg-green-50 border-green-100',
    orange: 'text-orange-600 bg-orange-50 border-orange-100',
    red: 'text-red-600 bg-red-50 border-red-100',
    gray: 'text-gray-500 bg-gray-50 border-gray-100'
  };

  return (
    <div className={`px-4 py-2 rounded-2xl border ${colors[color]} flex flex-col items-center min-w-[90px] shadow-sm`}>
      <p className="text-[8px] font-black uppercase tracking-widest mb-0.5">{label}</p>
      <p className="text-xl font-black leading-none">{value}</p>
    </div>
  );
};

