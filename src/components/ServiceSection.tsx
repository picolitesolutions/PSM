import React, { useState, useEffect } from 'react';
import { FileText, UserPlus, Search, Plus, FilePen, FileCheck, ArrowLeft, UserCheck, UserCog, CheckCircle, Clock, MapPin, Printer as PrinterIcon, AlertCircle, Calendar, Users, ClipboardList, Play, Pause, Square, History, Package, Cpu, Settings, Wrench, Filter, Image as ImageIcon, Hospital, Boxes, Download, PackageSearch } from 'lucide-react';
import { ServiceRequest, SparePart, PartsLog } from '../types';
import { NewServiceRequestModal } from './NewServiceRequestModal';
import { ServiceReportModal } from './ServiceReportModal';
import { StatCard } from './DashboardHome';

interface ServiceSectionProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  requests: ServiceRequest[];
  setRequests: React.Dispatch<React.SetStateAction<ServiceRequest[]>>;
  spareParts: SparePart[];
  setSpareParts: React.Dispatch<React.SetStateAction<SparePart[]>>;
  initialSelectedRequestId?: string | null;
}

export const ServiceSection: React.FC<ServiceSectionProps> = ({ 
  activeSection, 
  onSectionChange,
  requests,
  setRequests,
  spareParts,
  setSpareParts,
  initialSelectedRequestId
}) => {
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);

  useEffect(() => {
    if (initialSelectedRequestId) {
      const req = requests.find(r => r.id === initialSelectedRequestId);
      if (req) {
        setSelectedRequest(req);
      }
    }
  }, [initialSelectedRequestId, requests]);
  const [view, setView] = useState<'list' | 'detail' | 'draft'>('list');
  const [scheduledDate, setScheduledDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [partsSearchTerm, setPartsSearchTerm] = useState('');
  const [partsFilterBrand, setPartsFilterBrand] = useState('All');
  const [partsLogs, setPartsLogs] = useState<PartsLog[]>([
    { id: 'L001', technician: 'Ahmad', customer: 'RSUD Jakarta Pusat', partName: 'Printhead DX5', qty: 1, status: 'Borrowed', timestamp: '2024-03-18 10:00' },
    { id: 'L002', technician: 'Budi Santoso', customer: 'Klinik Bali Sehat', partName: 'Ink Pump', qty: 2, status: 'Borrowed', timestamp: '2024-03-18 11:30' },
    { id: 'L003', technician: 'Siti Aminah', customer: 'RS Medika', partName: 'Mainboard V2', qty: 1, status: 'Returned', timestamp: '2024-03-17 15:00' },
    { id: 'L004', technician: 'Ahmad', customer: 'RSUD Jakarta Pusat', partName: 'Printhead DX5', qty: 1, status: 'Used', timestamp: '2024-03-19 09:00' },
    { id: 'L005', technician: 'Dedi Kurniawan', customer: 'Global Print', partName: 'UV Lamp', qty: 1, status: 'Borrowed', timestamp: '2024-03-19 14:00' },
    { id: 'L006', technician: 'Linda Sari', customer: 'Creative Studio', partName: 'Encoder Strip', qty: 1, status: 'Borrowed', timestamp: '2024-03-19 15:30' },
  ]);

  const partsStats = {
    borrowed: partsLogs.filter(l => l.status === 'Borrowed').reduce((acc, curr) => acc + curr.qty, 0),
    returned: partsLogs.filter(l => l.status === 'Returned').reduce((acc, curr) => acc + curr.qty, 0),
    used: partsLogs.filter(l => l.status === 'Used').reduce((acc, curr) => acc + curr.qty, 0),
    pending: partsLogs.filter(l => l.status === 'Borrowed').reduce((acc, curr) => acc + curr.qty, 0) - partsLogs.filter(l => l.status === 'Returned' || l.status === 'Used').reduce((acc, curr) => acc + curr.qty, 0)
  };

  const handleAssignEmployee = (employeeName: string, requestId?: string) => {
    const targetId = requestId || selectedRequest?.id;
    if (!targetId) return;

    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const woNumber = `WO-${year}${month}-${randomNum}`;

    setRequests(prev => prev.map(req => 
      req.id === targetId 
        ? { ...req, status: 'Assigned', technician: employeeName, woNumber, scheduledDate, assignedAt: now.toLocaleString() } 
        : req
    ));
    
    if (!requestId) {
      onSectionChange('request-data');
      setSelectedRequest(null);
    }
  };

  const handleCreateRequest = (newRequest: ServiceRequest) => {
    setRequests(prev => [newRequest, ...prev]);
    setShowNewRequestModal(false);
  };

  const handleCompleteReport = (requestId: string, actionTaken: string, partsUsed: { id: string; qty: number }[]) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { ...req, status: 'Completed', completedAt: new Date().toLocaleString(), problem: `${req.problem}\n\nREPORT: ${actionTaken}` } 
        : req
    ));

    // Decrement stock
    setSpareParts(prev => prev.map(part => {
      const used = partsUsed.find(p => p.id === part.id);
      if (used) {
        return { ...part, stock: Math.max(0, part.stock - used.qty) };
      }
      return part;
    }));

    setShowReportModal(false);
    setSelectedRequest(null);
  };

  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      req.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.sn.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesStatus = statusFilter === 'ALL' || req.status.toUpperCase() === statusFilter;
    
    // Handle special status sections from sidebar
    if (activeSection === 'status-in-progress') matchesStatus = req.status === 'In Progress';
    if (activeSection === 'status-solved') matchesStatus = req.status === 'Completed' || req.status === 'Solved';
    if (activeSection === 'status-unsolved') matchesStatus = req.status === 'Unsolved';
    if (activeSection === 'status-cancelled') matchesStatus = req.status === 'Cancelled';
    if (activeSection === 'status-waiting-parts') matchesStatus = req.status === 'Waiting Parts';

    const matchesView = view === 'draft' ? req.isDraft : !req.isDraft;

    return matchesSearch && matchesStatus && matchesView;
  });

  const renderStatusOverview = () => (
    <div className="pb-4 pt-2 -mx-4 px-4">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3 md:gap-4">
        <StatCard 
          label="Request" 
          value={requests.filter(r => !r.isDraft && r.status === 'Pending').length.toString()} 
          color="sky" 
          onClick={() => onSectionChange('request-data')}
        />
        <StatCard 
          label="Assigned" 
          value={requests.filter(r => !r.isDraft && r.status === 'Assigned').length.toString()} 
          color="indigo" 
          onClick={() => onSectionChange('status-unsolved')}
        />
        <StatCard 
          label="In Progress" 
          value={requests.filter(r => !r.isDraft && (r.status === 'In Progress' || r.status === 'WIP')).length.toString()} 
          color="yellow" 
          onClick={() => onSectionChange('status-in-progress')}
        />
        <StatCard 
          label="Waiting Parts" 
          value={requests.filter(r => !r.isDraft && r.status === 'Waiting Parts').length.toString()} 
          color="orange" 
          onClick={() => onSectionChange('status-waiting-parts')}
        />
        <StatCard 
          label="Solved" 
          value={requests.filter(r => !r.isDraft && (r.status === 'Completed' || r.status === 'Solved')).length.toString()} 
          color="green" 
          onClick={() => onSectionChange('status-solved')}
        />
        <StatCard 
          label="Unsolved" 
          value={requests.filter(r => !r.isDraft && r.status === 'Unsolved').length.toString()} 
          color="red" 
          onClick={() => onSectionChange('status-unsolved')}
        />
        <StatCard 
          label="Cancelled" 
          value={requests.filter(r => !r.isDraft && r.status === 'Cancelled').length.toString()} 
          color="gray" 
          onClick={() => onSectionChange('status-cancelled')}
        />
      </div>
    </div>
  );

  const handleStartWork = (requestId: string) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { ...req, status: 'In Progress', startTime: new Date().toLocaleString() } 
        : req
    ));
  };

  const handleStopWork = (requestId: string, workLog: string, nextStatus: any) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { ...req, status: nextStatus, endTime: new Date().toLocaleString(), workLog } 
        : req
    ));
  };

  const renderTechnicianWorkForm = (req: ServiceRequest) => (
    <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
      <div className="flex justify-between items-center border-b border-gray-50 pb-4">
        <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest">Technician Work Form</h4>
      </div>

      <div className="space-y-6">
        {/* Large Mobile Action Buttons */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {!req.startTime ? (
            <button 
              onClick={() => handleStartWork(req.id)}
              className="w-full bg-[#22C55E] text-white py-5 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg shadow-green-200 active:scale-[0.98] transition-all"
            >
              <Play size={18} fill="currentColor" /> START JOB
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => handleUpdateStatus(req.id, 'Hold')}
                className={`py-5 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-[0.98] border ${
                  req.status === 'Hold' ? 'bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-200' : 'bg-white text-gray-500 border-gray-100'
                }`}
              >
                <Pause size={18} fill={req.status === 'Hold' ? 'currentColor' : 'none'} /> HOLD
              </button>
              <button 
                onClick={() => {
                  setSelectedRequest(req);
                  setShowReportModal(true);
                }}
                className="bg-[#EF4444] text-white py-5 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg shadow-red-200 active:scale-[0.98] transition-all"
              >
                <Square size={18} fill="currentColor" /> END/STOP JOB
              </button>
            </div>
          )}
        </div>

        {/* Desktop Buttons */}
        <div className="hidden md:flex gap-2">
          {!req.startTime ? (
            <button 
              onClick={() => handleStartWork(req.id)}
              className="bg-[#22C55E] text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-md hover:bg-green-600 transition-all"
            >
              <Play size={14} fill="currentColor" /> Start Job
            </button>
          ) : !req.endTime ? (
            <button 
              onClick={() => {
                setSelectedRequest(req);
                setShowReportModal(true);
              }}
              className="bg-[#EF4444] text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-md hover:bg-red-600 transition-all"
            >
              <Square size={14} fill="currentColor" /> Stop Job
            </button>
          ) : (
            <span className="text-[10px] font-black text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1 rounded-lg">Job Recorded</span>
          )}
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Start Time</p>
              <p className="text-xs font-bold text-gray-700">{req.startTime || '--:--'}</p>
            </div>
            <div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">End Time</p>
              <p className="text-xs font-bold text-gray-700">{req.endTime || '--:--'}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Work Description / Action Taken</p>
            <textarea 
              className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-xs font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
              placeholder="Describe what you have done..."
              value={req.workLog || ''}
              onChange={(e) => {
                const val = e.target.value;
                setRequests(prev => prev.map(r => r.id === req.id ? { ...r, workLog: val } : r));
              }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest w-full mb-1">Update Status</p>
            {['In Progress', 'Hold', 'Waiting Parts', 'Solved', 'Unsolved', 'Cancelled'].map(status => (
              <button
                key={status}
                onClick={() => {
                  setRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: status as any } : r));
                }}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border ${
                  req.status === status ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white text-gray-400 border-gray-100 hover:border-blue-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderProblemHistory = (sn: string) => {
    const history = requests.filter(r => r.sn === sn && r.status === 'Completed' || r.status === 'Solved');
    return (
      <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
        <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2 flex items-center gap-2">
          <History size={14} /> Problem History (SN: {sn})
        </h4>
        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
          {history.length > 0 ? history.map((h, i) => (
            <div key={i} className="border-l-2 border-blue-100 pl-4 py-1 space-y-1">
              <div className="flex justify-between items-center">
                <p className="text-[9px] font-black text-gray-700 uppercase">{h.timestamp}</p>
                <span className="text-[8px] font-black text-blue-600 uppercase">{h.id}</span>
              </div>
              <p className="text-[10px] font-bold text-gray-500 italic leading-relaxed">"{h.problem}"</p>
            </div>
          )) : (
            <p className="text-[10px] font-bold text-gray-400 italic text-center py-4">No previous history found for this device.</p>
          )}
        </div>
      </div>
    );
  };

  const handleUpdateStatus = (id: string, newStatus: any) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
  };

  const renderRequestDetail = (req: ServiceRequest) => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 relative pb-24">
      <div className="flex items-center gap-4 border-b border-gray-100 pb-4 sticky top-[64px] md:top-[128px] z-20 bg-[#F8F9FA]/90 backdrop-blur-md pt-2 -mx-2 px-2">
        <button onClick={() => setView('list')} className="w-10 h-10 rounded-xl bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 transition-all">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
            Request Detail <span className="text-blue-700">#{req.id}</span>
          </h3>
          <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Detailed information for service ticket</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-gray-100 shadow-sm space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2">Customer Information</h4>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Company Name</p>
                    <p className="text-sm font-black text-gray-700 uppercase">{req.customer}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Address</p>
                    <p className="text-xs font-bold text-gray-500">{req.address}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Requester</p>
                    <p className="text-xs font-bold text-gray-700 uppercase">{req.requester}</p>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-50">
                  <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2">Status & Timeline</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Current Status</span>
                      <span className={`text-[10px] font-black uppercase ${getStatusColor(req.status)}`}>{req.status}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Priority</span>
                      <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">{req.priority}</span>
                    </div>
                    <div className="pt-2 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                          <Plus size={12} className="text-blue-700" />
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-gray-700 uppercase">Request Created</p>
                          <p className="text-[8px] font-bold text-gray-400 uppercase">{req.timestamp}</p>
                        </div>
                      </div>
                      {req.assignedAt && (
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                            <UserCheck size={12} className="text-indigo-700" />
                          </div>
                          <div>
                            <p className="text-[9px] font-black text-gray-700 uppercase">Technician Assigned</p>
                            <p className="text-[8px] font-bold text-gray-400 uppercase">{req.assignedAt}</p>
                            <p className="text-[8px] font-black text-indigo-700 uppercase mt-0.5">By: Admin • To: {req.technician}</p>
                          </div>
                        </div>
                      )}
                      {req.completedAt && (
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                            <CheckCircle size={12} className="text-green-700" />
                          </div>
                          <div>
                            <p className="text-[9px] font-black text-gray-700 uppercase">Service Completed</p>
                            <p className="text-[8px] font-bold text-gray-400 uppercase">{req.completedAt}</p>
                          </div>
                        </div>
                      )}
                      {req.status === 'Waiting Parts' && (
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                            <PackageSearch size={12} className="text-orange-700" />
                          </div>
                          <div>
                            <p className="text-[9px] font-black text-gray-700 uppercase">Waiting for Parts</p>
                            <p className="text-[8px] font-bold text-gray-400 uppercase">Since: {req.pendingSince}</p>
                            <p className="text-[8px] font-black text-orange-700 uppercase mt-0.5">{getDaysPending(req.pendingSince)} Hari Pending</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {req.status === 'Waiting Parts' && (
                  <div className="space-y-4 bg-orange-50/50 p-6 rounded-3xl border border-orange-100 shadow-sm">
                    <h4 className="text-[10px] font-black text-orange-700 uppercase tracking-widest border-b border-orange-100 pb-2 flex items-center gap-2">
                      <PackageSearch size={14} /> Parts Pending Details
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Required Parts</p>
                        <div className="flex flex-wrap gap-2">
                          {req.pendingParts?.map((part, idx) => (
                            <span key={idx} className="bg-white text-orange-700 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase border border-orange-200 shadow-sm flex items-center gap-1.5">
                              <Boxes size={12} /> {part}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="pt-2 flex items-center justify-between border-t border-orange-100/50">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Lama Menunggu</p>
                        <p className="text-xs font-black text-orange-700 uppercase">{getDaysPending(req.pendingSince)} Hari</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2">Device Information</h4>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Brand & Model</p>
                    <p className="text-sm font-black text-gray-700 uppercase">{req.brand} - {req.printer}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Serial Number</p>
                    <p className="text-xs font-black text-blue-700 uppercase">{req.sn}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Service Type / Method</p>
                    <p className="text-xs font-bold text-gray-600 uppercase">{req.type} • {req.mode}</p>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-50">
                  <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest border-b border-blue-50 pb-2">Problem Description</h4>
                  <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-600 leading-relaxed italic">"{req.problem}"</p>
                  </div>
                </div>

                {renderProblemHistory(req.sn)}

                {/* New Section: Customer Service Report */}
                {(req.status === 'Completed' || req.status === 'Solved') && (
                  <div className="space-y-4 pt-4 border-t border-gray-50">
                    <div className="flex justify-between items-center border-b border-blue-50 pb-2">
                      <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest">Customer Service Report</h4>
                      <button 
                        onClick={() => alert('Downloading Customer Service Report PDF...')}
                        className="flex items-center gap-1.5 text-[9px] font-black text-blue-700 hover:text-blue-800 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-lg transition-all"
                      >
                        <Download size={12} /> Download PDF
                      </button>
                    </div>
                    <div className="bg-blue-50/30 p-6 rounded-3xl border border-blue-100/50 space-y-3">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Report Details:</p>
                      <p className="text-xs font-bold text-gray-700 leading-relaxed">
                        Customer has verified the service performed. The machine is now operating at optimal levels. 
                        No further issues reported during the final check.
                      </p>
                      <div className="pt-2 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-[9px] font-black text-green-700 uppercase tracking-widest">Verified by Customer</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Dispatcher Integration moved to bottom */}
          {req.status === 'Pending' && (
            <div className="bg-blue-50/50 p-8 rounded-[2.5rem] border border-blue-100 space-y-6 shadow-xl shadow-blue-500/5 mt-6">
              <div className="flex justify-between items-center border-b border-blue-100 pb-4">
                <h4 className="text-[11px] font-black text-blue-700 uppercase tracking-widest flex items-center gap-2">
                  <UserPlus size={16} /> Dispatcher: Assign Technician
                </h4>
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-blue-700" />
                  <input 
                    type="date" 
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="text-[10px] font-black text-blue-700 uppercase outline-none bg-white px-3 py-1.5 rounded-lg border border-blue-200 focus:border-blue-500 shadow-sm" 
                  />
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Select Technician to Assign</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { name: 'Ahmad', specialty: 'X-Ray Specialist', load: 2 },
                    { name: 'Budi Santoso', specialty: 'Printer Expert', load: 4 },
                    { name: 'Siti Aminah', specialty: 'USG Specialist', load: 0 },
                    { name: 'Dedi Kurniawan', specialty: 'Mechanical Engineer', load: 3 },
                    { name: 'Linda Sari', specialty: 'Software Specialist', load: 1 }
                  ].map(tech => (
                    <button 
                      key={tech.name}
                      onClick={() => handleAssignEmployee(tech.name, req.id)}
                      className="flex items-center justify-between p-3 rounded-xl border border-blue-100 bg-white hover:bg-blue-600 hover:text-white transition-all group shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 font-black text-[10px] group-hover:bg-white/20 group-hover:text-white">
                          {tech.name.charAt(0)}
                        </div>
                        <div className="text-left">
                          <p className="text-[10px] font-black uppercase">{tech.name}</p>
                          <p className="text-[8px] font-bold opacity-60 uppercase">{tech.specialty}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[8px] font-black uppercase opacity-60">{tech.load} Jobs</span>
                        <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center text-blue-700 group-hover:bg-white/20 group-hover:text-white">
                          <Plus size={12} />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {(req.status === 'Assigned' || req.status === 'In Progress' || req.status === 'Hold' || req.status === 'Waiting Parts') && renderTechnicianWorkForm(req)}
          
          {req.status === 'Pending' && (
            <button 
              onClick={() => {
                setSelectedRequest(req);
                onSectionChange('assign-job');
              }}
              className="w-full bg-blue-700 hover:bg-blue-800 text-white p-4 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <UserPlus size={16} /> Assign Technician
            </button>
          )}
          {req.status === 'In Progress' && (
            <button 
              onClick={() => {
                setSelectedRequest(req);
                setShowReportModal(true);
              }}
              className="w-full bg-green-600 hover:bg-green-700 text-white p-4 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle size={16} /> Complete & Save Report
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const renderInsights = () => {
    // Mock data for top 10 lists
    const topTechnicians = [
      { name: 'Ahmad', count: 42 },
      { name: 'Budi Santoso', count: 38 },
      { name: 'Siti Aminah', count: 35 },
      { name: 'Dedi Kurniawan', count: 31 },
      { name: 'Linda Sari', count: 28 },
      { name: 'Joko Susilo', count: 25 },
      { name: 'Rina Wati', count: 22 },
      { name: 'Andi Wijaya', count: 19 },
      { name: 'Heri Prasetyo', count: 15 },
      { name: 'Maya Putri', count: 12 }
    ];

    const topCustomers = [
      { name: 'RSUD Medika Bakti', count: 56 },
      { name: 'PT. Indofood Sukses Makmur', count: 48 },
      { name: 'Klinik Utama Sehat', count: 42 },
      { name: 'RS Kasih Bunda', count: 35 },
      { name: 'CV. Warna Warni Ceria', count: 29 },
      { name: 'PT. Maju Bersama Print', count: 24 },
      { name: 'RS Permata Hijau', count: 19 },
      { name: 'Klinik Sejahtera', count: 15 },
      { name: 'PT. Global Printing', count: 12 },
      { name: 'Klinik Medika', count: 8 }
    ];

    const topParts = [
      { name: 'Motherboard X-Ray V2', count: 89 },
      { name: 'Sensor Cable 2M', count: 75 },
      { name: 'Power Supply 500W', count: 64 },
      { name: 'Printhead KM512i', count: 52 },
      { name: 'Ink Filter 5um', count: 48 },
      { name: 'UV Lamp 100W', count: 35 },
      { name: 'Stepper Motor X-Axis', count: 29 },
      { name: 'Timing Belt 5M', count: 22 },
      { name: 'Data Cable LVDS', count: 18 },
      { name: 'Cooling Fan 12V', count: 12 }
    ];

    const topBrands = [
      { name: 'FLORA', count: 124 },
      { name: 'JWEI', count: 98 },
      { name: 'EPSON', count: 76 },
      { name: 'MIMAKI', count: 54 },
      { name: 'ROLAND', count: 42 },
      { name: 'HP', count: 35 },
      { name: 'CANON', count: 28 },
      { name: 'RICOH', count: 19 },
      { name: 'KONICA', count: 15 },
      { name: 'BROTHER', count: 10 }
    ];

    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
          <div>
            <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
              <AlertCircle className="text-blue-700" size={18} /> SERVICE INSIGHTS & ALERTS
            </h3>
            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Top performance metrics & high-attention areas</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <InsightList title="Top 10 Technicians" items={topTechnicians} icon={<UserCheck size={14} />} color="blue" />
          <InsightList title="Top 10 Customers" items={topCustomers} icon={<Hospital size={14} />} color="purple" />
          <InsightList title="Top 10 Parts Used" items={topParts} icon={<Boxes size={14} />} color="orange" />
          <InsightList title="Top 10 Machine Brands" items={topBrands} icon={<PrinterIcon size={14} />} color="green" />
        </div>
      </div>
    );
  };

  const InsightList = ({ title, items, icon, color }: { title: string, items: any[], icon: React.ReactNode, color: string }) => {
    const textColors: Record<string, string> = {
      blue: 'text-blue-700',
      purple: 'text-purple-700',
      orange: 'text-orange-700',
      green: 'text-green-700'
    };
    const bgColors: Record<string, string> = {
      blue: 'bg-blue-50',
      purple: 'bg-purple-50',
      orange: 'bg-orange-50',
      green: 'bg-green-50'
    };

    return (
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col h-full">
        <div className={`px-5 py-4 border-b border-gray-50 flex items-center gap-2 ${bgColors[color]}`}>
          <div className={`p-1.5 rounded-lg bg-white shadow-sm ${textColors[color]}`}>
            {icon}
          </div>
          <h4 className={`text-[10px] font-black uppercase tracking-widest ${textColors[color]}`}>{title}</h4>
        </div>
        <div className="flex-1 p-2">
          <div className="space-y-1">
            {items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors group">
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-black text-gray-300 w-4">{idx + 1}</span>
                  <span className="text-[10px] font-bold text-gray-700 uppercase truncate max-w-[120px]">{item.name}</span>
                </div>
                <span className={`text-[10px] font-black ${textColors[color]}`}>{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const getDaysPending = (pendingSince?: string) => {
    if (!pendingSince) return 0;
    const start = new Date(pendingSince);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - start.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const renderRequestData = () => (
    <div className="space-y-6">
      <NewServiceRequestModal 
        isOpen={showNewRequestModal} 
        onClose={() => setShowNewRequestModal(false)}
        onSubmit={handleCreateRequest}
        requests={requests}
      />
      <ServiceReportModal 
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        ticketData={selectedRequest}
        onComplete={handleCompleteReport}
        availableParts={spareParts}
      />
      
      {view === 'detail' && selectedRequest ? (
        renderRequestDetail(selectedRequest)
      ) : (
        <>
          {/* Sticky Header & Search */}
          <div className="sticky top-[64px] md:top-[128px] z-20 bg-[#F8F9FA]/90 backdrop-blur-md pb-4 pt-2 -mx-2 px-2 space-y-4 border-b border-gray-100/50">
            {activeSection === 'request-data' && renderStatusOverview()}
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
                  {activeSection === 'status-in-progress' && <><Play className="text-yellow-600" size={18} /> IN PROGRESS</>}
                  {activeSection === 'status-solved' && <><CheckCircle className="text-green-600" size={18} /> SOLVED</>}
                  {activeSection === 'status-unsolved' && <><AlertCircle className="text-red-600" size={18} /> UNSOLVED</>}
                  {activeSection === 'status-cancelled' && <><Square className="text-gray-600" size={18} /> CANCELLED</>}
                  {activeSection === 'status-waiting-parts' && <><PackageSearch className="text-orange-600" size={18} /> WAITING FOR PARTS</>}
                  {activeSection === 'request-data' && <><FileText className="text-blue-700" size={18} /> Service Request Data</>}
                </h3>
                <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">
                  {activeSection === 'status-waiting-parts' ? 'Work orders pending due to out-of-stock parts' : 
                   activeSection === 'status-in-progress' ? 'Active work orders currently being serviced' :
                   activeSection === 'status-solved' ? 'Completed and solved service requests' :
                   activeSection === 'status-unsolved' ? 'Assigned work orders not yet resolved' :
                   activeSection === 'status-cancelled' ? 'Cancelled service requests and work orders' :
                   'Manage and track service requests'}
                </p>
              </div>
              {activeSection === 'request-data' && (
                <button 
                  onClick={() => setShowNewRequestModal(true)}
                  className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all active:scale-95 flex items-center gap-2"
                >
                  <Plus size={14} /> New Request
                </button>
              )}
            </div>

            <div className="flex flex-col md:flex-row gap-3">
              {activeSection === 'request-data' && (
                <div className="flex gap-2 p-1 bg-gray-100 rounded-2xl w-fit">
                  <button 
                    onClick={() => setView('draft')}
                    className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'draft' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    Drafts
                  </button>
                  <button 
                    onClick={() => setView('list')}
                    className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'list' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    Request List
                  </button>
                </div>
              )}

              <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex flex-1 gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input 
                    type="text" 
                    placeholder="SEARCH BY TICKET, CUSTOMER, OR SERIAL..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-[10px] font-bold focus:ring-2 focus:ring-blue-500 uppercase tracking-wider" 
                  />
                </div>
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-gray-50 border-none rounded-xl text-[10px] font-bold px-4 py-2 focus:ring-2 focus:ring-blue-500 uppercase tracking-wider"
                >
                  <option value="ALL">ALL STATUS</option>
                  <option value="PENDING">PENDING</option>
                  <option value="ASSIGNED">ASSIGNED</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="WAITING_PARTS">WAITING PARTS</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-2 px-2">
              <FileCheck className="text-blue-700" size={16} /> {view === 'draft' ? 'Draft Requests' : 'Request List'}
            </h4>
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
              {/* Desktop Table Layout */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-gray-50/50 border-b border-gray-100">
                    <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      {activeSection === 'status-waiting-parts' ? (
                        <>
                          <th className="px-6 py-5">No WO</th>
                          <th className="px-6 py-5">Nama Customer</th>
                          <th className="px-6 py-5">Parts Pending</th>
                          <th className="px-6 py-5">Lama Hari Pending</th>
                        </>
                      ) : (
                        <>
                          <th className="px-6 py-5">Ticket & Date</th>
                          <th className="px-6 py-5">Customer & Device</th>
                          <th className="px-6 py-5">Status</th>
                        </>
                      )}
                      <th className="px-6 py-5">Employee</th>
                      <th className="px-6 py-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredRequests.map(req => (
                      <tr key={req.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer group" onClick={() => {
                        setSelectedRequest(req);
                        setView('detail');
                      }}>
                        {activeSection === 'status-waiting-parts' ? (
                          <>
                            <td className="px-6 py-4">
                              <div className="text-xs font-black text-blue-700 group-hover:underline">{req.id}</div>
                              {req.woNumber && (
                                <div className="text-[10px] font-black text-orange-600 mt-0.5">{req.woNumber}</div>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-xs font-bold text-gray-700">{req.customer}</div>
                              <div className="text-[10px] text-gray-500">{req.printer} ({req.sn})</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-1">
                                {req.pendingParts?.map((part, idx) => (
                                  <span key={idx} className="bg-orange-50 text-orange-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase border border-orange-100">
                                    {part}
                                  </span>
                                ))}
                                {(!req.pendingParts || req.pendingParts.length === 0) && <span className="text-[10px] text-gray-400 italic">No parts listed</span>}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-1.5">
                                <Clock size={12} className="text-orange-400" />
                                <span className="text-xs font-black text-gray-700">{getDaysPending(req.pendingSince)} Hari</span>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="px-6 py-4">
                              <div className="text-xs font-black text-blue-700 group-hover:underline">{req.id}</div>
                              {req.woNumber && (
                                <div className="text-[10px] font-black text-orange-600 mt-0.5">{req.woNumber}</div>
                              )}
                              <div className="text-[9px] text-gray-400 font-bold mt-1">{req.timestamp}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-xs font-bold text-gray-700">{req.customer}</div>
                              <div className="text-[10px] text-gray-500">{req.printer} ({req.sn})</div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`text-[10px] font-black uppercase ${getStatusColor(req.status)}`}>{req.status}</span>
                            </td>
                          </>
                        )}
                        <td className="px-6 py-4">
                          <div className="text-xs font-bold text-gray-600">{req.technician || 'Unassigned'}</div>
                        </td>
                        <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-2">
                            {req.status === 'In Progress' && (
                              <button 
                                onClick={() => {
                                  setSelectedRequest(req);
                                  setShowReportModal(true);
                                }}
                                className="bg-green-100 text-green-700 p-2 rounded-xl hover:bg-green-200 transition-all flex items-center gap-1 text-[9px] font-black uppercase tracking-widest"
                              >
                                <CheckCircle size={14} /> Complete
                              </button>
                            )}
                            {req.status === 'Pending' && (
                              <button 
                                onClick={() => {
                                  setSelectedRequest(req);
                                  onSectionChange('assign-job');
                                }}
                                className="bg-blue-100 text-blue-700 p-2 rounded-xl hover:bg-blue-200 transition-all flex items-center gap-1 text-[9px] font-black uppercase tracking-widest"
                              >
                                <UserPlus size={14} /> Assign
                              </button>
                            )}
                            <button className="text-gray-400 hover:text-gray-600 p-2"><Plus size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stack Layout */}
              <div className="md:hidden divide-y divide-gray-100">
                {filteredRequests.map(req => (
                  <div key={req.id} className="p-5 space-y-4 active:bg-gray-50 transition-colors" onClick={() => {
                    setSelectedRequest(req);
                    setView('detail');
                  }}>
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-blue-700 uppercase tracking-tighter">{req.id}</span>
                          {req.woNumber && <span className="text-[9px] font-black text-orange-600 uppercase bg-orange-50 px-1.5 py-0.5 rounded">WO: {req.woNumber}</span>}
                        </div>
                        <h5 className="text-sm font-black text-gray-800 uppercase leading-tight">{req.customer}</h5>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">{req.printer} • {req.sn}</p>
                      </div>
                      <span className={`text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-widest ${getStatusColor(req.status)} bg-opacity-10`}>
                        {req.status}
                      </span>
                    </div>

                    {activeSection === 'status-waiting-parts' && (
                      <div className="bg-orange-50/50 rounded-2xl p-4 space-y-3 border border-orange-100">
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest">Parts Pending</span>
                          <div className="flex flex-wrap gap-1.5">
                            {req.pendingParts?.map((part, idx) => (
                              <span key={idx} className="bg-white text-orange-700 px-2 py-1 rounded-lg text-[10px] font-black uppercase border border-orange-200 shadow-sm">
                                {part}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-orange-100">
                          <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest">Lama Hari Pending</span>
                          <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-lg border border-orange-200 shadow-sm">
                            <Clock size={12} className="text-orange-400" />
                            <span className="text-xs font-black text-gray-700">{getDaysPending(req.pendingSince)} Hari</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase">
                      <Clock size={12} className="text-gray-300" />
                      {req.timestamp}
                    </div>

                    {/* Mobile Action Buttons */}
                    <div className="grid grid-cols-3 gap-2 pt-2" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => handleUpdateStatus(req.id, 'In Progress')}
                        disabled={req.status === 'In Progress' || req.status === 'Completed'}
                        className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                          req.status === 'In Progress' ? 'bg-green-600 text-white shadow-lg shadow-green-200' : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        <Play size={14} fill={req.status === 'In Progress' ? 'currentColor' : 'none'} /> START
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(req.id, 'Hold')}
                        disabled={req.status === 'Hold' || req.status === 'Completed' || req.status === 'Pending'}
                        className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                          req.status === 'Hold' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        <Pause size={14} fill={req.status === 'Hold' ? 'currentColor' : 'none'} /> HOLD
                      </button>
                      <button 
                        onClick={() => {
                          setSelectedRequest(req);
                          setShowReportModal(true);
                        }}
                        disabled={req.status === 'Completed' || req.status === 'Pending'}
                        className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                          req.status === 'Completed' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        <Square size={14} fill={req.status === 'Completed' ? 'currentColor' : 'none'} /> STOP
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {activeSection === 'request-data' && renderInsights()}
        </>
      )}
    </div>
  );

  const renderServiceReport = () => {
    const completedRequests = requests.filter(r => r.status === 'Completed' || r.status === 'Solved');
    
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="sticky top-[64px] md:top-[128px] z-20 bg-[#F8F9FA]/90 backdrop-blur-md pb-4 pt-2 -mx-2 px-2 space-y-4 border-b border-gray-100/50">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
                <FileCheck className="text-blue-700" size={18} /> SERVICE REPORTS
              </h3>
              <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">View and download technician service reports</p>
            </div>
          </div>

          <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input 
                type="text" 
                placeholder="SEARCH BY CUSTOMER, SERIAL, OR TICKET..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-[10px] font-bold focus:ring-2 focus:ring-blue-500 uppercase tracking-wider" 
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <th className="px-6 py-5">Customer Name</th>
                  <th className="px-6 py-5">Machine Series</th>
                  <th className="px-6 py-5">Serial Number</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {completedRequests.filter(req => 
                  req.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  req.sn.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  req.id.toLowerCase().includes(searchQuery.toLowerCase())
                ).map(req => (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => {
                    setSelectedRequest(req);
                    setView('detail');
                  }}>
                    <td className="px-6 py-4 text-xs font-bold text-gray-700 uppercase">{req.customer}</td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-600 uppercase">{req.printer}</td>
                    <td className="px-6 py-4 text-xs font-black text-blue-700 uppercase">{req.sn}</td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-black uppercase ${getStatusColor(req.status)}`}>{req.status}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          // Mock download
                          alert(`Downloading PDF Report for ${req.id}`);
                        }}
                        className="bg-blue-50 text-blue-700 p-2 rounded-xl hover:bg-blue-100 transition-all flex items-center gap-2 text-[9px] font-black uppercase tracking-widest ml-auto"
                      >
                        <PrinterIcon size={14} /> PDF Report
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
  };

  const renderPartsPendingReturn = () => {
    const pendingLogs = partsLogs.filter(l => l.status === 'Borrowed');
    
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="sticky top-[64px] md:top-[128px] z-20 bg-[#F8F9FA]/90 backdrop-blur-md pb-4 pt-2 -mx-2 px-2 space-y-4 border-b border-gray-100/50">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
                <History className="text-red-600" size={18} /> PARTS PENDING RETURN
              </h3>
              <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">List of spareparts currently borrowed by technicians</p>
            </div>
            <div className="bg-red-50 px-4 py-2 rounded-xl border border-red-100">
              <p className="text-[10px] font-black text-red-700 uppercase tracking-widest">Total Pending: {partsStats.pending}</p>
            </div>
          </div>

          <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input 
                type="text" 
                placeholder="SEARCH BY TECHNICIAN, CUSTOMER, OR PART..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-[10px] font-bold focus:ring-2 focus:ring-blue-500 uppercase tracking-wider" 
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <th className="px-6 py-5">Technician</th>
                  <th className="px-6 py-5">Customer</th>
                  <th className="px-6 py-5">Part Name</th>
                  <th className="px-6 py-5">Qty</th>
                  <th className="px-6 py-5">Date Borrowed</th>
                  <th className="px-6 py-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {pendingLogs.filter(log => 
                  log.technician.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  log.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  log.partName.toLowerCase().includes(searchQuery.toLowerCase())
                ).map(log => (
                  <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-xs font-black text-gray-700 uppercase">{log.technician}</td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-600 uppercase">{log.customer}</td>
                    <td className="px-6 py-4 text-xs font-bold text-blue-700 uppercase">{log.partName}</td>
                    <td className="px-6 py-4">
                      <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded-lg text-[10px] font-black">{log.qty}</span>
                    </td>
                    <td className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase">{log.timestamp}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-xl hover:bg-blue-100 transition-all text-[9px] font-black uppercase tracking-widest">
                        Process Return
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
  };

  const renderPartsManagement = () => {
    const filteredParts = spareParts.filter(p => 
      (p.name.toLowerCase().includes(partsSearchTerm.toLowerCase()) || 
       p.code.toLowerCase().includes(partsSearchTerm.toLowerCase()) ||
       p.factoryPartNumber.toLowerCase().includes(partsSearchTerm.toLowerCase())) &&
      (partsFilterBrand === 'All' || p.brand === partsFilterBrand)
    );

    return (
      <div className="space-y-6 animate-in fade-in duration-500 relative">
        <div className="sticky top-[64px] md:top-[128px] z-20 bg-[#F8F9FA]/90 backdrop-blur-md pb-4 pt-2 -mx-2 px-2 space-y-6 border-b border-gray-100/50">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="font-black text-gray-700 uppercase text-sm tracking-widest flex items-center gap-2">
                <Cpu className="text-blue-700" size={18} /> Parts Management (Technician Log)
              </h3>
              <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">Track Borrowed, Returned, and Used Spareparts</p>
            </div>
          </div>

          {/* Sparepart Tracking Cards (from Home) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <PartStatCard label="Parts Borrowed" value={partsStats.borrowed.toString()} color="blue" icon={<Wrench size={20} />} />
            <PartStatCard label="Parts Returned" value={partsStats.returned.toString()} color="indigo" icon={<History size={20} />} />
            <PartStatCard label="Pending Return" value={partsStats.pending.toString()} color="red" icon={<AlertCircle size={20} />} />
            <PartStatCard label="Parts Used" value={partsStats.used.toString()} color="green" icon={<Settings size={20} />} />
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text"
                placeholder="Search SKU, Part Number, or Name..."
                value={partsSearchTerm}
                onChange={(e) => setPartsSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-700 text-xs font-bold transition-all shadow-sm"
              />
            </div>
            <div className="flex gap-2">
              <select 
                value={partsFilterBrand}
                onChange={(e) => setPartsFilterBrand(e.target.value)}
                className="px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-700 text-xs font-bold transition-all shadow-sm"
              >
                <option value="All">All Brands</option>
                <option value="FLORA">FLORA</option>
                <option value="JWEI">JWEI</option>
                <option value="Generic">Generic</option>
              </select>
              <button className="bg-white border border-gray-200 p-3 rounded-2xl text-gray-500 hover:bg-gray-50 transition-all shadow-sm">
                <Filter size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <div className="grid grid-cols-1 gap-4">
            {filteredParts.map(part => (
              <div key={part.id} className="group bg-gray-50/50 hover:bg-white p-4 rounded-3xl border border-gray-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all flex flex-col md:flex-row gap-4 items-start md:items-center">
                <div className="w-20 h-20 bg-white rounded-2xl border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                  {part.image ? (
                    <img src={part.image} alt={part.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <ImageIcon className="text-gray-200" size={32} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest">{part.brand}</span>
                    <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest">{part.type}</span>
                    <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest">{part.category}</span>
                  </div>
                  <h4 className="text-sm font-black text-gray-800 truncate">{part.officialName}</h4>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                    SKU: <span className="text-blue-600">{part.code}</span> | Factory PN: <span className="text-gray-600">{part.factoryPartNumber}</span>
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="text-right">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Available Stock</p>
                    <p className={`text-xl font-black ${part.stock <= part.minStock ? 'text-red-600' : 'text-green-600'}`}>
                      {part.stock} <span className="text-[10px] text-gray-400">Units</span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button className="bg-blue-700 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md hover:bg-blue-800 transition-all">Borrow</button>
                    <button className="bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all">Return</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const PartStatCard = ({ label, value, color, icon }: { label: string, value: string, color: string, icon?: React.ReactNode }) => {
    const bgColors: Record<string, string> = {
      orange: 'bg-orange-50 border-orange-100',
      blue: 'bg-blue-50 border-blue-100',
      red: 'bg-red-50 border-red-100',
      purple: 'bg-purple-50 border-purple-100',
      indigo: 'bg-indigo-50 border-indigo-100',
      green: 'bg-green-50 border-green-100'
    };
    const iconColors: Record<string, string> = {
      orange: 'text-orange-500 bg-white shadow-sm',
      blue: 'text-blue-500 bg-white shadow-sm',
      red: 'text-red-500 bg-white shadow-sm',
      purple: 'text-purple-500 bg-white shadow-sm',
      indigo: 'text-indigo-500 bg-white shadow-sm',
      green: 'text-green-500 bg-white shadow-sm'
    };

    return (
      <div className={`p-6 rounded-[2rem] border shadow-sm flex flex-col items-center justify-center text-center transition-all hover:scale-[1.02] ${bgColors[color]}`}>
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${iconColors[color]}`}>
          {icon || <Cpu size={22} />}
        </div>
        <p className="text-3xl font-black text-gray-800 mb-1">{value}</p>
        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{label}</p>
      </div>
    );
  };

  return (
    <div className="animate-in slide-in-from-right-4 duration-500 h-full">
      {activeSection === 'parts-management' && renderPartsManagement()}
      {activeSection === 'status-report' && renderServiceReport()}
      {activeSection === 'status-pending-return' && renderPartsPendingReturn()}
      {(activeSection === 'request-data' || (activeSection.startsWith('status-') && activeSection !== 'status-pending-return' && activeSection !== 'status-report')) && renderRequestData()}
      {activeSection === 'assign-job' && renderInsights()}
    </div>
  );
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Pending': return 'text-orange-500';
    case 'Assigned': return 'text-indigo-600';
    case 'In Progress':
    case 'WIP': return 'text-yellow-600';
    case 'Waiting Parts': return 'text-orange-600';
    case 'Solved':
    case 'Completed': return 'text-green-600';
    case 'Unsolved': return 'text-red-600';
    case 'Cancelled': return 'text-gray-500';
    case 'Draft': return 'text-blue-400';
    default: return 'text-gray-500';
  }
};
