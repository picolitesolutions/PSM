import React, { useState, useEffect, useRef } from 'react';
import { X, Building, Printer, Info, Save, Send, Plus, Upload, Image as ImageIcon, Video, File as FileIcon, Search } from 'lucide-react';

import { ServiceRequest } from '../types';
import { History } from 'lucide-react';

interface NewServiceRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: ServiceRequest) => void;
  requests: ServiceRequest[];
}

// Mock Database
const MOCK_CUSTOMERS = [
  { id: 'C001', name: 'PT. INDOFOOD SUKSES MAKMUR', addresses: ['Sudirman Plaza, Jakarta Pusat', 'Jl. Raya Bogor KM 26'] },
  { id: 'C002', name: 'CV. WARNA WARNI CERIA', addresses: ['Jl. Panjang No. 88, Jakarta Barat'] },
  { id: 'C003', name: 'PT. MAJU BERSAMA PRINT', addresses: ['Kawasan Industri Gunung Putri, Bogor'] },
];

const MOCK_BRANDS = {
  'Flora': ['KM512i-30PL-4ph', 'KM512i-30PL-8ph', 'KM1024i-30PL-4ph', 'KM1024i-13PL-4ph'],
  'JWEI': ['LST0604RM', 'LST0806RM', 'CB03II-2516'],
  'Roland': ['UG-642', 'VG3-640', 'SG3-540'],
};

const MOCK_INSTALLATIONS = [
  { customerId: 'C001', brand: 'Flora', model: 'KM512i-30PL-4ph', sn: 'FL2024001', warrantyExp: '2025-12-31' },
  { customerId: 'C001', brand: 'Flora', model: 'KM1024i-30PL-4ph', sn: 'FL2024002', warrantyExp: '2024-06-01' },
  { customerId: 'C002', brand: 'JWEI', model: 'LST0604RM', sn: 'JW2025881', warrantyExp: '2026-01-15' },
  { customerId: 'C003', brand: 'Flora', model: 'KM512i-30PL-4ph', sn: 'FL2026999', warrantyExp: '2027-03-20' },
];

