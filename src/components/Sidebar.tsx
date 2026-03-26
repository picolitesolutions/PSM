import React from 'react';
import { 
  Gauge, 
  Boxes, 
  MapPin, 
  History, 
  Hospital, 
  Database, 
  Tags, 
  Truck, 
  Zap, 
  Briefcase, 
  Printer, 
  UserCog,
  Settings2,
  FileText,
  UserCheck,
  PackageSearch
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  activeSection: string;
  onSectionChange: (section: string) => void;
  userRole: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, activeSection, onSectionChange, userRole }) => {
  const isMgr = userRole === 'Administrator' || userRole === 'Manager';

  const renderHomeMenu = () => (
    <div className="space-y-1">
      <p className="text-[10px] font-black text-gray-400 uppercase px-4 py-4 tracking-widest">Home Menu</p>
      <SidebarItem 
        icon={<Gauge size={16} />} 
        label="SERVICE DASHBOARD" 
        active={activeSection === 'service-dashboard'} 
        onClick={() => onSectionChange('service-dashboard')} 
      />
      <SidebarItem 
        icon={<Boxes size={16} />} 
        label="SPAREPARTS TRACKING" 
        active={activeSection === 'parts-tracking'} 
        onClick={() => onSectionChange('parts-tracking')} 
      />
      <SidebarItem 
        icon={<MapPin size={16} />} 
        label="MILESTONE MAP" 
        active={activeSection === 'milestone'} 
        onClick={() => onSectionChange('milestone')} 
      />
    </div>
  );

  const renderDatabaseMenu = () => (
    <div className="space-y-1">
      <p className="text-[10px] font-black text-gray-400 uppercase px-4 py-2 tracking-widest mt-2">Database Menu</p>
      <SidebarItem 
        icon={<Hospital size={16} />} 
        label="CUSTOMER DATA" 
        active={activeSection === 'customer-list'} 
        onClick={() => onSectionChange('customer-list')} 
      />
      <SidebarItem 
        icon={<Database size={16} />} 
        label="INSTALLATION DATABASE" 
        active={activeSection === 'installation-list'} 
        onClick={() => onSectionChange('installation-list')} 
      />
      
      <p className="text-[10px] font-black text-gray-400 uppercase px-4 py-2 tracking-widest mt-4">System Settings</p>
      <SidebarItem icon={<Zap size={16} />} label="OPERATIONAL SETTINGS" active={activeSection === 'operational-settings'} onClick={() => onSectionChange('operational-settings')} />
      <SidebarItem icon={<Printer size={16} />} label="BRANDS & MODELS" active={activeSection === 'printer-brands'} onClick={() => onSectionChange('printer-brands')} />
      <SidebarItem icon={<Boxes size={16} />} label="MASTER PARTS CATALOG" active={activeSection === 'parts-catalog'} onClick={() => onSectionChange('parts-catalog')} />
      <SidebarItem icon={<UserCog size={16} />} label="EMPLOYEES" active={activeSection === 'employees'} onClick={() => onSectionChange('employees')} />
      <SidebarItem icon={<Settings2 size={16} />} label="SYSTEM SETTING" active={activeSection === 'system-setting'} onClick={() => onSectionChange('system-setting')} />
      {isMgr && (
        <SidebarItem 
          icon={<History size={16} />} 
          label="ACTIVITY LOGS" 
          active={activeSection === 'activity-logs'} 
          onClick={() => onSectionChange('activity-logs')} 
        />
      )}
    </div>
  );

  const renderServiceMenu = () => (
    <div className="space-y-1">
      <p className="text-[10px] font-black text-gray-400 uppercase px-4 py-2 tracking-widest mt-2">Service Operations</p>
      <SidebarItem 
        icon={<FileText size={16} />} 
        label="SERVICE REQUEST" 
        active={activeSection === 'request-data'} 
        onClick={() => onSectionChange('request-data')} 
      />
      <SidebarItem 
        icon={<Boxes size={16} />} 
        label="PARTS MANAGEMENT" 
        active={activeSection === 'parts-management'} 
        onClick={() => onSectionChange('parts-management')} 
      />
      
      <p className="text-[10px] font-black text-gray-400 uppercase px-4 py-2 tracking-widest mt-4">Service Status</p>
      <SidebarItem icon={<History size={16} />} label="IN PROGRESS" active={activeSection === 'status-in-progress'} onClick={() => onSectionChange('status-in-progress')} />
      <SidebarItem icon={<History size={16} />} label="SOLVED" active={activeSection === 'status-solved'} onClick={() => onSectionChange('status-solved')} />
      <SidebarItem icon={<History size={16} />} label="UNSOLVED" active={activeSection === 'status-unsolved'} onClick={() => onSectionChange('status-unsolved')} />
      <SidebarItem icon={<History size={16} />} label="CANCELLED" active={activeSection === 'status-cancelled'} onClick={() => onSectionChange('status-cancelled')} />
      <SidebarItem icon={<PackageSearch size={16} />} label="WAITING FOR PARTS" active={activeSection === 'status-waiting-parts'} onClick={() => onSectionChange('status-waiting-parts')} />
      <SidebarItem icon={<History size={16} />} label="PARTS PENDING RETURN" active={activeSection === 'status-pending-return'} onClick={() => onSectionChange('status-pending-return')} />
      <SidebarItem icon={<FileText size={16} />} label="SERVICE REPORT" active={activeSection === 'status-report'} onClick={() => onSectionChange('status-report')} />
    </div>
  );

  return (
    <aside className="hidden md:flex w-64 bg-white border-r flex-col p-4 shrink-0 sticky top-[125px] h-[calc(100vh-125px)] overflow-y-auto">
      {activeTab === 'HOME' && renderHomeMenu()}
      {activeTab === 'DATABASE' && renderDatabaseMenu()}
      {activeTab === 'SERVICE' && renderServiceMenu()}
    </aside>
  );
};

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black transition-all hover:bg-gray-50 ${
      active ? 'bg-blue-50 text-blue-700 border-r-4 border-blue-700' : 'text-gray-400'
    }`}
  >
    <span className={`w-4 flex justify-center ${active ? 'text-blue-700' : 'text-gray-400'}`}>{icon}</span>
    {label}
  </button>
);
