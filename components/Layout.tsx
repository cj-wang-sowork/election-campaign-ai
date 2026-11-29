
import React, { useState } from 'react';
import { NAV_ITEMS } from '../constants';
import { User, BellRing, X, Fingerprint, Settings, LogOut, ChevronDown } from 'lucide-react';
import { BrandDNA, CandidateProfile } from '../types';
import { dbService } from '../services/dbService';
import { authService } from '../services/authService';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  dna: BrandDNA;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, dna }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const profile = dbService.getCandidateProfile();
  const currentUser = authService.getCurrentUser();
  const partyColor = profile.party.includes('國民黨') ? 'bg-blue-600' : (profile.party.includes('民進黨') ? 'bg-green-600' : 'bg-[#FF6B35]');

  const handleLogout = async () => {
    if (confirm("確定要登出系統嗎？")) {
      await authService.signOut();
      window.location.reload();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0A0A0A] text-white overflow-hidden relative font-['Noto_Sans_TC']">
      {/* Top Header */}
      <header className="sticky top-0 z-[110] bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-black font-black text-xl shadow-lg">W</div>
          <div>
            <h1 className="text-sm font-black tracking-tighter">Win <span className="text-[#FF6B35]">2026</span></h1>
            <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">{dna.versionName}</p>
          </div>
        </div>

        <div className="relative">
          <button 
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center space-x-2 bg-white/5 p-1 pr-4 rounded-full border border-white/10 hover:bg-white/10 transition-all"
          >
            <div className={`w-8 h-8 rounded-full ${partyColor} flex items-center justify-center text-white overflow-hidden`}>
              {currentUser?.photoURL ? <img src={currentUser.photoURL} className="w-full h-full object-cover" /> : (dna.visualDNA ? <img src={dna.visualDNA} className="w-full h-full object-cover" /> : <User size={16} />)}
            </div>
            <span className="text-xs font-black">{currentUser?.displayName || profile.name}</span>
            <ChevronDown size={14} className={`text-gray-500 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-[-1]" onClick={() => setMenuOpen(false)}></div>
              <div className="absolute top-full mt-3 right-0 w-48 bg-[#1A1A1A] border border-white/10 rounded-[32px] shadow-2xl p-2 animate-in slide-in-from-top-2">
                <button 
                  onClick={() => { setActiveTab('profile'); setMenuOpen(false); }}
                  className="w-full flex items-center space-x-3 p-4 hover:bg-white/5 rounded-2xl transition-all"
                >
                  <User size={16} className="text-gray-400" />
                  <span className="text-xs font-bold">個人資料設定</span>
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 p-4 hover:bg-red-500/10 text-red-500 rounded-2xl transition-all"
                >
                  <LogOut size={16} />
                  <span className="text-xs font-bold">登出系統</span>
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto custom-scrollbar pb-24">
        <div className="max-w-4xl mx-auto p-6">
          {children}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-[#121212]/95 backdrop-blur-2xl border-t border-white/5 z-[100] px-2 flex items-center justify-around pb-safe">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center space-y-1 transition-all flex-1 ${
              activeTab === item.id ? 'text-[#FF6B35] scale-110' : 'text-gray-500'
            }`}
          >
            <div className={`p-2 rounded-xl ${activeTab === item.id ? 'bg-[#FF6B35]/10' : ''}`}>
              {item.icon}
            </div>
            <span className="text-[8px] font-black uppercase tracking-widest">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