export const NewServiceRequestModal: React.FC<NewServiceRequestModalProps> = ({ isOpen, onClose, onSubmit, requests }) => {
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [address, setAddress] = useState('');
  const [requester, setRequester] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [sn, setSn] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [serviceMethod, setServiceMethod] = useState('');
  const [warrantyStatus, setWarrantyStatus] = useState<{ isWarranty: boolean; expDate: string } | null>(null);
  const [problems, setProblems] = useState(['']);
  const [files, setFiles] = useState<File[]>([]);
  
  const [requestNumber, setRequestNumber] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      const now = new Date();
      const year = now.getFullYear().toString().slice(-2);
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      setRequestNumber(`REQ-${year}${month}-${randomNum}`);
    }
  }, [isOpen]);

  useEffect(() => {
    if (sn) {
      const inst = MOCK_INSTALLATIONS.find(i => i.sn === sn);
      if (inst) {
        const expDate = new Date(inst.warrantyExp);
        const today = new Date();
        setWarrantyStatus({
          isWarranty: expDate >= today,
          expDate: inst.warrantyExp
        });
      }
    } else {
      setWarrantyStatus(null);
    }
  }, [sn]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowCustomerDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCustomers = MOCK_CUSTOMERS.filter(c => 
    c.name.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const handleSelectCustomer = (customer: any) => {
    setSelectedCustomer(customer);
    setCustomerSearch(customer.name);
    setShowCustomerDropdown(false);
    
    // Auto-fill address if only one
    if (customer.addresses.length === 1) {
      setAddress(customer.addresses[0]);
    } else {
      setAddress('');
    }

    // Reset printer details when customer changes
    setBrand('');
    setModel('');
    setSn('');
  };

  const availableModels = brand ? (MOCK_BRANDS[brand as keyof typeof MOCK_BRANDS] || []) : [];
  
  const availableSNs = MOCK_INSTALLATIONS.filter(inst => 
    inst.customerId === selectedCustomer?.id && 
    inst.brand === brand && 
    inst.model === model
  ).map(inst => inst.sn);

  const addProblem = () => setProblems([...problems, '']);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles([...files, ...Array.from(e.target.files)]);
    }
  };

  const handleSubmit = (isDraft: boolean) => {
    if (!isDraft && (!selectedCustomer || !address || !requester || !brand || !model || !sn || !serviceType || !serviceMethod || !problems[0])) {
      alert('Please fill all required fields before submitting.');
      return;
    }

    const newRequest: ServiceRequest = {
      id: requestNumber,
      customer: selectedCustomer?.name || customerSearch,
      address,
      requester,
      brand,
      printer: model,
      sn,
      type: serviceType,
      mode: serviceMethod,
      priority: 'Normal', // Default priority
      problem: problems.filter(p => p.trim()).join('\n'),
      status: isDraft ? 'Draft' : 'Pending',
      isDraft,
      technician: null,
      timestamp: new Date().toLocaleString()
    };

    onSubmit(newRequest);
    onClose();
    
    // Reset form
    setSelectedCustomer(null);
    setCustomerSearch('');
    setAddress('');
    setRequester('');
    setBrand('');
    setModel('');
    setSn('');
    setServiceType('');
    setServiceMethod('');
    setProblems(['']);
    setFiles([]);
  };

  const renderProblemHistory = () => {
    if (!sn) return null;
    const history = requests.filter(r => r.sn === sn && (r.status === 'Completed' || r.status === 'Solved'));
    return (
      <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100 space-y-4">
        <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest flex items-center gap-2">
          <History size={14} /> Problem History for this SN
        </h4>
        <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2 no-scrollbar">
          {history.length > 0 ? history.map((h, i) => (
            <div key={i} className="bg-white p-3 rounded-xl border border-blue-50 shadow-sm">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[8px] font-black text-gray-400 uppercase">{h.timestamp}</span>
                <span className="text-[8px] font-black text-blue-600 uppercase">#{h.id}</span>
              </div>
              <p className="text-[10px] font-bold text-gray-600 italic leading-relaxed">"{h.problem}"</p>
            </div>
          )) : (
            <p className="text-[10px] font-bold text-gray-400 italic text-center py-2">No previous history found.</p>
          )}
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh] border border-gray-100">
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center shrink-0 bg-white">
          <h2 className="text-sm font-black text-gray-800 uppercase tracking-widest">New Service Request</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <form id="newServiceRequestForm" className="space-y-10">
            {/* Section 1: Customer Detail */}
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-gray-100 pb-2 flex items-center gap-2">
                <Building size={14} /> Section 1: Customer Detail
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Request Number (Auto)</label>
                  <input 
                    readOnly 
                    value={requestNumber}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none text-xs font-black text-blue-600 transition-all shadow-sm" 
                  />
                </div>
                <div className="md:col-span-2 relative space-y-2" ref={dropdownRef}>
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Customer Name *</label>
                  <div className="relative">
                    <input 
                      required 
                      value={customerSearch}
                      onChange={(e) => {
                        setCustomerSearch(e.target.value);
                        setShowCustomerDropdown(true);
                      }}
                      onFocus={() => setShowCustomerDropdown(true)}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all pl-10 shadow-sm" 
                      placeholder="Search or enter customer name..." 
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  </div>
                  {showCustomerDropdown && filteredCustomers.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-100 rounded-2xl shadow-xl max-h-48 overflow-y-auto custom-scrollbar">
                      {filteredCustomers.map(c => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectCustomer(c)}
                          className="w-full text-left px-4 py-3 text-xs font-bold text-gray-700 hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Address *</label>
                  {selectedCustomer && selectedCustomer.addresses.length > 1 ? (
                    <select 
                      required 
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      <option value="">-- Select Address --</option>
                      {selectedCustomer.addresses.map((addr: string) => (
                        <option key={addr} value={addr}>{addr}</option>
                      ))}
                    </select>
                  ) : (
                    <input 
                      required 
                      readOnly={selectedCustomer?.addresses.length === 1}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" 
                      placeholder="Address will be filled automatically..." 
                    />
                  )}
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Requester *</label>
                  <input 
                    required 
                    value={requester}
                    onChange={(e) => setRequester(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" 
                    placeholder="Enter requester name..." 
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Printer Detail */}
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-gray-100 pb-2 flex items-center gap-2">
                <Printer size={14} /> Section 2: Printer Detail
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Brand *</label>
                  <select 
                    required 
                    value={brand}
                    onChange={(e) => {
                      setBrand(e.target.value);
                      setModel('');
                      setSn('');
                    }}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm cursor-pointer"
                  >
                    <option value="">-- Select Brand --</option>
                    {Object.keys(MOCK_BRANDS).map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Printer Model *</label>
                  <select 
                    required 
                    value={model}
                    onChange={(e) => {
                      setModel(e.target.value);
                      setSn('');
                    }}
                    disabled={!brand}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all disabled:opacity-50 shadow-sm cursor-pointer"
                  >
                    <option value="">-- Select Model --</option>
                    {availableModels.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Serial Number *</label>
                  <select 
                    required 
                    value={sn}
                    onChange={(e) => setSn(e.target.value)}
                    disabled={!model || !selectedCustomer}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all disabled:opacity-50 shadow-sm cursor-pointer"
                  >
                    <option value="">-- Select SN --</option>
                    {availableSNs.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  {warrantyStatus && (
                    <div className={`mt-2 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest inline-flex items-center gap-2 ${warrantyStatus.isWarranty ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {warrantyStatus.isWarranty ? 'Warranty Active' : 'Warranty Expired'} ({warrantyStatus.expDate})
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Service Type *</label>
                  <select 
                    required 
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm cursor-pointer"
                  >
                    <option value="">-- Select Service Type --</option>
                    <option value="Site Preparation">Site Preparation</option>
                    <option value="Installation & Commissioning">Installation & Commissioning</option>
                    <option value="Training (Hardware & Software)">Training (Hardware & Software)</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Repair">Repair</option>
                    <option value="ICC Calibration Service">ICC Calibration Service</option>
                    <option value="Overhaul">Overhaul</option>
                    <option value="Unit Relocation">Unit Relocation</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Service Method *</label>
                  <select 
                    required 
                    value={serviceMethod}
                    onChange={(e) => setServiceMethod(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm cursor-pointer"
                  >
                    <option value="">-- Select Service Method --</option>
                    <option value="Remote Service">Remote Service</option>
                    <option value="Onsite Service">Onsite Service</option>
                    <option value="Pick-Up & Return">Pick-Up & Return</option>
                    <option value="Carry-in Service">Carry-in Service</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Problem Detail */}
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-gray-100 pb-2 flex items-center gap-2">
                <Info size={14} /> Section 3: Problem Detail
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <div className="space-y-4">
                    {problems.map((p, i) => (
                      <textarea 
                        key={i}
                        required 
                        value={p}
                        onChange={(e) => {
                          const newProblems = [...problems];
                          newProblems[i] = e.target.value;
                          setProblems(newProblems);
                        }}
                        rows={3} 
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" 
                        placeholder={i === 0 ? "Describe the problem..." : "Additional details..."}
                      />
                    ))}
                    <button type="button" onClick={addProblem} className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center gap-1">
                      <Plus size={12} /> Add More Details
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Upload Photos</label>
                      <label className="flex flex-col items-center justify-center w-full h-24 bg-white border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-all shadow-sm">
                        <ImageIcon className="text-gray-400 mb-1" size={20} />
                        <span className="text-[9px] font-black text-gray-400 uppercase">Add Pictures</span>
                        <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />
                      </label>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Upload Videos</label>
                      <label className="flex flex-col items-center justify-center w-full h-24 bg-white border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-all shadow-sm">
                        <Video className="text-gray-400 mb-1" size={20} />
                        <span className="text-[9px] font-black text-gray-400 uppercase">Add Videos</span>
                        <input type="file" accept="video/*" multiple className="hidden" onChange={handleFileChange} />
                      </label>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 block uppercase tracking-widest">Upload Files</label>
                      <label className="flex flex-col items-center justify-center w-full h-24 bg-white border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-all shadow-sm">
                        <FileIcon className="text-gray-400 mb-1" size={20} />
                        <span className="text-[9px] font-black text-gray-400 uppercase">Add Files</span>
                        <input type="file" multiple className="hidden" onChange={handleFileChange} />
                      </label>
                    </div>
                  </div>

                  {files.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {files.map((f, i) => (
                        <div key={i} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
                          {f.name}
                          <button type="button" onClick={() => setFiles(files.filter((_, idx) => idx !== i))}>
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {renderProblemHistory()}
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="px-8 py-6 border-t border-gray-100 flex justify-center items-center gap-4 shrink-0 bg-white">
          <button 
            type="button" 
            onClick={onClose} 
            className="px-6 py-3 text-[11px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button 
            type="button"
            onClick={() => handleSubmit(true)}
            className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 px-8 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-sm transition-all flex items-center gap-2 active:scale-95"
          >
            <Save size={14} /> Simpan Draft
          </button>
          <button 
            type="button"
            onClick={() => handleSubmit(false)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg transition-all flex items-center gap-2 active:scale-95"
          >
            <Send size={14} /> Submit Request
          </button>
        </div>
      </div>
    </div>
  );
};
