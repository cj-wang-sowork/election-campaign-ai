
import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  RefreshCw, 
  Loader2, 
  TrendingUp, 
  MapPin, 
  Clock, 
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Zap,
  Target,
  FileText,
  Calendar,
  X
} from 'lucide-react';
import { 
  fetchGlobalMajorNews, 
  fetchNationalPoliticalDebates, 
  fetchLocalDistrictIssues,
  fetchMorningBriefing,
  analyzeNewsActionableAngle
} from '../services/geminiService';
import { BrandDNA } from '../types';

interface DashboardProps {
  dna: BrandDNA;
  setActiveTab: (tab: string) => void;
  onDeploy: (topic: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ dna, setActiveTab, onDeploy }) => {
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  
  // 情報數據
  const [globalNews, setGlobalNews] = useState<any[]>([]);
  const [politicalDebates, setPoliticalDebates] = useState<any[]>([]);
  const [localIssues, setLocalIssues] = useState<any[]>([]);

  // 晨間簡報狀態
  const [briefing, setBriefing] = useState<any>(null);
  const [showBriefing, setShowBriefing] = useState(false);
  const [loadingBriefing, setLoadingBriefing] = useState(false);

  // 新聞分析狀態
  const [analyzingNewsId, setAnalyzingNewsId] = useState<number | null>(null);
  const [newsAnalysis, setNewsAnalysis] = useState<Record<number, any>>({});

  const fetchAllIntelligence = async () => {
    setLoading(true);
    try {
      const [news, debates, local] = await Promise.all([
        fetchGlobalMajorNews(),
        fetchNationalPoliticalDebates(),
        fetchLocalDistrictIssues(dna)
      ]);
      setGlobalNews(news);
      setPoliticalDebates(debates);
      setLocalIssues(local);
      setLastUpdate(new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }));
    } catch (e) {
      console.error("情報獲取失敗", e);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchBriefing = async () => {
    setLoadingBriefing(true);
    setShowBriefing(true);
    try {
      const res = await fetchMorningBriefing(dna);
      setBriefing(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingBriefing(false);
    }
  };

  const handleAnalyzeNews = async (index: number, title: string) => {
    setAnalyzingNewsId(index);
    try {
      const res = await analyzeNewsActionableAngle(title, dna);
      setNewsAnalysis(prev => ({ ...prev, [index]: res }));
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzingNewsId(null);
    }
  };

  useEffect(() => {
    fetchAllIntelligence();
  }, [dna]);

  return (
    <div className="space-y-8 animate-in fade-in pb-24 text-white">
      {/* 標頭與功能按鈕 */}
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-[#FF6B35] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#FF6B35]/20">
            <TrendingUp size={24} />
          </div>
          <div>
            <h2 className="font-black text-2xl italic tracking-tighter uppercase">今日選戰報 (War Report)</h2>
            <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">最後更新：{lastUpdate || '同步中...'}</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={handleFetchBriefing}
            className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center space-x-2 text-xs font-black uppercase hover:bg-white/10 transition-all"
          >
            <Zap size={16} className="text-[#FF6B35]" />
            <span>AI 戰情簡報</span>
          </button>
          <button onClick={fetchAllIntelligence} disabled={loading} className="p-3 bg-white/5 rounded-2xl text-gray-400 hover:text-white">
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* 晨間簡報 Modal 區塊 */}
      {showBriefing && (
        <div className="bg-[#1A1A1A] p-8 rounded-[40px] border border-[#FF6B35]/30 shadow-2xl animate-in zoom-in relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6">
            <button onClick={() => setShowBriefing(false)} className="text-gray-500 hover:text-white"><X size={20} /></button>
          </div>
          <div className="flex items-center space-x-3 mb-8">
            <Sparkles className="text-[#FF6B35]" />
            <h3 className="text-xl font-black italic uppercase">晨間戰情重點 (Daily Insights)</h3>
          </div>
          {loadingBriefing ? (
            <div className="py-10 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="animate-spin text-[#FF6B35]" />
              <p className="text-xs font-bold text-gray-500 animate-pulse">正在調閱全網輿情並生成簡報...</p>
            </div>
          ) : briefing ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">昨日表現摘要</p>
                <p className="text-sm font-bold text-gray-200 leading-relaxed italic">「{briefing.performanceSummary}」</p>
              </div>
              <div className="space-y-3">
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">今日必看議題</p>
                <div className="space-y-2">
                  {briefing.keyIssues.map((issue: string, i: number) => (
                    <div key={i} className="flex items-center space-x-2 bg-white/5 p-3 rounded-xl border border-white/5">
                      <div className="w-1.5 h-1.5 bg-[#FF6B35] rounded-full"></div>
                      <span className="text-xs font-bold">{issue}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">今日行程主軸</p>
                <div className="p-5 bg-[#FF6B35]/10 border border-[#FF6B35]/20 rounded-3xl text-[#FF6B35]">
                  <p className="text-sm font-black italic">{briefing.dailyFocus}</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {loading && globalNews.length === 0 ? (
        <div className="h-96 flex flex-col items-center justify-center space-y-4">
          <Loader2 size={48} className="animate-spin text-[#FF6B35]" />
          <p className="font-black italic text-gray-400">正在攔截最新全網情報數據...</p>
        </div>
      ) : (
        <div className="space-y-10">
          {/* 第一區：全國重大新聞 */}
          <section className="space-y-4">
            <div className="flex items-center space-x-2 px-2 text-gray-500">
              <div className="w-1.5 h-4 bg-red-600 rounded-full"></div>
              <p className="text-[11px] font-black uppercase tracking-widest">全國重大新聞 (Global Scan)</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {globalNews.map((news, i) => (
                <div key={i} className="bg-[#1A1A1A] p-8 rounded-[40px] border border-white/5 hover:border-[#FF6B35]/30 transition-all group flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[9px] font-black text-red-500 bg-red-500/10 px-3 py-1 rounded-full uppercase">HOT {i+1}</span>
                      <span className="text-[9px] font-bold text-gray-500">{news.source}</span>
                    </div>
                    <h3 className="font-black text-lg leading-tight mb-4 group-hover:text-[#FF6B35] transition-colors">{news.title}</h3>
                    <p className="text-xs text-gray-400 font-bold leading-relaxed line-clamp-3 italic mb-6">「{news.summary}」</p>
                    
                    {/* 可操作角度按鈕 */}
                    <button 
                      onClick={() => handleAnalyzeNews(i, news.title)}
                      disabled={analyzingNewsId === i}
                      className="w-full py-3 bg-white/5 rounded-2xl flex items-center justify-center space-x-2 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all mb-4"
                    >
                      {analyzingNewsId === i ? <Loader2 size={12} className="animate-spin" /> : <Target size={14} className="text-[#FF6B35]" />}
                      <span>戰術對位分析</span>
                    </button>

                    {/* AI 戰術分析顯示區 */}
                    {newsAnalysis[i] && (
                      <div className="space-y-4 p-4 bg-orange-500/5 rounded-2xl border border-orange-500/10 animate-in fade-in slide-in-from-top">
                        <div className="space-y-1">
                          <p className="text-[8px] font-black text-[#FF6B35] uppercase">操盤手角度</p>
                          <p className="text-[10px] font-bold text-gray-300 leading-relaxed italic">{newsAnalysis[i].strategicAngle}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                           <button onClick={() => onDeploy(newsAnalysis[i].shortPost)} className="p-3 bg-white/5 rounded-xl text-[8px] font-black text-gray-400 hover:text-white flex items-center justify-center space-x-1">
                             <FileText size={10} /> <span>社群草稿</span>
                           </button>
                           <button onClick={() => { setActiveTab('schedule'); }} className="p-3 bg-white/5 rounded-xl text-[8px] font-black text-gray-400 hover:text-white flex items-center justify-center space-x-1">
                             <Calendar size={10} /> <span>建議行程</span>
                           </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
             {/* 第二區：政黨攻防 */}
             <section className="lg:col-span-8 space-y-4">
                <div className="flex items-center space-x-2 px-2 text-gray-500">
                  <div className="w-1.5 h-4 bg-blue-600 rounded-full"></div>
                  <p className="text-[11px] font-black uppercase tracking-widest">全國政治攻防議題 (Political Alignment)</p>
                </div>
                <div className="space-y-6">
                  {politicalDebates.map((debate, i) => (
                    <div key={i} className="bg-[#1A1A1A] rounded-[48px] border border-white/5 overflow-hidden shadow-xl">
                      <div className="bg-[#2A2A2A] p-8 flex justify-between items-center border-b border-white/5">
                        <h4 className="font-black text-xl italic tracking-tight">{debate.issue}</h4>
                        <ShieldAlert size={24} className="text-orange-500" />
                      </div>
                      <div className="p-10 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-white/5">
                        <div className="space-y-3">
                          <div className="flex items-center space-x-2 text-blue-500">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-[10px] font-black">國民黨 (KMT)</span>
                          </div>
                          <p className="text-xs font-bold text-gray-400 leading-relaxed italic">「{debate.kmt_stance}」</p>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center space-x-2 text-green-500">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-[10px] font-black">民進黨 (DPP)</span>
                          </div>
                          <p className="text-xs font-bold text-gray-400 leading-relaxed italic">「{debate.dpp_stance}」</p>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center space-x-2 text-teal-500">
                            <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                            <span className="text-[10px] font-black">民眾黨 (TPP)</span>
                          </div>
                          <p className="text-xs font-bold text-gray-400 leading-relaxed italic">「{debate.tpp_stance}」</p>
                        </div>
                      </div>
                      <div className="p-8">
                        <button onClick={() => onDeploy(debate.issue)} className="w-full py-5 bg-[#FF6B35] text-white rounded-[24px] font-black text-sm uppercase tracking-widest flex items-center justify-center space-x-3 shadow-lg shadow-[#FF6B35]/20 hover:scale-[1.02] transition-all">
                          <span>啟動三方戰略對位分析</span>
                          <ArrowRight size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
             </section>

             {/* 第三區：選區熱點 */}
             <section className="lg:col-span-4 space-y-4">
                <div className="flex items-center space-x-2 px-2 text-gray-500">
                  <div className="w-1.5 h-4 bg-orange-500 rounded-full"></div>
                  <p className="text-[11px] font-black uppercase tracking-widest">{dna.district.split(' ')[0]} 地方熱點</p>
                </div>
                <div className="space-y-4">
                  {localIssues.map((issue, i) => (
                    <div key={i} className="p-8 bg-[#1A1A1A] rounded-[40px] border border-white/5 space-y-4">
                      <div className="flex items-center justify-between">
                        <MapPin size={18} className="text-red-500" />
                        <span className="text-[9px] font-black text-blue-400 bg-blue-400/10 px-2 py-1 rounded-full uppercase tracking-tighter">選民情緒：{issue.vibe}</span>
                      </div>
                      <h5 className="font-black text-md leading-tight">{issue.title}</h5>
                      <p className="text-xs text-gray-500 font-bold italic leading-relaxed">{issue.description}</p>
                      <button onClick={() => onDeploy(issue.title)} className="w-full h-12 bg-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-[#FF6B35] transition-all border border-white/5">一鍵對焦文宣</button>
                    </div>
                  ))}
                </div>
             </section>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
