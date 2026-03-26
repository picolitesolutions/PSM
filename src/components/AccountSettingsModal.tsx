import React, { useState, useRef } from 'react';
import { X, Mail, Phone, Camera, Shield, Bell, Globe, PenTool, Moon, Sun, LogOut, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AccountSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: {
    name: string;
    email: string;
    phone: string;
    role: string;
    avatar: string;
  };
  onUpdateUser: (newData: any) => void;
  onLogout: () => void;
}

export const AccountSettingsModal: React.FC<AccountSettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  userData, 
  onUpdateUser,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications' | 'preferences'>('profile');
  const [formData, setFormData] = useState(userData);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-blue-900/40 backdrop-blur-md"
        />
        
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[90vh] md:h-auto md:max-h-[800px]"
        >
          {/* Sidebar */}
          <div className="w-full md:w-72 bg-gray-50 p-8 border-r border-gray-100 flex flex-col">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 bg-blue-900 rounded-2xl flex items-center justify-center text-white font-black text-xs shadow-lg shadow-blue-900/20">P</div>
              <h2 className="text-sm font-black text-gray-800 tracking-tighter uppercase">Settings</h2>
            </div>

            <nav className="flex-1 space-y-2">
              <TabButton 
                active={activeTab === 'profile'} 
                onClick={() => setActiveTab('profile')} 
                icon={<Mail size={18} />} 
                label="Profile & Account" 
              />
              <TabButton 
                active={activeTab === 'security'} 
                onClick={() => setActiveTab('security')} 
                icon={<Shield size={18} />} 
                label="Security" 
              />
              <TabButton 
                active={activeTab === 'notifications'} 
                onClick={() => setActiveTab('notifications')} 
                icon={<Bell size={18} />} 
                label="Notifications" 
              />
              <TabButton 
                active={activeTab === 'preferences'} 
                onClick={() => setActiveTab('preferences')} 
                icon={<Globe size={18} />} 
                label="Preferences" 
              />
            </nav>

            <button 
              onClick={onLogout}
              className="mt-10 flex items-center gap-3 px-4 py-3 rounded-2xl text-red-500 hover:bg-red-50 transition-all text-xs font-black uppercase tracking-widest"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col min-w-0 bg-white">
            <div className="p-8 flex justify-between items-center border-b border-gray-50">
              <div>
                <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">
                  {activeTab === 'profile' && 'Profile Settings'}
                  {activeTab === 'security' && 'Security & Password'}
                  {activeTab === 'notifications' && 'Notification Preferences'}
                  {activeTab === 'preferences' && 'App Preferences'}
                </h3>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Manage your personal information and app behavior</p>
              </div>
              <button onClick={onClose} className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:text-gray-800 transition-all">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              {activeTab === 'profile' && (
                <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl">
                  {/* Photo Section */}
                  <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="relative group">
                      <div className="w-32 h-32 rounded-[2.5rem] bg-blue-900 flex items-center justify-center text-white font-bold text-4xl shadow-2xl border-4 border-white ring-1 ring-gray-100 overflow-hidden">
                        <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <button 
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute bottom-0 right-0 p-3 bg-blue-700 text-white rounded-2xl shadow-xl hover:bg-blue-800 transition-all active:scale-95"
                      >
                        <Camera size={18} />
                      </button>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handlePhotoChange} 
                        className="hidden" 
                        accept="image/*"
                      />
                    </div>
                    <div className="text-center md:text-left">
                      <h4 className="text-lg font-black text-gray-800 uppercase leading-none">{formData.name}</h4>
                      <p className="text-xs font-bold text-blue-600 uppercase mt-2 tracking-wider">{formData.role}</p>
                      <p className="text-[10px] font-bold text-gray-400 mt-3 max-w-xs leading-relaxed uppercase">
                        Recommended size: 256x256px. Max file size: 2MB.
                      </p>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-xs font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                          type="email" 
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-xs font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                          type="tel" 
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-xs font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-50 flex justify-end gap-3">
                    <button 
                      type="button"
                      onClick={onClose}
                      className="px-8 py-4 bg-gray-50 text-gray-400 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-gray-100 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-8 py-4 bg-blue-700 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-800 transition-all active:scale-95"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'security' && (
                <div className="space-y-8 max-w-2xl">
                  <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100 flex items-start gap-4">
                    <Shield className="text-blue-700 shrink-0" size={24} />
                    <div>
                      <h4 className="text-sm font-black text-blue-900 uppercase">Security Reference</h4>
                      <p className="text-xs font-bold text-blue-700/70 mt-1 leading-relaxed">
                        In a production app, this section would handle password changes, two-factor authentication (2FA), and active session management.
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <SecurityItem label="Change Password" description="Update your login credentials regularly" />
                    <SecurityItem label="Two-Factor Authentication" description="Add an extra layer of security to your account" />
                    <SecurityItem label="Active Sessions" description="Manage devices currently logged into your account" />
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-8 max-w-2xl">
                  <div className="bg-orange-50 p-6 rounded-[2rem] border border-orange-100 flex items-start gap-4">
                    <Bell className="text-orange-700 shrink-0" size={24} />
                    <div>
                      <h4 className="text-sm font-black text-orange-900 uppercase">Notification Reference</h4>
                      <p className="text-xs font-bold text-orange-700/70 mt-1 leading-relaxed">
                        Common settings for service apps include alerts for new tickets, status updates, and part availability notifications.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <ToggleItem label="Email Notifications" description="Receive ticket updates via email" active={true} />
                    <ToggleItem label="Push Notifications" description="Real-time alerts on your browser/mobile" active={true} />
                    <ToggleItem label="WhatsApp Alerts" description="Get urgent updates via WhatsApp" active={false} />
                  </div>
                </div>
              )}

              {activeTab === 'preferences' && (
                <div className="space-y-8 max-w-2xl">
                  <div className="bg-green-50 p-6 rounded-[2rem] border border-green-100 flex items-start gap-4">
                    <Globe className="text-green-700 shrink-0" size={24} />
                    <div>
                      <h4 className="text-sm font-black text-green-900 uppercase">Preferences Reference</h4>
                      <p className="text-xs font-bold text-green-700/70 mt-1 leading-relaxed">
                        Customize your experience with theme selection, language, and specialized tools like digital signatures.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <PreferenceCard icon={<Sun size={20} />} label="Light Mode" active={true} />
                    <PreferenceCard icon={<Moon size={20} />} label="Dark Mode" active={false} />
                    <PreferenceCard icon={<PenTool size={20} />} label="Digital Signature" active={false} />
                    <PreferenceCard icon={<Globe size={20} />} label="Language: EN" active={true} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const TabButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all text-xs font-black uppercase tracking-widest ${
      active ? 'bg-blue-700 text-white shadow-lg shadow-blue-500/20' : 'text-gray-400 hover:bg-white hover:text-gray-800'
    }`}
  >
    {icon} {label}
  </button>
);

const SecurityItem = ({ label, description }: { label: string, description: string }) => (
  <div className="flex items-center justify-between p-5 bg-gray-50 rounded-[1.5rem] border border-gray-100 group hover:border-blue-200 transition-all cursor-pointer">
    <div>
      <h5 className="text-xs font-black text-gray-800 uppercase">{label}</h5>
      <p className="text-[10px] font-bold text-gray-400 uppercase mt-1">{description}</p>
    </div>
    <div className="w-8 h-8 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 group-hover:text-blue-700 group-hover:border-blue-100 transition-all">
      <Settings size={14} />
    </div>
  </div>
);

const ToggleItem = ({ label, description, active }: { label: string, description: string, active: boolean }) => (
  <div className="flex items-center justify-between p-5 bg-gray-50 rounded-[1.5rem] border border-gray-100">
    <div>
      <h5 className="text-xs font-black text-gray-800 uppercase">{label}</h5>
      <p className="text-[10px] font-bold text-gray-400 uppercase mt-1">{description}</p>
    </div>
    <div className={`w-12 h-6 rounded-full p-1 transition-all cursor-pointer ${active ? 'bg-blue-700' : 'bg-gray-300'}`}>
      <div className={`w-4 h-4 bg-white rounded-full transition-all ${active ? 'translate-x-6' : 'translate-x-0'}`} />
    </div>
  </div>
);

const PreferenceCard = ({ icon, label, active }: { icon: React.ReactNode, label: string, active: boolean }) => (
  <div className={`p-6 rounded-[2rem] border transition-all cursor-pointer flex flex-col items-center gap-3 text-center ${
    active ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-gray-50 border-gray-100 text-gray-400 hover:border-gray-200'
  }`}>
    <div className={`p-3 rounded-2xl ${active ? 'bg-white shadow-sm' : 'bg-white'}`}>
      {icon}
    </div>
    <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
  </div>
);
