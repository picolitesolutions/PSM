import React, { useState } from 'react';
import { X, Save, Image as ImageIcon, Cpu, Tag, Hash, Boxes } from 'lucide-react';

interface NewPartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const NewPartModal: React.FC<NewPartModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    brand: '',
    category: '',
    code: '',
    factoryPartNumber: '',
    name: '',
    officialName: '',
    stock: 0,
    minStock: 0,
    image: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In real app, save to database
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh] border border-gray-100">
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center shrink-0 bg-white">
          <div>
            <h2 className="text-sm font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
              <Boxes size={18} className="text-blue-600" /> Add New Sparepart
            </h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mt-0.5">Register New Item to Master Catalog</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all border border-gray-100">
            <X size={20} />
          </button>
        </div>

        <form id="newPartForm" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block">Brand *</label>
              <select 
                required
                value={formData.brand}
                onChange={(e) => setFormData({...formData, brand: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 transition-all shadow-sm cursor-pointer"
              >
                <option value="">Select Brand</option>
                <option value="FLORA">FLORA</option>
                <option value="JWEI">JWEI</option>
                <option value="Generic">Generic</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block">Category *</label>
              <select 
                required
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 transition-all shadow-sm cursor-pointer"
              >
                <option value="">Select Category</option>
                <option value="Main Board">Main Board</option>
                <option value="Power Supply">Power Supply</option>
                <option value="Sensor">Sensor</option>
                <option value="Mechanical">Mechanical</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block flex items-center gap-2">
                <Hash size={12} /> SKU / Part Number *
              </label>
              <input 
                required
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({...formData, code: e.target.value})}
                placeholder="Internal SKU"
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 transition-all shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block flex items-center gap-2">
                <Hash size={12} /> Factory Part Number *
              </label>
              <input 
                required
                type="text"
                value={formData.factoryPartNumber}
                onChange={(e) => setFormData({...formData, factoryPartNumber: e.target.value})}
                placeholder="Original Manufacturer PN"
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 transition-all shadow-sm"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block flex items-center gap-2">
                <Tag size={12} /> Part Name *
              </label>
              <input 
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Motherboard V2"
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 transition-all shadow-sm"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block flex items-center gap-2">
                <Cpu size={12} /> Official Name (Technical Detail)
              </label>
              <input 
                type="text"
                value={formData.officialName}
                onChange={(e) => setFormData({...formData, officialName: e.target.value})}
                placeholder="e.g. Main Board Control System V2.1 Rev.B"
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 transition-all shadow-sm"
              />
              <p className="text-[8px] font-bold text-gray-400 uppercase italic">This name will appear in Service - Parts Management</p>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block">Initial Stock</label>
              <input 
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value)})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 transition-all shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block">Min. Stock Alert</label>
              <input 
                type="number"
                value={formData.minStock}
                onChange={(e) => setFormData({...formData, minStock: parseInt(e.target.value)})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block flex items-center gap-2">
              <ImageIcon size={12} /> Part Photo URL
            </label>
            <input 
              type="text"
              value={formData.image}
              onChange={(e) => setFormData({...formData, image: e.target.value})}
              placeholder="https://..."
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 transition-all shadow-sm"
            />
          </div>
        </form>

        <div className="px-8 py-6 border-t border-gray-100 flex justify-center items-center gap-4 shrink-0 bg-white">
          <button 
            type="button"
            onClick={onClose}
            className="text-[11px] font-black text-gray-400 hover:text-gray-600 uppercase tracking-widest transition-colors"
          >
            Cancel
          </button>
          <button 
            type="submit"
            form="newPartForm"
            className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg transition-all active:scale-95"
          >
            Save Part
          </button>
        </div>
      </div>
    </div>
  );
};
