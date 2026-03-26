import React, { useState } from 'react';
import { X, Plus, Trash2, Clock, Wrench, AlertTriangle, Package } from 'lucide-react';
import { SparePart } from '../types';

interface ServiceReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticketData: any;
  onComplete: (requestId: string, actionTaken: string, partsUsed: { id: string; qty: number }[]) => void;
  availableParts: SparePart[];
}

export const ServiceReportModal: React.FC<ServiceReportModalProps> = ({ isOpen, onClose, ticketData, onComplete, availableParts }) => {
  const [parts, setParts] = useState<{ id: string; name: string; qty: number; stock: number }[]>([]);
  const [newPartId, setNewPartId] = useState('');
  const [newPartQty, setNewPartQty] = useState(1);
  const [arrivalTime, setArrivalTime] = useState(new Date().toISOString().slice(0, 16));
  const [finishTime, setFinishTime] = useState(new Date().toISOString().slice(0, 16));
  const [actionTaken, setActionTaken] = useState('');

  if (!isOpen) return null;

  const addPart = () => {
    const partInfo = availableParts.find(p => p.id === newPartId);
    if (partInfo) {
      setParts([...parts, { id: partInfo.id, name: partInfo.name, qty: newPartQty, stock: partInfo.stock }]);
      setNewPartId('');
      setNewPartQty(1);
    }
  };

  const removePart = (index: number) => {
    setParts(parts.filter((_, i) => i !== index));
  };

  // SLA Calculation: Request Time to Arrival
  const calculateSLA = () => {
    if (!ticketData?.timestamp) return 'N/A';
    const start = new Date(ticketData.timestamp);
    const arrival = new Date(arrivalTime);
    const diffMs = arrival.getTime() - start.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHrs}h ${diffMins}m`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[10001] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center shrink-0">
          <div>
            <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest">Service Report & SLA</h3>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wide">REQ #{ticketData?.id}</p>
              {ticketData?.woNumber && (
                <>
                  <span className="text-gray-300">|</span>
                  <p className="text-[10px] font-bold text-orange-600 uppercase tracking-wide">WO #{ticketData?.woNumber}</p>
                </>
              )}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-8 overflow-y-auto flex-1 no-scrollbar space-y-8">
          {/* SLA Section */}
          <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100">
            <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Clock size={14} /> SLA Tracking (Response Analysis)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Request Time</p>
                <p className="text-xs font-black text-gray-700">{ticketData?.timestamp || '2026-03-17 08:00'}</p>
              </div>
              <div>
                <label className="text-[9px] font-black text-gray-400 block mb-1 uppercase tracking-widest">Employee Arrival Time *</label>
                <input 
                  type="datetime-local"
                  value={arrivalTime}
                  onChange={(e) => setArrivalTime(e.target.value)}
                  className="w-full px-4 py-2 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-700 text-xs font-bold transition-all"
                />
              </div>
              <div className="md:col-span-2 pt-2 border-t border-blue-100 flex justify-between items-center">
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Response Time (SLA):</p>
                <p className="text-lg font-black text-blue-700">{calculateSLA()}</p>
              </div>
            </div>
          </div>

          {/* Action Taken */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black text-gray-700 uppercase tracking-widest border-b border-gray-100 pb-2">Action Taken</h4>
            <textarea 
              value={actionTaken}
              onChange={(e) => setActionTaken(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-700 text-xs font-bold transition-all"
              placeholder="Describe what was done to fix the problem..."
            />
          </div>

          {/* Spare Parts Section */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black text-gray-700 uppercase tracking-widest border-b border-gray-100 pb-2 flex items-center gap-2">
              <Package size={14} /> Spare Parts Replaced (Stock Linked)
            </h4>
            <div className="flex gap-2">
              <select 
                value={newPartId}
                onChange={(e) => setNewPartId(e.target.value)}
                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-700 text-xs font-bold transition-all"
              >
                <option value="">-- Select Spare Part --</option>
                {availableParts.map(p => (
                  <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                    {p.name} ({p.code}) - Stock: {p.stock}
                  </option>
                ))}
              </select>
              <input 
                type="number"
                value={newPartQty}
                onChange={(e) => setNewPartQty(parseInt(e.target.value) || 1)}
                className="w-20 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-700 text-xs font-bold transition-all"
                min="1"
              />
              <button 
                onClick={addPart}
                disabled={!newPartId}
                className="bg-blue-700 text-white px-4 rounded-2xl hover:bg-blue-800 transition-all disabled:opacity-50"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="space-y-2">
              {parts.map((part, i) => {
                const isLowStock = part.stock - part.qty <= 0;
                return (
                  <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-black">{part.qty}</span>
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-gray-700 uppercase">{part.name}</span>
                        {isLowStock && (
                          <span className="text-[8px] font-black text-red-600 uppercase flex items-center gap-1">
                            <AlertTriangle size={8} /> Reorder Needed
                          </span>
                        )}
                      </div>
                    </div>
                    <button onClick={() => removePart(i)} className="text-red-400 hover:text-red-600 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
              {parts.length === 0 && (
                <p className="text-[10px] font-bold text-gray-400 italic text-center py-4">No parts recorded for this service.</p>
              )}
            </div>
          </div>
        </div>

        <div className="px-8 py-6 border-t border-gray-100 flex justify-end gap-3 shrink-0">
          <button onClick={onClose} className="px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest border border-gray-200 text-gray-500 hover:bg-gray-50 transition-all">
            Cancel
          </button>
          <button 
            onClick={() => onComplete(ticketData.id, actionTaken, parts.map(p => ({ id: p.id, qty: p.qty })))}
            className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg transition-all flex items-center gap-2"
          >
            Complete & Save Report
          </button>
        </div>
      </div>
    </div>
  );
};
