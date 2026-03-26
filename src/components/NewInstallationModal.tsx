import React, { useState } from 'react';
import { X, Save, Calendar, Printer, User, MapPin } from 'lucide-react';

interface NewInstallationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewInstallationModal: React.FC<NewInstallationModalProps> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    address: '',
    brand: '',
    model: '',
    serialNumber: '',
    installationDate: '',
    warrantyExp: '',
    technician: '',
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/installations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        console.log('Installation saved successfully');
        onClose();
      } else {
        console.error('Failed to save installation');
      }
    } catch (error) {
      console.error('Error saving installation:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh] border border-gray-100">
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center shrink-0 bg-white">
          <h2 className="text-sm font-black text-gray-800 uppercase tracking-widest">New Installation Data</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form id="newInstallationForm" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Customer Info */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-gray-100 pb-2">Customer Information</h4>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Customer Name *</label>
                <input 
                  required
                  type="text"
                  value={formData.customerName}
                  onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm"
                  placeholder="ENTER CUSTOMER NAME..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Installation Address *</label>
                <textarea 
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all min-h-[100px] shadow-sm"
                  placeholder="ENTER FULL ADDRESS..."
                />
              </div>
            </div>

            {/* Machine Info */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-gray-100 pb-2">Machine Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Brand *</label>
                  <select 
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData({...formData, brand: e.target.value})}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all appearance-none shadow-sm cursor-pointer"
                  >
                    <option value="">SELECT BRAND</option>
                    <option value="FLORA">FLORA</option>
                    <option value="JWEI">JWEI</option>
                    <option value="ROLAND">ROLAND</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Model *</label>
                  <input 
                    required
                    type="text"
                    value={formData.model}
                    onChange={(e) => setFormData({...formData, model: e.target.value})}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm"
                    placeholder="MODEL..."
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Serial Number *</label>
                <input 
                  required
                  type="text"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({...formData, serialNumber: e.target.value})}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm"
                  placeholder="ENTER SN..."
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Installation Date *</label>
              <input 
                required
                type="date"
                value={formData.installationDate}
                onChange={(e) => setFormData({...formData, installationDate: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Warranty Exp. *</label>
              <input 
                required
                type="date"
                value={formData.warrantyExp}
                onChange={(e) => setFormData({...formData, warrantyExp: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Employee *</label>
              <input 
                required
                type="text"
                value={formData.technician}
                onChange={(e) => setFormData({...formData, technician: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm"
                placeholder="TECH NAME..."
              />
            </div>
          </div>
        </form>

        <div className="px-8 py-6 border-t border-gray-100 flex justify-center items-center gap-4 shrink-0 bg-white">
          <button 
            type="button"
            onClick={onClose}
            className="px-6 py-3 text-[11px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-600 transition-all"
          >
            Cancel
          </button>
          <button 
            type="submit"
            form="newInstallationForm"
            className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg transition-all active:scale-95"
          >
            Save Installation
          </button>
        </div>
      </div>
    </div>
  );
};
