import React, { useState, useEffect } from 'react';
import { X, Building, MapPin, UserPlus, Info, Save, Send } from 'lucide-react';
import { Province, Regency, District, Village } from '../types';
import { wilayahService, postalCodeService } from '../services/wilayahService';

interface NewCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewCustomerModal: React.FC<NewCustomerModalProps> = ({ isOpen, onClose }) => {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [regencies, setRegencies] = useState<Regency[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [villages, setVillages] = useState<Village[]>([]);
  
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedRegency, setSelectedRegency] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');
  const [postalCode, setPostalCode] = useState('');

  useEffect(() => {
    if (isOpen) {
      wilayahService.getProvinces().then(setProvinces);
    }
  }, [isOpen]);

  const handleProvinceChange = async (id: string) => {
    setSelectedProvince(id);
    setSelectedRegency('');
    setSelectedDistrict('');
    setSelectedVillage('');
    setRegencies(await wilayahService.getRegencies(id));
  };

  const handleRegencyChange = async (id: string) => {
    setSelectedRegency(id);
    setSelectedDistrict('');
    setSelectedVillage('');
    setDistricts(await wilayahService.getDistricts(id));
  };

  const handleDistrictChange = async (id: string) => {
    setSelectedDistrict(id);
    setSelectedVillage('');
    setVillages(await wilayahService.getVillages(id));
  };

  const handleVillageChange = async (id: string) => {
    setSelectedVillage(id);
    const village = villages.find(v => v.id === id);
    if (village) {
      setPostalCode('Searching...');
      const data = await postalCodeService.search(village.name);
      if (data && data.length > 0) {
        setPostalCode(data[0].postalcode || data[0].code);
      } else {
        setPostalCode('');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-3xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh] border border-gray-100">
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center shrink-0 bg-white">
          <h2 className="text-sm font-black text-gray-800 uppercase tracking-widest">Registrasi Master Customer</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          <div className="space-y-4">
            <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-gray-100 pb-2 flex items-center gap-2">
              <Building size={14} /> Identitas Perusahaan
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-gray-500 block mb-2 uppercase tracking-widest">Nama Perusahaan (HQ) <span className="text-red-500">*</span></label>
                <input type="text" className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" placeholder="Contoh: PT. ABC Indonesia" />
              </div>

              <div className="md:col-span-2 space-y-4">
                <div className="bg-gray-50/50 p-6 rounded-[2.5rem] border border-gray-100">
                  <h5 className="text-[10px] font-black text-gray-700 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <MapPin className="text-blue-500" size={14} /> Alamat Pusat <span className="text-red-500">*</span>
                  </h5>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-gray-500 block mb-2 uppercase tracking-widest">Detail Alamat <span className="text-red-500">*</span></label>
                      <textarea required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm" rows={2} placeholder="Contoh: Jl. Sudirman Kav 1..."></textarea>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-500 block mb-2 uppercase tracking-widest">Provinsi <span className="text-red-500">*</span></label>
                      <select 
                        value={selectedProvince}
                        onChange={(e) => handleProvinceChange(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm cursor-pointer"
                      >
                        <option value="">Pilih Provinsi...</option>
                        {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-500 block mb-2 uppercase tracking-widest">Kota / Kabupaten <span className="text-red-500">*</span></label>
                      <select 
                        value={selectedRegency}
                        onChange={(e) => handleRegencyChange(e.target.value)}
                        disabled={!selectedProvince}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        <option value="">Pilih Kota...</option>
                        {regencies.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-500 block mb-2 uppercase tracking-widest">Kecamatan <span className="text-red-500">*</span></label>
                      <select 
                        value={selectedDistrict}
                        onChange={(e) => handleDistrictChange(e.target.value)}
                        disabled={!selectedRegency}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        <option value="">Pilih Kecamatan...</option>
                        {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-500 block mb-2 uppercase tracking-widest">Kelurahan / Desa</label>
                      <select 
                        value={selectedVillage}
                        onChange={(e) => handleVillageChange(e.target.value)}
                        disabled={!selectedDistrict}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-600 text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        <option value="">Pilih Kelurahan...</option>
                        {villages.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-gray-500 block mb-2 uppercase tracking-widest">Kode Pos</label>
                      <input type="text" value={postalCode} readOnly className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none text-xs font-bold text-blue-600 transition-all shadow-sm" placeholder="Otomatis..." />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-8 py-6 border-t border-gray-100 flex justify-center items-center gap-4 shrink-0 bg-white">
          <button onClick={onClose} className="px-6 py-3 text-[11px] font-black text-gray-400 hover:text-gray-600 uppercase tracking-widest transition-colors">Batal</button>
          <button className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 px-8 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-sm transition-all active:scale-95">
            Simpan Draft
          </button>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg transition-all active:scale-95">
            Request Approval
          </button>
        </div>
      </div>
    </div>
  );
};
