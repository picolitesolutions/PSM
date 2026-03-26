import React, { useState } from 'react';
import { UserRole } from '../types';
import { User, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLogin: (role: UserRole) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('Administrator');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(role);
  };

  return (
    <section id="login-page" className="fixed inset-0 z-[99999] bg-[#f8fafc] flex items-center justify-center p-4 transition-opacity duration-300">
      <div className="bg-white w-full max-w-[480px] p-10 md:p-12 rounded-[2rem] shadow-xl border border-gray-100 relative">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img 
              src="/PICOLITE LOGO HAKI.jpg" 
              alt="Logo"
              className="w-full max-w-[200px] h-auto" 
              referrerPolicy="no-referrer" 
            />
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-[#1e3a8a]">Service Management</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-2 uppercase tracking-wide">Email / No. Telepon</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                <User size={18} />
              </span>
              <input 
                type="text" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 md:py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-600 font-semibold transition-all"
              />
            </div>
          </div>
          <div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                <Lock size={18} />
              </span>
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-12 py-3 md:py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-600 font-semibold transition-all"
                placeholder="Password"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-2 uppercase tracking-wide mt-2">Masuk Sebagai (Simulasi Role):</label>
            <select 
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full py-3 px-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-600 font-semibold"
            >
              <option value="Administrator">Administrator</option>
              <option value="Manager">Manager</option>
              <option value="Admin">Admin</option>
              <option value="Teknisi">Teknisi</option>
            </select>
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl transition-all uppercase tracking-[0.2em] shadow-lg flex justify-center items-center gap-3 mt-4"
          >
            <span>LOG IN</span>
            <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </section>
  );
};
