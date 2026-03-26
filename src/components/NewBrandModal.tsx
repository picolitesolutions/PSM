import React, { useState } from 'react';
import { X } from 'lucide-react';

interface NewBrandModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const NewBrandModal: React.FC<NewBrandModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    brand: '',
    series: '',
    inkType: '',
    printheadType: '',
    qtyPrinthead: ''
  });
  const [printheadTypes, setPrintheadTypes] = useState<any[]>([]);

  React.useEffect(() => {
    if (isOpen) {
      fetch('/api/settings/printhead-type')
        .then(res => res.json())
        .then(data => setPrintheadTypes(data))
        .catch(err => console.error('Error fetching printhead types:', err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/settings/brand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: `${formData.series} (${formData.inkType}) - ${formData.printheadType} x${formData.qtyPrinthead}`,
          brand: formData.brand,
          series: formData.series,
          inkType: formData.inkType,
          printheadType: formData.printheadType,
          qtyPrinthead: formData.qtyPrinthead,
          status: 'Active' 
        }),
      });
      if (response.ok) {
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error('Error saving brand:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh] border border-gray-100">
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center shrink-0 bg-white">
          <h2 className="text-sm font-black text-gray-800 uppercase tracking-widest">Add New Brand</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        <form id="newBrandForm" onSubmit={handleSubmit} className="p-8 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Brand Name *</label>
            <input 
              required 
              autoFocus
              value={formData.brand}
              onChange={(e) => setFormData({...formData, brand: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" 
              placeholder="e.g. FLORA, ROLAND..." 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Series / Model *</label>
              <input 
                required 
                value={formData.series}
                onChange={(e) => setFormData({...formData, series: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" 
                placeholder="e.g. KM512i..." 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Ink Type *</label>
              <input 
                required 
                value={formData.inkType}
                onChange={(e) => setFormData({...formData, inkType: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" 
                placeholder="e.g. UV, Solvent..." 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Printhead Type *</label>
              <select 
                required 
                value={formData.printheadType}
                onChange={(e) => setFormData({...formData, printheadType: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all appearance-none shadow-sm cursor-pointer"
              >
                <option value="">Select Type...</option>
                {printheadTypes.map(type => (
                  <option key={type.id} value={type.name}>{type.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Qty Printhead *</label>
              <input 
                required 
                type="number"
                value={formData.qtyPrinthead}
                onChange={(e) => setFormData({...formData, qtyPrinthead: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" 
                placeholder="0" 
              />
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
            form="newBrandForm"
            className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg transition-all active:scale-95"
          >
            Save Model
          </button>
        </div>
      </div>
    </div>
  );
};
