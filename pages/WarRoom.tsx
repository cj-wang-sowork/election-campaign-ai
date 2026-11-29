
import React, { useState } from 'react';
import { 
  Sword, 
  ShieldAlert, 
  Sparkles, 
  Loader2, 
  RefreshCw, 
  Zap,
  Radio,
  AlertTriangle,
  MessageSquare,
  ShieldCheck,
  ZapOff,
  Flame
} from 'lucide-react';
import { generateTieredCounterStrategy, getCompetitorIntelligence } from '../services/geminiService';
import { dbService } from '../services/dbService';
import { BrandDNA } from '../types';

const WarRoom: React.FC<{ dna: BrandDNA }> = ({ dna }) => {
  const [attack, setAttack] = useState('');
  const [strategy, setStrategy] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [intel, setIntel] = useState<any>(dbService.getIntel());
  const [loadingIntel, setLoadingIntel] = useState(false);

  const fetchIntel = async () => {
    setLoadingIntel(true);
    try {
      const res = await getCompetitorIntelligence(dna);
      if (res?.list) setIntel(dbService.saveIntel(res.list));
    } catch (e) { console.error(e); } finally { setLoadingIntel(false); }
  };

  const handleAnalyze = async (text?: string) => {
    const target = text || attack;
    if (!target) return;
    setLoading(true);
    setStrategy(null);
    try {
      const res = await generateTieredCounterStrategy(target, dna);
      setStrategy(res);
      if (text) setAttack(text);
    } catch (e) { alert('演算失敗'); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-10 animate-in fade-in pb-24 text-white">
      {/* 頂部同步 */}
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-600/20 animate-pulse">
            <Radio size={24} />
          </div>
          <div>
            <h2 className="font-black text-2xl italic tracking-tighter uppercase">攻防決策室 (War Room)</h2>
            <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">實時敵情偵蒐與分級反制</p>
          </div>
        </div>
        <button onClick={fetchIntel} className="p-3 bg-white/5 rounded-2xl text-gray-400 hover:text-white">
          <RefreshCw size={20} className={loadingIntel ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* 敵情流 */}
      <div className="flex overflow-x-auto space-x-6 pb-6 custom-scrollbar snap-x px-1">
        {intel?.list ? intel.list.map((item: any, idx: number) => (
          <div key={idx} className="min-w-[320px] snap-center bg-[#1A1A1A] p-8 rounded-[40px] shadow-xl border border-white/5 flex flex-col justify-between group hover:border-red-600/30 transition-all">
            <div>
              <div className="flex justify-between items-center mb-6">
                <span className="font-black text-sm text-red-500 italic uppercase">{item.competitor}</span>
                <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                  item.threatLevel === 'High' ? 'bg-red-600/20 text-red-500' : 'bg-orange-600/20 text-orange-500'
                }`}>
                  威脅：{item.threatLevel}
                </span>
              </div>
              <p className="text-sm font-bold leading-relaxed mb-8 italic text-gray-300 line-clamp-4">「{item.summary}」</p>
            </div>
            <button onClick={() => handleAnalyze(item.summary)} className="w-full h-14 bg-white/5 hover:bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all">啟動戰術演練</button>
          </div>
        )) : (
          <div className="w-full h-40 flex items-center justify-center text-gray-600 border-2 border-dashed border-white/5 rounded-[40px] italic text-xs font-bold uppercase tracking-[0.4em]">尚無最新偵查情報</div>
        )}
      </div>

      {/* 反制引擎 */}
      <div className="bg-[#1A1A1A] p-10 rounded-[56px] shadow-2xl space-y-8 border border-white/5">
        <div className="flex items-center space-x-3 text-gray-500">
          <Zap size={24} className="text-[#FF6B35]" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em]">主動戰術反制引擎 (Tactical Engine)</p>
        </div>
        <textarea 
          placeholder="在此輸入對手攻擊內容、輿情爆料或任何需要回應的議題..." 
          value={attack}
          onChange={e => setAttack(e.target.value)}
          className="w-full h-40 p-8 bg-white/5 rounded-[40px] border-none font-bold text-lg resize-none focus:ring-2 ring-[#FF6B35]/20 text-white placeholder:text-gray-600"
        />
        <button onClick={() => handleAnalyze()} disabled={loading || !attack} className="w-full h-20 bg-white text-[#1A1A1A] rounded-[32px] font-black text-xl flex items-center justify-center space-x-3 shadow-[0_20px_40px_-10px_rgba(255,255,255,0.1)] active:scale-95 transition-all hover:bg-[#FF6B35] hover:text-white">
          {loading ? <Loader2 className="animate-spin" /> : <><Sword size={24} /><span>啟動三級戰術演算</span></>}
        </button>
      </div>

      {/* 演算結果：三級反制策略 */}
      {strategy && (
        <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
          {/* 危機診斷 */}
          <div className={`p-10 rounded-[56px] border-l-[12px] shadow-2xl relative overflow-hidden ${
            strategy.riskLevel === '高' ? 'bg-red-600/10 border-red-600' : 'bg-blue-600/10 border-blue-600'
          }`}>
            <div className="absolute top-0 right-0 p-8 opacity-5"><ShieldAlert size={120} /></div>
            <div className="relative z-10 flex items-center justify-between mb-4">
               <div className="flex items-center space-x-3">
                  <AlertTriangle className={strategy.riskLevel === '高' ? 'text-red-500' : 'text-blue-500'} />
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-60">AI 戰術核心診斷</span>
               </div>
               <span className={`text-xl font-black italic px-6 py-2 rounded-full uppercase ${
                 strategy.riskLevel === '高' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'
               }`}>
                 危機等級：{strategy.riskLevel}
               </span>
            </div>
            <p className="font-black text-2xl italic leading-tight text-white mb-4">「{strategy.coreAnalysis}」</p>
          </div>

          {/* 三種策略版本 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-[#1A1A1A] p-8 rounded-[48px] border border-white/5 space-y-6 group hover:border-green-600/30 transition-all">
                <div className="flex items-center space-x-3 text-green-500">
                   <ZapOff size={20} />
                   <span className="text-[10px] font-black uppercase tracking-widest">Level 1: 降溫處理</span>
                </div>
                <div className="p-6 bg-white/5 rounded-[32px] border border-white/5 italic">
                   <p className="text-xs font-bold text-gray-400 leading-relaxed">"{strategy.strategies.low.speech}"</p>
                </div>
                <p className="text-[9px] font-black text-gray-500 uppercase text-center">{strategy.strategies.low.label}</p>
             </div>

             <div className="bg-[#1A1A1A] p-8 rounded-[48px] border border-white/5 space-y-6 group hover:border-blue-600/30 transition-all relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">建議首選</div>
                <div className="flex items-center space-x-3 text-blue-500">
                   <ShieldCheck size={20} />
                   <span className="text-[10px] font-black uppercase tracking-widest">Level 2: 戰略對沖</span>
                </div>
                <div className="p-6 bg-blue-600/10 rounded-[32px] border border-blue-600/20 italic shadow-inner">
                   <p className="text-sm font-black text-blue-100 leading-relaxed">"{strategy.strategies.mid.speech}"</p>
                </div>
                <p className="text-[9px] font-black text-gray-500 uppercase text-center">{strategy.strategies.mid.label}</p>
             </div>

             <div className="bg-[#1A1A1A] p-8 rounded-[48px] border border-white/5 space-y-6 group hover:border-red-600/30 transition-all">
                <div className="flex items-center space-x-3 text-red-600">
                   <Flame size={20} />
                   <span className="text-[10px] font-black uppercase tracking-widest">Level 3: 強硬反擊</span>
                </div>
                <div className="p-6 bg-red-600/10 rounded-[32px] border border-red-600/20 italic">
                   <p className="text-sm font-black text-red-100 leading-relaxed">"{strategy.strategies.high.speech}"</p>
                </div>
                <p className="text-[9px] font-black text-gray-500 uppercase text-center">{strategy.strategies.high.label}</p>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WarRoom;
