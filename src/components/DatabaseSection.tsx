import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { Hospital, Database, Tags, Truck, Zap, Briefcase, Printer, UserCog, Plus, Loader2, CheckCircle2, ChevronRight, X, Settings2, History, Boxes, Cpu, Image as ImageIcon, MapPin, Search, AlertCircle } from 'lucide-react';
import { LogItem } from './DashboardHome';
import { NewCustomerModal } from './NewCustomerModal';
import { NewInstallationModal } from './NewInstallationModal';
import { NewBrandModal } from './NewBrandModal';
import { NewEmployeeModal } from './NewEmployeeModal';
import { NewPartModal } from './NewPartModal';
import { NewUserModal } from './NewUserModal';

interface DatabaseSectionProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

interface SettingsListSectionProps {
  title: string;
  icon: React.ReactNode;
  type: string;
  customModal?: (isOpen: boolean, onClose: () => void, onSuccess: () => void) => React.ReactNode;
}

const SettingsListSection: React.FC<SettingsListSectionProps> = ({ title, icon, type, customModal }) => {
  const [items, setItems] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [newItemName, setNewItemName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [printheadData, setPrintheadData] = useState({ brand: '', name: '', inkType: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItems();
  }, [type]);

  const fetchItems = async () => {
    try {
      const response = await fetch(`/api/settings/${type.toLowerCase().replace(/\s+/g, '-')}`);
      if (response.ok) {
        const data = await response.json();
        setItems(data);
      }
    } catch (error) {
      console.error(`Error fetching ${type}:`, error);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = items.filter(item => 
    (item.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.brand || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.inkType || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = type === 'Printhead Type' 
      ? { ...printheadData, status: 'Active' }
      : { name: newItemName, status: 'Active' };

    if (type !== 'Printhead Type' && !newItemName.trim()) return;
    if (type === 'Printhead Type' && (!printheadData.brand || !printheadData.name || !printheadData.inkType)) return;
    
    try {
      const url = `/api/settings/${type.toLowerCase().replace(/\s+/g, '-')}`;
      const method = editingItem ? 'PUT' : 'POST';
      const finalUrl = editingItem ? `${url}/${editingItem.id}` : url;

      const response = await fetch(finalUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      
      if (response.ok) {
        fetchItems();
        setNewItemName('');
        setPrintheadData({ brand: '', name: '', inkType: '' });
        setShowAddModal(false);
        setEditingItem(null);
      }
    } catch (error) {
      console.error(`Error saving ${type}:`, error);
    }
  };

  const startEdit = (item: any) => {
    setEditingItem(item);
    if (type === 'Printhead Type') {
      setPrintheadData({ brand: item.brand || '', name: item.name || '', inkType: item.inkType || '' });
    } else {
      setNewItemName(item.name);
    }
    setShowAddModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
        <div className="flex-shrink-0">
          <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
            {icon} {title}
          </h3>
          <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Manage {title} Database</p>
        </div>

        <div className="flex-1 max-w-md mx-auto w-full relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text"
            placeholder={`Search ${title}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-[11px] font-bold uppercase tracking-widest focus:border-blue-700 outline-none transition-all shadow-sm"
          />
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-md transition-all flex items-center gap-2 active:scale-95 flex-shrink-0"
        >
          <Plus size={16} /> Add New {type}
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <th className="px-6 py-4">Name / Description</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-xs font-bold text-gray-400 italic uppercase tracking-widest">No data available</td>
              </tr>
            ) : (
              filteredItems.map(item => (
                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-xs font-black text-gray-700 uppercase">
                    {type === 'Printhead Type' ? (
                      <div>
                        <p>{item.brand} - {item.name}</p>
                        <p className="text-[9px] text-gray-400">{item.inkType}</p>
                      </div>
                    ) : (
                      <>
                        {item.name}
                        {item.role && <span className="ml-2 text-[9px] text-blue-500 font-black">[{item.role}]</span>}
                      </>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">{item.status}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <button 
                        onClick={() => startEdit(item)}
                        className="text-[10px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-wider underline"
                      >
                        Edit
                      </button>
                      <button className="text-[10px] font-black text-red-500 hover:text-red-700 uppercase tracking-wider underline">Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {customModal ? (
        customModal(showAddModal, () => setShowAddModal(false), fetchItems)
      ) : showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-[10001] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-black text-gray-700 uppercase text-xs tracking-widest">{editingItem ? 'Edit' : 'Add New'} {type}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingItem(null); }} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddItem} className="p-6 space-y-4">
              {type === 'Printhead Type' ? (
                <>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 block mb-1 uppercase tracking-wide">Brand *</label>
                    <input 
                      required 
                      value={printheadData.brand}
                      onChange={(e) => setPrintheadData({...printheadData, brand: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-700 text-xs font-bold transition-all" 
                      placeholder="e.g. Konica Minolta" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 block mb-1 uppercase tracking-wide">Name *</label>
                    <input 
                      required 
                      value={printheadData.name}
                      onChange={(e) => setPrintheadData({...printheadData, name: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-700 text-xs font-bold transition-all" 
                      placeholder="e.g. 512i" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 block mb-1 uppercase tracking-wide">Ink Type *</label>
                    <input 
                      required 
                      value={printheadData.inkType}
                      onChange={(e) => setPrintheadData({...printheadData, inkType: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-700 text-xs font-bold transition-all" 
                      placeholder="e.g. Solvent / UV" 
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="text-[10px] font-black text-gray-500 block mb-1 uppercase tracking-wide">{type} Name *</label>
                  <input 
                    required 
                    autoFocus
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-700 text-xs font-bold transition-all" 
                    placeholder={`Enter ${type.toLowerCase()} name...`} 
                  />
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => { setShowAddModal(false); setEditingItem(null); }} className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-600">Cancel</button>
                <button type="submit" className="bg-blue-700 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md hover:bg-blue-800 transition-all">{editingItem ? 'Update' : 'Save'} {type}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const OperationalSettingsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Service Type');
  
  const tabs = [
    { id: 'Service Type', label: 'Service Types', icon: <Tags size={14} /> },
    { id: 'Method', label: 'Service Methods', icon: <Truck size={14} /> },
    { id: 'Priority', label: 'Priorities', icon: <Zap size={14} /> },
    { id: 'Printhead Type', label: 'Printhead Types', icon: <Cpu size={14} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
        <div>
          <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
            <Settings2 className="text-blue-700" size={18} /> Operational Settings
          </h3>
          <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Configure Service Parameters & Classifications</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-blue-700 text-white shadow-md' 
                : 'bg-white text-gray-400 border border-gray-100 hover:bg-gray-50'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <SettingsListSection 
        title={activeTab + 's'} 
        icon={tabs.find(t => t.id === activeTab)?.icon} 
        type={activeTab} 
      />
    </div>
  );
};

const SystemSettingSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState('User Management');
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewUserModal, setShowNewUserModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (user: any) => {
    try {
      const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  };

  const handleResetPassword = (user: any) => {
    // In real app, this would call an API
    alert(`Password for ${user.name} has been reset to default.`);
  };

  const handleEditRole = async (user: any) => {
    const roles: UserRole[] = ['Administrator', 'Manager', 'Supervisor/Leader', 'Admin', 'Teknisi'];
    const currentIdx = roles.indexOf(user.role);
    const nextRole = roles[(currentIdx + 1) % roles.length];
    
    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      });
      if (response.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Error updating user role:', error);
    }
  };

  const tabs = [
    { id: 'User Management', label: 'User Management', icon: <UserCog size={14} /> },
    { id: 'Role Permissions', label: 'Role Permissions', icon: <Settings2 size={14} /> },
    { id: 'Activity Logs', label: 'Activity Logs', icon: <History size={14} /> },
  ];

  const roles = [
    { 
      role: 'Administrator', 
      web: 'Full Access', 
      app: 'Full Access', 
      desc: 'System owner with unrestricted access to all modules and settings.' 
    },
    { 
      role: 'Manager', 
      web: 'View & Approval', 
      app: 'View & Approval', 
      desc: 'Management level for monitoring reports and approving requests.' 
    },
    { 
      role: 'Supervisor/Leader', 
      web: 'Operational & Assign', 
      app: 'Operational & Assign', 
      desc: 'Team leaders managing daily operations and task assignments.' 
    },
    { 
      role: 'Admin', 
      web: 'Input & Admin', 
      app: 'No Access', 
      desc: 'Back-office staff for data entry and administrative tasks. Web only.' 
    },
    { 
      role: 'Teknisi', 
      web: 'No Access', 
      app: 'Mobile App Only', 
      desc: 'Field engineers using mobile app for service tasks. Blocked from Web.' 
    },
  ];

  const filteredUsers = users.filter(u => 
    (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <NewUserModal 
        isOpen={showNewUserModal} 
        onClose={() => setShowNewUserModal(false)} 
        onSuccess={fetchUsers} 
      />
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
        <div>
          <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
            <Settings2 className="text-blue-700" size={18} /> System Setting
          </h3>
          <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Access Control & System Audit Center</p>
        </div>
        
        {activeTab === 'User Management' && (
          <button 
            onClick={() => setShowNewUserModal(true)}
            className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-md transition-all flex items-center gap-2 active:scale-95 flex-shrink-0"
          >
            <Plus size={16} /> Add New User
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-blue-700 text-white shadow-md' 
                : 'bg-white text-gray-400 border border-gray-100 hover:bg-gray-50'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'User Management' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-[11px] font-bold uppercase tracking-widest focus:border-blue-700 outline-none transition-all shadow-sm"
            />
          </div>
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <th className="px-6 py-4">Name (Employee)</th>
                  <th className="px-6 py-4">Email (Login)</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-2 text-gray-400">
                        <Loader2 className="animate-spin" size={24} />
                        <p className="text-[10px] font-black uppercase tracking-widest">Loading Users...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-[10px] font-black text-gray-400 uppercase tracking-widest italic">No users found</td>
                  </tr>
                ) : (
                  filteredUsers.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-xs font-black text-gray-700 uppercase">{user.name}</p>
                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tight">ID: EMP-{String(user.employeeId || user.id).padStart(3, '0')}</p>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-gray-500">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">{user.role}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                          user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-3">
                          <button 
                            onClick={() => handleEditRole(user)}
                            className="text-[10px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-wider underline"
                          >
                            Edit Role
                          </button>
                          <button 
                            onClick={() => handleResetPassword(user)}
                            className="text-[10px] font-black text-gray-400 hover:text-gray-600 uppercase tracking-wider underline"
                          >
                            Reset Pwd
                          </button>
                          <button 
                            onClick={() => handleToggleUserStatus(user)}
                            className={`text-[10px] font-black uppercase tracking-wider underline ${
                              user.status === 'Active' ? 'text-red-500 hover:text-red-700' : 'text-green-500 hover:text-green-700'
                            }`}
                          >
                            {user.status === 'Active' ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'Role Permissions' && (
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <th className="px-6 py-4">Role Name</th>
                  <th className="px-6 py-4">Web Access</th>
                  <th className="px-6 py-4">Mobile App</th>
                  <th className="px-6 py-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {roles.map((r, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">{r.role}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${r.web === 'No Access' ? 'bg-red-500' : 'bg-green-500'}`} />
                        <span className="text-[10px] font-black text-gray-700 uppercase">{r.web}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${r.app === 'No Access' ? 'bg-red-500' : 'bg-green-500'}`} />
                        <span className="text-[10px] font-black text-gray-700 uppercase">{r.app}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase leading-relaxed max-w-xs">{r.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'Activity Logs' && (
        <div className="space-y-4">
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Target Data</th>
                  <th className="px-6 py-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {[
                  { time: '20 Mar, 14:20', user: 'Ahmad Faisal', action: 'CREATE', target: 'CUSTOMER', details: 'Added PT. Maju Jaya' },
                  { time: '20 Mar, 13:45', user: 'Citra Dewi', action: 'UPDATE', target: 'SERVICE_REQUEST', details: 'Updated status to Solved #SR-001' },
                  { time: '20 Mar, 11:10', user: 'Budi Santoso', action: 'LOGIN', target: 'SYSTEM', details: 'Successful login from Web' },
                  { time: '19 Mar, 16:30', user: 'Dedi Kurniawan', action: 'UPDATE', target: 'WORK_LOG', details: 'Added work log for #SR-005' },
                  { time: '19 Mar, 15:00', user: 'Ahmad Faisal', action: 'DEACTIVATE', target: 'USER', details: 'Deactivated user Eka Putri' },
                ].map((log, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">{log.time}</td>
                    <td className="px-6 py-4 text-xs font-black text-gray-700 uppercase">{log.user}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                        log.action === 'CREATE' ? 'bg-green-100 text-green-700' :
                        log.action === 'UPDATE' ? 'bg-blue-100 text-blue-700' :
                        log.action === 'DELETE' || log.action === 'DEACTIVATE' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase">{log.target}</td>
                    <td className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export const DatabaseSection: React.FC<DatabaseSectionProps> = ({ activeSection, onSectionChange }) => {
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [showNewInstallationModal, setShowNewInstallationModal] = useState(false);
  const [showNewPartModal, setShowNewPartModal] = useState(false);
  const [selectedPart, setSelectedPart] = useState<any>(null);

  const renderPartDetail = (part: any) => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
        <button onClick={() => setSelectedPart(null)} className="w-10 h-10 rounded-xl bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 transition-all">
          <X size={20} />
        </button>
        <div>
          <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
            Part Detail <span className="text-blue-700">#{part.sku || 'SKU-MB-001'}</span>
          </h3>
          <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Detailed specifications for sparepart</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-8">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="w-full md:w-64 h-64 bg-gray-50 rounded-[2rem] border border-gray-100 overflow-hidden flex items-center justify-center">
                <img src="https://picsum.photos/seed/motherboard/400/400" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="flex-1 space-y-6">
                <div>
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">{part.brand || 'FLORA'}</p>
                  <h2 className="text-2xl font-black text-gray-800 uppercase leading-tight">{part.name || 'Main Board Control System V2.1'}</h2>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Category</p>
                    <p className="text-xs font-black text-gray-700 uppercase">{part.category || 'Main Board'}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">SKU Number</p>
                    <p className="text-xs font-black text-blue-700 uppercase">{part.sku || 'SKU-MB-001'}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Factory Part Number</p>
                    <p className="text-xs font-black text-gray-700 uppercase">{part.factoryPartNumber || 'FL-MB-8821-X'}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Official Name</p>
                    <p className="text-xs font-black text-gray-700 uppercase">{part.officialName || 'Flora Main Controller Board Rev 2.1'}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="pt-8 border-t border-gray-50">
              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Stock Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Current Stock</p>
                  <p className="text-xl font-black text-gray-800">5 Units</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Min. Stock Level</p>
                  <p className="text-xl font-black text-orange-600">2 Units</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Status</p>
                  <p className="text-xl font-black text-green-600 uppercase">In Stock</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
            <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2">Quick Actions</h4>
            <button className="w-full bg-blue-700 text-white p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-md hover:bg-blue-800 transition-all flex items-center justify-center gap-2">
              Edit Part Details
            </button>
            <button className="w-full bg-white border border-gray-200 text-gray-600 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
              Update Stock Level
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [selectedInstallation, setSelectedInstallation] = useState<any>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [installationSearch, setInstallationSearch] = useState('');
  const [partSearch, setPartSearch] = useState('');

  const renderInstallationDetail = (installation: any) => {
    // Warranty Logic
    const today = new Date();
    const expDate = new Date(installation.warrantyExp || '2025-01-01');
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let warrantyStatus = 'Active';
    let statusColor = 'text-green-600 bg-green-50 border-green-200';
    let reminder = null;

    if (diffDays < 0) {
      warrantyStatus = 'Expired';
      statusColor = 'text-red-600 bg-red-50 border-red-200';
      if (diffDays >= -7) {
        reminder = { text: "Warranty expired 1 week ago!", type: 'expired' };
      }
    } else if (diffDays <= 30) {
      warrantyStatus = 'Expiring Soon';
      statusColor = 'text-orange-600 bg-orange-50 border-orange-200';
      reminder = { text: `Warranty will expire in ${diffDays} days!`, type: 'warning' };
    }

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
          <button onClick={() => setSelectedInstallation(null)} className="w-10 h-10 rounded-xl bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 transition-all">
            <X size={20} />
          </button>
          <div>
            <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
              Installation Detail <span className="text-blue-700">#{installation.serialNumber || installation.sn || 'SN-12345'}</span>
            </h3>
            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Full installation record from database</p>
          </div>
        </div>

        {reminder && (
          <div className={`p-4 rounded-2xl border flex items-center gap-3 animate-pulse ${reminder.type === 'expired' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-orange-50 border-orange-200 text-orange-700'}`}>
            <AlertCircle size={18} />
            <p className="text-[11px] font-black uppercase tracking-widest">{reminder.text}</p>
          </div>
        )}

        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2">Customer & Location</h4>
              <div className="space-y-4">
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Customer Name</p>
                  <p className="text-sm font-black text-gray-800 uppercase">{installation.customerName || installation.customer || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Installation Address</p>
                  <p className="text-xs font-bold text-gray-500">{installation.address || 'N/A'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2">Machine Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Brand</p>
                  <p className="text-xs font-black text-gray-700 uppercase">{installation.brand || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Model</p>
                  <p className="text-xs font-black text-gray-700 uppercase">{installation.model || 'N/A'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Serial Number</p>
                  <p className="text-sm font-black text-blue-700 uppercase">{installation.serialNumber || installation.sn || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-8 border-t border-gray-50">
            <div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Installation Date</p>
              <div className="flex items-center gap-2">
                <History size={14} className="text-blue-600" />
                <p className="text-xs font-black text-gray-700 uppercase">{installation.installationDate || 'N/A'}</p>
              </div>
            </div>
            <div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Warranty Expiration</p>
              <div className="flex items-center gap-2">
                <History size={14} className="text-red-500" />
                <p className="text-xs font-black text-red-600 uppercase">{installation.warrantyExp || 'N/A'}</p>
              </div>
            </div>
            <div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Warranty Status</p>
              <div className={`inline-flex items-center px-3 py-1 rounded-lg border text-[9px] font-black uppercase tracking-widest ${statusColor}`}>
                {warrantyStatus}
              </div>
            </div>
            <div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Installed By</p>
              <div className="flex items-center gap-2">
                <UserCog size={14} className="text-gray-400" />
                <p className="text-xs font-black text-gray-700 uppercase">{installation.technician || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCustomerDetail = (customer: any) => {
    // Mock data for machines grouped by address
    const siteData = [
      {
        address: 'Jl. Raya Bogor KM 26, Ciracas, Jakarta Timur',
        machines: [
          { brand: 'FLORA', model: 'KM512i-30PL-4PH', sn: 'FL2024-001-JKT' },
          { brand: 'JWEI', model: 'LST0604RM', sn: 'JW2025-881-JKT' }
        ]
      },
      {
        address: 'Kawasan Industri Sentul, Bogor, Jawa Barat',
        machines: [
          { brand: 'FLORA', model: 'X-TRA 3300', sn: 'FL2023-992-BGR' }
        ]
      }
    ];

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
          <button onClick={() => setSelectedCustomer(null)} className="w-10 h-10 rounded-xl bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 transition-all">
            <X size={20} />
          </button>
          <div>
            <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
              Customer Detail <span className="text-blue-700">#{customer.id || 'CUST-001'}</span>
            </h3>
            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Detailed information for customer & machine assets</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-gray-100 shadow-sm space-y-8">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2">Company Profile</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Company Name</p>
                    <p className="text-lg font-black text-gray-800 uppercase leading-tight">{customer.name || 'PT. INDOFOOD SUKSES MAKMUR'}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Customer Type</p>
                    <span className="inline-block border border-purple-400 text-purple-600 bg-purple-50 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">VIP CUSTOMER</span>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">HQ Address</p>
                    <p className="text-xs font-bold text-gray-500">{customer.address || 'Sudirman Plaza, Jakarta Pusat'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6 pt-4 border-t border-gray-50">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2 flex-1">Machine Assets by Location</h4>
                </div>
                
                <div className="space-y-6">
                  {siteData.map((site, idx) => (
                    <div key={idx} className="bg-gray-50/50 rounded-3xl border border-gray-100 overflow-hidden">
                      <div className="bg-gray-100/50 px-6 py-3 border-b border-gray-100 flex items-center gap-2">
                        <MapPin size={14} className="text-blue-600" />
                        <p className="text-[10px] font-black text-gray-700 uppercase">{site.address}</p>
                      </div>
                      <div className="p-4">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                              <th className="px-4 py-2">Brand & Model</th>
                              <th className="px-4 py-2">Serial Number</th>
                              <th className="px-4 py-2 text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {site.machines.map((machine, mIdx) => (
                              <tr 
                                key={mIdx} 
                                className="hover:bg-blue-50 cursor-pointer transition-colors"
                                onClick={() => {
                                  setSelectedInstallation({
                                    customerName: customer.name,
                                    address: site.address,
                                    brand: machine.brand,
                                    model: machine.model,
                                    serialNumber: machine.sn,
                                    installationDate: '20 Mar 2024', // Mock
                                    warrantyExp: '20 Mar 2025', // Mock
                                    technician: 'Ahmad' // Mock
                                  });
                                  onSectionChange('installation-list');
                                }}
                              >
                                <td className="px-4 py-3">
                                  <p className="text-[11px] font-black text-gray-700 uppercase">{machine.brand}</p>
                                  <p className="text-[9px] font-bold text-gray-400 uppercase">{machine.model}</p>
                                </td>
                                <td className="px-4 py-3">
                                  <p className="text-[10px] font-black text-blue-700 uppercase">{machine.sn}</p>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest">Active</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
              <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2">Quick Actions</h4>
              <button className="w-full bg-blue-700 text-white p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-md hover:bg-blue-800 transition-all flex items-center justify-center gap-2">
                Edit Customer Data
              </button>
              <button className="w-full bg-white border border-gray-200 text-gray-600 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                Add New Site/Branch
              </button>
              <button className="w-full bg-white border border-gray-200 text-gray-600 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                Register New Machine
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCustomerList = () => (

    <div className="space-y-6">
      <NewCustomerModal 
        isOpen={showNewCustomerModal} 
        onClose={() => setShowNewCustomerModal(false)} 
      />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
        <div className="flex-shrink-0 whitespace-nowrap">
          <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
            <Hospital className="text-blue-700" size={18} /> Customer Database
          </h3>
          <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Manage Headquarters & Legal Entities</p>
        </div>
        
        <div className="flex-1 max-w-md mx-auto w-full relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text"
            placeholder="Search Customer Database..."
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-[11px] font-bold uppercase tracking-widest focus:border-blue-700 outline-none transition-all shadow-sm"
          />
        </div>

        <button 
          onClick={() => setShowNewCustomerModal(true)}
          className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-md transition-all flex items-center gap-2 active:scale-95 flex-shrink-0"
        >
          <Plus size={16} /> New Customer Data
        </button>
      </div>

      <div className="space-y-3">
        <h4 className="text-[10px] font-black text-orange-600 uppercase tracking-[0.2em] flex items-center gap-2">
          <Loader2 className="animate-spin" size={12} /> In-Progress & Pending Approval
        </h4>
        <div className="bg-white rounded-[2rem] border border-orange-100 shadow-sm overflow-hidden overflow-x-auto w-full">
          <table className="w-full text-left min-w-[700px]">
            <thead className="bg-orange-50 border-b border-orange-100">
              <tr className="text-[10px] font-black text-orange-400 uppercase tracking-widest">
                <th className="px-6 py-4">Customer Name (HQ)</th>
                <th className="px-6 py-4">Input By</th>
                <th className="px-6 py-4">Last Update</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-50 hover:bg-orange-50/50 transition-colors">
                <td className="px-6 py-4 text-xs font-black text-gray-700">PT. MAJU MUNDUR SEJAHTERA</td>
                <td className="px-6 py-4 text-xs font-bold text-gray-500">Budi (Admin)</td>
                <td className="px-6 py-4 text-[10px] font-bold text-gray-400">13 Mar, 10:30</td>
                <td className="px-6 py-4">
                  <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">Draft</span>
                </td>
                <td className="px-6 py-4 text-center">
                  <button className="text-[10px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-wider underline">Edit Data</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3 mt-8">
        <h4 className="text-[10px] font-black text-green-500 uppercase tracking-[0.2em] flex items-center gap-2">
          <Database size={12} /> Verified Master Database
        </h4>
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden overflow-x-auto w-full">
          <table className="w-full text-left min-w-[700px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <th className="px-6 py-4">Company Name</th>
                <th className="px-6 py-4">HQ Address</th>
                <th className="px-6 py-4 text-center">Type</th>
                <th className="px-6 py-4 text-center">Sites</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {[
                { id: 1, name: 'PT. INDOFOOD SUKSES MAKMUR', address: 'Sudirman Plaza, Jakarta Pusat', type: 'VIP', sites: 12 }
              ].filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase())).map(customer => (
                <tr 
                  key={customer.id}
                  className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <td className="px-6 py-4 text-sm font-black text-gray-800">{customer.name}</td>
                  <td className="px-6 py-4 text-xs font-bold text-gray-500">{customer.address}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="border border-purple-400 text-purple-600 bg-purple-50 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">{customer.type}</span>
                  </td>
                  <td className="px-6 py-4 text-center text-sm font-black text-blue-600">{customer.sites}</td>
                  <td className="px-6 py-4 text-center">
                    <button className="w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 text-gray-500 hover:text-blue-600 transition-colors flex items-center justify-center mx-auto">
                      <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
       {activeSection === 'customer-list' && (selectedCustomer ? renderCustomerDetail(selectedCustomer) : renderCustomerList())}
       {activeSection === 'installation-list' && (
         selectedInstallation ? renderInstallationDetail(selectedInstallation) : (
         <div className="space-y-6">
           <NewInstallationModal 
             isOpen={showNewInstallationModal} 
             onClose={() => setShowNewInstallationModal(false)} 
           />
           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
             <div className="flex-shrink-0 whitespace-nowrap">
               <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
                 <Database className="text-blue-700" size={18} /> Installation Database
               </h3>
               <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Manage Machine Installations & Warranty Status</p>
             </div>

             <div className="flex-1 max-w-md mx-auto w-full relative">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
               <input 
                 type="text"
                 placeholder="Search Installation Database..."
                 value={installationSearch}
                 onChange={(e) => setInstallationSearch(e.target.value)}
                 className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-[11px] font-bold uppercase tracking-widest focus:border-blue-700 outline-none transition-all shadow-sm"
               />
             </div>

             <button 
               onClick={() => setShowNewInstallationModal(true)}
               className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-md transition-all flex items-center gap-2 active:scale-95 flex-shrink-0"
             >
               <Plus size={16} /> New Installation Data
             </button>
           </div>

           <div className="space-y-3">
             <h4 className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em] flex items-center gap-2">
               <Loader2 className="animate-spin" size={12} /> In-Progress & Pending Approval
             </h4>
             <div className="bg-white rounded-[2rem] border border-orange-100 shadow-sm overflow-hidden overflow-x-auto w-full">
               <table className="w-full text-left min-w-[800px]">
                 <thead className="bg-orange-50 border-b border-orange-100">
                   <tr className="text-[10px] font-black text-orange-400 uppercase tracking-widest">
                     <th className="px-6 py-4">Customer Info</th>
                     <th className="px-6 py-4">Printer Detail</th>
                     <th className="px-6 py-4">Inst. Date</th>
                     <th className="px-6 py-4">Status</th>
                     <th className="px-6 py-4 text-center">Action</th>
                   </tr>
                 </thead>
                 <tbody>
                   {[
                     {
                       customerName: 'PT. Maju Bersama Print',
                       address: 'Gunung Putri, Bogor',
                       brand: 'FLORA',
                       model: 'KM512i-30PL-4PH',
                       serialNumber: 'FL-2026-001',
                       installationDate: '20 Mar 2026',
                       warrantyExp: '20 Mar 2027',
                       technician: 'Budi',
                       status: 'Draft'
                     }
                   ].filter(inst => 
                     inst.customerName.toLowerCase().includes(installationSearch.toLowerCase()) ||
                     inst.brand.toLowerCase().includes(installationSearch.toLowerCase()) ||
                     inst.model.toLowerCase().includes(installationSearch.toLowerCase()) ||
                     inst.serialNumber.toLowerCase().includes(installationSearch.toLowerCase())
                   ).map((inst, idx) => (
                     <tr 
                       key={idx}
                       className="border-b border-gray-50 hover:bg-orange-50/50 transition-colors cursor-pointer"
                       onClick={() => setSelectedInstallation(inst)}
                     >
                       <td className="px-6 py-4">
                         <div className="text-xs font-black text-gray-700 uppercase">{inst.customerName}</div>
                         <div className="text-[10px] font-bold text-gray-400">{inst.address}</div>
                       </td>
                       <td className="px-6 py-4">
                         <div className="text-xs font-black text-blue-600">{inst.brand}</div>
                         <div className="text-[10px] font-bold text-gray-500">{inst.model}</div>
                       </td>
                       <td className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">{inst.installationDate}</td>
                       <td className="px-6 py-4">
                         <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">{inst.status}</span>
                       </td>
                       <td className="px-6 py-4 text-center">
                         <button className="text-[10px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-wider underline">Edit Data</button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           </div>

           <div className="space-y-3 mt-8">
             <h4 className="text-[10px] font-black text-green-500 uppercase tracking-[0.2em] flex items-center gap-2">
               <CheckCircle2 size={12} /> Verified Installation Database
             </h4>
             <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden overflow-x-auto w-full">
               <table className="w-full text-left min-w-[800px]">
                 <thead className="bg-gray-50 border-b border-gray-100">
                   <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                     <th className="px-6 py-4">Customer Info</th>
                     <th className="px-6 py-4">Printer Detail</th>
                     <th className="px-6 py-4">Inst. Date</th>
                     <th className="px-6 py-4">Warranty Exp.</th>
                     <th className="px-6 py-4 text-center">Status</th>
                     <th className="px-6 py-4 text-center">Action</th>
                   </tr>
                 </thead>
                 <tbody>
                   {[
                     {
                       customerName: 'CV. Warna Warni Ceria',
                       address: 'Jakarta Barat',
                       brand: 'JWEI',
                       model: 'LST0604RM',
                       serialNumber: 'JW2025881',
                       installationDate: '15 Jan 2025',
                       warrantyExp: '15 Jan 2026',
                       technician: 'Ahmad',
                       status: 'Verified'
                     }
                   ].filter(inst => 
                     inst.customerName.toLowerCase().includes(installationSearch.toLowerCase()) ||
                     inst.brand.toLowerCase().includes(installationSearch.toLowerCase()) ||
                     inst.model.toLowerCase().includes(installationSearch.toLowerCase()) ||
                     inst.serialNumber.toLowerCase().includes(installationSearch.toLowerCase())
                   ).map((inst, idx) => (
                     <tr 
                       key={idx}
                       className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
                       onClick={() => setSelectedInstallation(inst)}
                     >
                       <td className="px-6 py-4">
                         <div className="text-sm font-black text-gray-800 uppercase">{inst.customerName}</div>
                         <div className="text-xs font-bold text-gray-400">{inst.address}</div>
                       </td>
                       <td className="px-6 py-4">
                         <div className="text-xs font-black text-blue-600">{inst.brand}</div>
                         <div className="text-[10px] font-bold text-gray-500">{inst.model} <br /><span className="text-gray-400">SN: {inst.serialNumber}</span></div>
                       </td>
                       <td className="px-6 py-4 text-xs font-bold text-gray-500">{inst.installationDate}</td>
                       <td className="px-6 py-4 text-xs font-black text-red-500">{inst.warrantyExp}</td>
                       <td className="px-6 py-4 text-center">
                         <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">{inst.status}</span>
                       </td>
                       <td className="px-6 py-4 text-center">
                         <button className="w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 text-gray-500 hover:text-blue-600 transition-colors flex items-center justify-center mx-auto">
                           <ChevronRight size={14} />
                         </button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           </div>
         </div>
         )
       )}
      {activeSection === 'operational-settings' && <OperationalSettingsSection />}
      {activeSection === 'system-setting' && <SystemSettingSection />}
      {activeSection === 'printer-brands' && (
        <SettingsListSection 
          title="Brands & Models" 
          icon={<Printer className="text-blue-700" size={18} />} 
          type="Brand" 
          customModal={(isOpen, onClose, onSuccess) => (
            <NewBrandModal isOpen={isOpen} onClose={onClose} onSuccess={onSuccess} />
          )}
        />
      )}
      {activeSection === 'parts-catalog' && (
        selectedPart ? renderPartDetail(selectedPart) : (
          <div className="space-y-6">
            <NewPartModal 
              isOpen={showNewPartModal} 
              onClose={() => setShowNewPartModal(false)} 
              onSuccess={() => {}} // In real app, fetch parts
            />
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
              <div className="flex-shrink-0">
                <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
                  <Boxes className="text-blue-700" size={18} /> Master Parts Catalog
                </h3>
                <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Official Spareparts Database & Specifications</p>
              </div>

              <div className="flex-1 max-w-md mx-auto w-full relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input 
                  type="text"
                  placeholder="Search Parts Catalog..."
                  value={partSearch}
                  onChange={(e) => setPartSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-[11px] font-bold uppercase tracking-widest focus:border-blue-700 outline-none transition-all shadow-sm"
                />
              </div>

              <button 
                onClick={() => setShowNewPartModal(true)}
                className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-md transition-all flex items-center gap-2 active:scale-95 flex-shrink-0"
              >
                <Plus size={16} /> Add New Part
              </button>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden overflow-x-auto w-full">
              <table className="w-full text-left min-w-[900px]">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    <th className="px-6 py-4">Part Image</th>
                    <th className="px-6 py-4">Brand & Category</th>
                    <th className="px-6 py-4">Official Name & SKU</th>
                    <th className="px-6 py-4">Factory PN</th>
                    <th className="px-6 py-4 text-center">Stock Status</th>
                    <th className="px-6 py-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { id: 1, name: 'Main Board Control System V2.1', brand: 'FLORA', category: 'Main Board', sku: 'SKU-MB-001', factoryPartNumber: 'FL-MB-8821-X' }
                  ].filter(p => 
                    p.name.toLowerCase().includes(partSearch.toLowerCase()) ||
                    p.brand.toLowerCase().includes(partSearch.toLowerCase()) ||
                    p.sku.toLowerCase().includes(partSearch.toLowerCase()) ||
                    p.factoryPartNumber.toLowerCase().includes(partSearch.toLowerCase())
                  ).map(part => (
                    <tr 
                      key={part.id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => setSelectedPart(part)}
                    >
                      <td className="px-6 py-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                          <img src="https://picsum.photos/seed/motherboard/100/100" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-[10px] font-black text-blue-600 uppercase">{part.brand}</div>
                        <div className="text-[9px] font-bold text-gray-400 uppercase">{part.category}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-black text-gray-700 uppercase">{part.name}</div>
                        <div className="text-[10px] font-bold text-gray-400">{part.sku}</div>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-gray-500">{part.factoryPartNumber}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">In Stock (5)</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button className="w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 text-gray-500 hover:text-blue-600 transition-colors flex items-center justify-center mx-auto">
                          <ChevronRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
      {activeSection === 'employees' && (
        <SettingsListSection 
          title="Employees" 
          icon={<UserCog className="text-blue-700" size={18} />} 
          type="Employee" 
          customModal={(isOpen, onClose, onSuccess) => (
            <NewEmployeeModal isOpen={isOpen} onClose={onClose} onSuccess={onSuccess} />
          )}
        />
      )}
      {activeSection === 'activity-logs' && (
        <div className="space-y-6">
          <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
            <History className="text-gray-400" size={18} /> ACTIVITY LOGS
          </h3>
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
             <LogItem date="13 Mar 2026 - 10:45 WIB" user="Ahmad Teknisi" action="mengupdate status request #REQ-921 menjadi" status="In Progress" statusColor="yellow" />
             <LogItem date="13 Mar 2026 - 09:12 WIB" user="Sistem" action="mendaftarkan Instalasi Baru untuk" target="RSUD Medika Bakti" detail="(PICO-2026-001)" />
          </div>
        </div>
      )}
    </div>
  );
};
