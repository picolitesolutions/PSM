import React, { useState, useEffect } from 'react';
import { X, Search, User, Mail, Shield, Loader2 } from 'lucide-react';
import { UserRole } from '../types';

interface NewUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const NewUserModal: React.FC<NewUserModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [formData, setFormData] = useState({
    email: '',
    role: 'Teknisi' as UserRole,
    password: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetchEmployees();
    }
  }, [isOpen]);

  const fetchEmployees = async () => {
    try {
      const response = await fetch('/api/settings/employee');
      if (response.ok) {
        const data = await response.json();
        setEmployees(data);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) && emp.status === 'Active'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: selectedEmployee.id,
          name: selectedEmployee.name,
          email: formData.email,
          role: formData.role,
          password: formData.password,
          status: 'Active'
        }),
      });

      if (response.ok) {
        onSuccess();
        onClose();
        // Reset form
        setSelectedEmployee(null);
        setFormData({ email: '', role: 'Teknisi', password: '' });
      }
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh] border border-gray-100">
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center shrink-0 bg-white">
          <h2 className="text-sm font-black text-gray-800 uppercase tracking-widest">Create New System User</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form id="newUserForm" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          {/* Step 1: Select Employee */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-black">1</div>
              <h4 className="text-[10px] font-black text-gray-800 uppercase tracking-widest">Select Employee Record</h4>
            </div>

            {selectedEmployee ? (
              <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-2xl flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-white border border-blue-200 flex items-center justify-center text-blue-600 font-black text-lg">
                    {selectedEmployee.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-800 uppercase">{selectedEmployee.name}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">ID: EMP-{String(selectedEmployee.id).padStart(3, '0')} • {selectedEmployee.jobTitle || selectedEmployee.role}</p>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => setSelectedEmployee(null)}
                  className="text-[10px] font-black text-red-500 hover:text-red-700 uppercase tracking-widest underline"
                >
                  Change Employee
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input 
                    type="text"
                    placeholder="Search employee name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold focus:border-blue-600 outline-none transition-all shadow-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {loading ? (
                    <div className="col-span-2 py-8 flex flex-col items-center justify-center text-gray-400 gap-2">
                      <Loader2 className="animate-spin" size={24} />
                      <p className="text-[10px] font-black uppercase tracking-widest">Loading Employees...</p>
                    </div>
                  ) : filteredEmployees.length === 0 ? (
                    <div className="col-span-2 py-8 text-center text-[10px] font-black text-gray-400 uppercase tracking-widest italic">
                      No active employees found
                    </div>
                  ) : (
                    filteredEmployees.map(emp => (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => setSelectedEmployee(emp)}
                        className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-2xl hover:border-blue-300 hover:bg-blue-50/50 transition-all text-left group shadow-sm"
                      >
                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 font-black text-xs group-hover:bg-white group-hover:text-blue-600 transition-colors">
                          {emp.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-[11px] font-black text-gray-700 uppercase">{emp.name}</p>
                          <p className="text-[9px] font-bold text-gray-400 uppercase">{emp.jobTitle || emp.role}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Login Credentials */}
          <div className={`space-y-6 transition-opacity duration-300 ${!selectedEmployee ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-black">2</div>
              <h4 className="text-[10px] font-black text-gray-800 uppercase tracking-widest">Login Credentials & Role</h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Login Email *</label>
                <input 
                  required 
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" 
                  placeholder="e.g. employee@flora.com" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">System Role *</label>
                <select 
                  required 
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value as UserRole})}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all appearance-none shadow-sm cursor-pointer"
                >
                  <option value="Administrator">Administrator (Full Access)</option>
                  <option value="Manager">Manager (View & Approval)</option>
                  <option value="Supervisor/Leader">Supervisor/Leader (Operational)</option>
                  <option value="Admin">Admin (Web Only)</option>
                  <option value="Teknisi">Teknisi (Mobile App Only)</option>
                </select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Initial Password *</label>
                <input 
                  required 
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" 
                  placeholder="••••••••" 
                />
                <p className="text-[9px] font-bold text-gray-400 uppercase italic">User will be prompted to change password on first login.</p>
              </div>
            </div>
          </div>
        </form>

        <div className="px-8 py-6 border-t border-gray-100 flex justify-center items-center gap-4 shrink-0 bg-white">
          <button 
            type="button" 
            onClick={onClose} 
            className="px-6 py-3 text-[11px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            form="newUserForm"
            disabled={!selectedEmployee}
            className={`px-12 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg transition-all active:scale-95 ${
              !selectedEmployee 
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            Create User Account
          </button>
        </div>
      </div>
    </div>
  );
};
