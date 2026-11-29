import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Zap, 
  Loader2, 
  Edit3,
  Target,
  UserCheck,
  CircleDashed,
  Upload,
  Fingerprint,
  Rocket,
  History,
  Plus,
  Trash2,
  ChevronRight,
  Check,
  RefreshCw,
  BrainCircuit,
  Save,
  Copy,
  LayoutDashboard
} from 'lucide-react';
import { BrandDNA } from '../types';
import { ELECTION_LEVELS, POLITICAL_PARTIES } from '../constants';
import { computeStrategicPositioning, autoDiscoverStrategicTriangle } from '../services/geminiService';
import { dbService } from '../services/dbService';

interface DNALabProps {
  dna: BrandDNA;
  setDna: (dna: BrandDNA) => void;
  setActiveTab: (tab: string) => void;
}

const DNALab: React.FC<DNALabProps> = ({ dna, setDna, setActiveTab }) => {
  const [history, setHistory] = useState<BrandDNA[]>(dbService.getDNAHistory());
  const [isEditing, setIsEditing] = useState(false);
  const [localDna, setLocalDna] = useState<BrandDNA>(dna);
  
  const [scouting, setScouting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiOptions, setAiOptions] = useState<any[]>([]);
  const [activeStep, setActiveStep] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 當 App.tsx 的 dna 改變時（例如透過 dbService 事件），同步 localDna
  useEffect(() => {
    setLocalDna(dna);
    setHistory(dbService.getDNAHistory());
  }, [dna]);

  const handleSwitchDna = (id: string) => {
    if (id === dna.id) return;
    dbService.setActiveDNA(id);
    const selected = history.find(h => h.id === id);
    if (selected) setDna(selected);
  };

  const handleDeleteDna = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('確定要永久刪除這組戰略 DNA 嗎？數據將無法找回。')) {
      dbService.deleteDNA(id);
      const newHistory = dbService.getDNAHistory();
      setHistory(newHistory);
      // 如果刪除的是當前的，dbService 會自動幫我們切換到第一個
      setDna(dbService.getDNA());
    }
  };

  const handleNewDna = () => {
    const newId = `dna_${Date.now()}`;
    const newDna: BrandDNA = {
      ...dna,
      id: newId,
      versionName: `新戰略計畫 ${history.length + 1}`,
      slogan: '',
      coreMessage: '',
      strategicTriangle: { voterPainPoints: '', competitorWeakness: '', candidateStrengths: '' }
    };
    setLocalDna(newDna);
    setIsEditing(true);
    setActiveStep(1);
  };

  const handleInitiateScouting = async () => {
    setScouting(true);
    try {
      const res = await autoDiscoverStrategicTriangle(localDna);
      setLocalDna({ ...localDna, strategicTriangle: res });
      setActiveStep(2);
    } catch (e) { alert('AI 情資掃描中斷'); } finally { setScouting(false); }
  };

  const handleBrainstorm = async () => {
    setAnalyzing(true);
    setAiOptions([]);
    try {
      const result = await computeStrategicPositioning(localDna);
      if (result?.options) {
        setAiOptions(result.options);
        setActiveStep(3);
      }
    } catch (e) { alert('操盤手 AI 演算失敗'); } finally { setAnalyzing(false); }
  };

  const handleApplyOption = (opt: any) => {
    const finalDna = { 
      ...localDna, 
      slogan: opt.slogan, 
      coreMessage: opt.hook 
    };
    dbService.saveDNA(finalDna);
    setDna(finalDna);
    setHistory(dbService.getDNAHistory());
    setIsEditing(false);
    setActiveStep(1);
    setAiOptions([]);
  };

  // 預覽主頁面
  if (!isEditing && dna.slogan) {
    return (
      <div className="space-y-6 animate-in fade-in pb-10">
        {/* 頂部導航與功能按鈕 */}
        <div className="flex justify-between items-center px-1">
          <div className="flex items-center space-x-2">
            <Fingerprint className="text-[#FF6B35]" size={20} />
            <h2 className="font-black italic text-sm tracking-widest uppercase">戰略核心 DNA</h2>
          </div>
          <div className="flex space-x-1">
            <button onClick={() => setIsEditing(true)} className="p-3 bg-white rounded-2xl shadow-sm text-gray-400 hover:text-[#FF6B35] transition-colors">
              <Edit3 size={18} />
            </button>
            <button onClick={handleNewDna} className="p-3 bg-[#FF6B35] rounded-2xl shadow-lg text-white">
              <Plus size={18} />
            </button>
          </div>
        </div>

        {/* 戰略時光機：版本快速切換 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">戰略時光機 (歷史庫)</p>
            <span className="text-[9px] font-bold text-[#FF6B35] bg-orange-50 px-2 py-0.5 rounded-full">儲存於本地裝置</span>
          </div>
          <div className="flex overflow-x-auto space-x-3 pb-2 custom-scrollbar snap-x px-1">
            {history.map((item) => (
              <div 
                key={item.id}
                onClick={() => handleSwitchDna(item.id)}
                className={`min-w-[140px] snap-center p-4 rounded-3xl border-2 transition-all cursor-pointer relative group ${
                  item.id === dna.id ? 'bg-[#1A1A1A] border-[#FF6B35] text-white shadow-xl' : 'bg-white border-gray-100 text-gray-800'
                }`}
              >
                <p className={`text-[8px] font-black uppercase tracking-tighter mb-1 ${item.id === dna.id ? 'text-[#FF6B35]' : 'text-gray-300'}`}>
                  {item.id === dna.id ? '當前啟動' : '存檔版本'}
                </p>
                <h4 className="text-[11px] font-black truncate leading-tight">{item.versionName}</h4>
                <p className={`text-[8px] mt-1 font-bold ${item.id === dna.id ? 'text-gray-400' : 'text-gray-300'}`}>
                  {item.lastUpdated?.split(' ')[0] || '無日期'}
                </p>
                
                {history.length > 1 && (
                  <button 
                    onClick={(e) => handleDeleteDna(e, item.id)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={10} />
                  </button>
                )}
              </div>
            ))}
            <button onClick={handleNewDna} className="min-w-[80px] snap-center rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-300 space-y-1 active:border-[#FF6B35] active:text-[#FF6B35]">
              <Plus size={20} />
              <span className="text-[8px] font-black uppercase">新建</span>
            </button>
          </div>
        </section>

        {/* 主視覺展示 */}
        <div className="relative aspect-[4/5] w-full bg-[#1A1A1A] rounded-[48px] overflow-hidden shadow-2xl flex flex-col items-center justify-center p-8 text-center border border-white/10">
          {dna.visualDNA && (
            <div className="absolute inset-0 opacity-40">
              <img src={dna.visualDNA} className="w-full h-full object-cover grayscale" />
            </div>
          )}
          <div className="absolute w-64 h-64 bg-[#FF6B35]/20 rounded-full blur-[60px] animate-pulse"></div>
          
          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center space-x-2 bg-white/10 border border-white/20 px-4 py-1 rounded-full backdrop-blur-md">
              <CircleDashed size={14} className="text-[#FF6B35] animate-spin-slow" />
              <span className="text-white text-[10px] font-bold uppercase tracking-widest">{dna.versionName}</span>
            </div>
            <h1 className="text-white text-4xl md:text-5xl font-black italic tracking-tighter leading-tight drop-shadow-2xl">
              {dna.slogan}
            </h1>
            <div className="bg-[#FF6B35] text-white px-6 py-2 rounded-xl inline-block shadow-lg">
              <p className="font-black text-sm uppercase italic tracking-wider">{dna.coreMessage}</p>
            </div>
          </div>
        </div>

        {/* 戰略三要素卡片 */}
        <div className="grid grid-cols-1 gap-3">
          {[
            { label: '選民痛點', val: dna.strategicTriangle?.voterPainPoints, color: 'text-blue-500', bg: 'bg-blue-50' },
            { label: '對手弱點', val: dna.strategicTriangle?.competitorWeakness, color: 'text-red-500', bg: 'bg-red-50' },
            { label: '我方優勢', val: dna.strategicTriangle?.candidateStrengths, color: 'text-orange-500', bg: 'bg-orange-50' }
          ].map((item, idx) => (
            <div key={idx} className="p-6 bg-white rounded-[32px] shadow-sm border border-gray-100 flex items-start space-x-4">
              <div className={`p-3 rounded-2xl ${item.bg} ${item.color}`}><Target size={18} /></div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{item.label}</p>
                <p className="font-bold text-sm leading-relaxed">{item.val || '尚未定義'}</p>
              </div>
            </div>
          ))}
        </div>

        <button onClick={() => setActiveTab('content')} className="w-full h-16 bg-[#1A1A1A] text-white rounded-3xl font-black flex items-center justify-center space-x-3 shadow-xl active:scale-95 transition-all">
          <Rocket size={20} />
          <span className="italic uppercase tracking-widest text-sm">部署 AI 文宣產線</span>
        </button>
      </div>
    );
  }

  // 編輯流程與 AI 操盤手提案介面
  return (
    <div className="space-y-8 animate-in fade-in pb-24">
      <div className="flex flex-col items-center space-y-4">
        <h2 className="text-2xl font-black italic tracking-tight uppercase text-center">
          {activeStep === 3 ? '頂級操盤手 AI 提案' : (localDna.slogan ? '修改戰略 DNA' : '啟動全新戰略')}
        </h2>
        <div className="flex space-x-2">
          {[1, 2, 3].map(s => (
            <div key={s} className={`h-1.5 rounded-full transition-all ${activeStep === s ? 'w-12 bg-[#FF6B35]' : 'w-4 bg-gray-200'}`}></div>
          ))}
        </div>
      </div>

      <div className="bg-white p-8 rounded-[40px] shadow-xl space-y-8">
        {activeStep === 1 && (
          <div className="space-y-6">
            <div className="space-y-2 px-1">
               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">這組戰略的名稱 (方便您以後切換)</label>
               <input type="text" placeholder="例如：針對捷運議題的防禦戰略" value={localDna.versionName} onChange={e => setLocalDna({...localDna, versionName: e.target.value})} className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold text-sm focus:ring-2 ring-orange-100" />
            </div>
            
            <div className="space-y-2 px-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">視覺對位 (選填：上傳候選人形象照)</label>
              <div onClick={() => fileInputRef.current?.click()} className="aspect-video bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center cursor-pointer overflow-hidden relative">
                {localDna.visualDNA ? <img src={localDna.visualDNA} className="w-full h-full object-cover" /> : <div className="flex flex-col items-center text-gray-300"><Upload size={24} className="mb-2" /><span className="text-[10px] font-bold">點擊上傳</span></div>}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => setLocalDna({...localDna, visualDNA: reader.result as string});
                  reader.readAsDataURL(file);
                }
              }} />
            </div>

            <button onClick={handleInitiateScouting} disabled={scouting} className="w-full h-16 bg-[#1A1A1A] text-white rounded-3xl font-black flex items-center justify-center space-x-2 shadow-lg active:scale-95 transition-transform">
              {scouting ? <Loader2 className="animate-spin" /> : <><RefreshCw size={18} /><span>啟動民意掃描</span></>}
            </button>
            {localDna.strategicTriangle?.voterPainPoints && (
              <button onClick={() => setActiveStep(2)} className="w-full py-2 text-xs font-bold text-gray-400 italic">略過掃描，直接手動調整參數</button>
            )}
          </div>
        )}

        {activeStep === 2 && (
          <div className="space-y-6 animate-in slide-in-from-right">
            {[
              { key: 'voterPainPoints', label: '選民痛點', icon: <UserCheck className="text-blue-500" />, placeholder: '選民最擔心的事...' },
              { key: 'competitorWeakness', label: '對手弱點', icon: <Target className="text-red-500" />, placeholder: '對手的施政盲區...' },
              { key: 'candidateStrengths', label: '我方優勢', icon: <Zap className="text-orange-500" />, placeholder: '您無可取代的優點...' }
            ].map(param => (
              <div key={param.key} className="space-y-2 px-1">
                <div className="flex items-center space-x-2 mb-1">
                  {param.icon}
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{param.label}</label>
                </div>
                <textarea 
                  value={(localDna.strategicTriangle as any)[param.key]} 
                  onChange={e => setLocalDna({...localDna, strategicTriangle: {...localDna.strategicTriangle!, [param.key]: e.target.value}})} 
                  className="w-full h-24 p-5 bg-gray-50 rounded-2xl border-none font-bold text-sm resize-none focus:ring-2 ring-orange-100" 
                  placeholder={param.placeholder}
                />
              </div>
            ))}
            <button onClick={handleBrainstorm} disabled={analyzing} className="w-full h-16 bg-[#FF6B35] text-white rounded-3xl font-black flex items-center justify-center space-x-3 shadow-lg active:scale-95 transition-transform">
              {analyzing ? <Loader2 className="animate-spin" /> : <><BrainCircuit size={20} /><span>操盤手 AI 深度提案</span></>}
            </button>
            <button onClick={() => setActiveStep(1)} className="w-full text-xs font-bold text-gray-300">返回上一步</button>
          </div>
        )}

        {activeStep === 3 && (
          <div className="space-y-6 animate-in slide-in-from-bottom">
            <div className="bg-[#1A1A1A] p-6 rounded-[32px] text-white space-y-4">
              <div className="flex items-center space-x-2 text-[#FF6B35]">
                <Sparkles size={16} />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">首席幕僚建議方案</span>
              </div>
              <p className="text-xs font-bold text-gray-400 italic">「根據演算，這 3 套戰略版本最能觸動該選區的心理共鳴。」</p>
            </div>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {aiOptions.map((opt, i) => (
                <div key={i} onClick={() => handleApplyOption(opt)} className="p-6 bg-white border-2 border-gray-100 hover:border-[#FF6B35] rounded-[32px] transition-all cursor-pointer group active:scale-95 shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <span className="px-3 py-1 bg-orange-50 text-[#FF6B35] text-[8px] font-black rounded-full uppercase">{opt.title}</span>
                    <Save size={12} className="text-gray-300 group-hover:text-[#FF6B35]" />
                  </div>
                  <h3 className="text-lg font-black italic tracking-tight mb-2 group-hover:text-[#FF6B35]">「{opt.slogan}」</h3>
                  <p className="text-[10px] font-bold text-gray-400 leading-relaxed mb-4">{opt.strategistAdvice}</p>
                  <div className="flex items-center text-[8px] font-black text-[#FF6B35] uppercase tracking-widest">
                    <span>套用並儲存此版本</span>
                    <ChevronRight size={10} className="ml-1" />
                  </div>
                </div>
              ))}
            </div>
            
            <button onClick={() => setActiveStep(2)} className="w-full py-4 text-gray-400 font-bold text-xs uppercase italic tracking-widest">重新調整戰略參數</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DNALab;