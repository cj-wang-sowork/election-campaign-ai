
import React, { useState, useRef } from 'react';
import { 
  Calendar, 
  MapPin, 
  Mic, 
  FileText, 
  Plus, 
  Clock, 
  ChevronRight,
  Sparkles,
  ArrowRight,
  Megaphone,
  Camera,
  Upload,
  Copy,
  Check,
  Facebook,
  Instagram,
  MessageCircle,
  Loader2
} from 'lucide-react';
import { BrandDNA } from '../types';
import { generateSocialContent } from '../services/geminiService';

interface ScheduleManagerProps {
  dna: BrandDNA;
  onDeploy: (topic: string) => void;
}

const ScheduleManager: React.FC<ScheduleManagerProps> = ({ dna, onDeploy }) => {
  const [schedules] = useState([
    { id: '1', time: '09:00', title: '烏日校舍現勘', location: '烏日高鐵特區', type: 'visit' },
    { id: '2', time: '14:30', title: '大肚廟口說明會', location: '大肚萬興宮', type: 'speech' },
  ]);

  // 現場發文狀態
  const [showLivePost, setShowLivePost] = useState(false);
  const [liveImage, setLiveImage] = useState<string | null>(null);
  const [liveTopic, setLiveTopic] = useState('');
  const [generating, setGenerating] = useState(false);
  const [postResult, setPostResult] = useState<any>(null);
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setLiveImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateLivePost = async () => {
    if (!liveTopic) return;
    setGenerating(true);
    try {
      const res = await generateSocialContent(`現場實況：${liveTopic}`, dna);
      setPostResult(res);
    } catch (e) {
      alert('演算失敗');
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (text: string, platform: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPlatform(platform);
    setTimeout(() => setCopiedPlatform(null), 2000);
  };

  return (
    <div className="space-y-10 animate-in fade-in pb-20">
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center space-x-3">
          <Calendar className="text-[#FF6B35]" size={24} />
          <h2 className="font-black text-2xl italic tracking-tighter uppercase">行程與戰略講稿</h2>
        </div>
        <button 
          onClick={() => setShowLivePost(!showLivePost)}
          className="px-6 py-3 bg-[#FF6B35] rounded-2xl shadow-lg text-white font-black text-xs uppercase flex items-center space-x-2"
        >
          <Camera size={18} />
          <span>現場快速發文</span>
        </button>
      </div>

      {/* 現場快速發文區 */}
      {showLivePost && (
        <div className="bg-[#1A1A1A] p-8 rounded-[40px] border border-[#FF6B35]/30 space-y-6 animate-in slide-in-from-top">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-lg italic text-[#FF6B35]">Live 戰略產線</h3>
            <button onClick={() => setShowLivePost(false)} className="text-gray-500"><Plus className="rotate-45" /></button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="aspect-video bg-white/5 border-2 border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center cursor-pointer overflow-hidden relative"
              >
                {liveImage ? <img src={liveImage} className="w-full h-full object-cover" /> : <div className="text-center text-gray-500"><Upload className="mx-auto mb-2" /> <span className="text-[10px] font-bold">上傳現場照片</span></div>}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              <textarea 
                placeholder="輸入現場狀況 (例如：大肚萬興宮人潮爆滿，支持者反應熱烈...)" 
                value={liveTopic}
                onChange={e => setLiveTopic(e.target.value)}
                className="w-full h-24 bg-white/5 border-none rounded-2xl p-4 font-bold text-sm outline-none ring-1 ring-white/10"
              />
              <button 
                onClick={handleGenerateLivePost}
                disabled={generating || !liveTopic}
                className="w-full h-14 bg-[#FF6B35] text-white rounded-2xl font-black text-xs flex items-center justify-center space-x-2 shadow-xl"
              >
                {generating ? <Loader2 className="animate-spin" /> : <><Sparkles size={18} /><span>演算多平台文案</span></>}
              </button>
            </div>

            <div className="space-y-4">
              {postResult ? (
                (['facebook', 'instagram', 'line'] as const).map(p => (
                  <div key={p} className="bg-white/5 p-4 rounded-2xl border border-white/10 relative group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {p === 'facebook' && <Facebook size={14} className="text-blue-500" />}
                        {p === 'instagram' && <Instagram size={14} className="text-pink-500" />}
                        {p === 'line' && <MessageCircle size={14} className="text-green-500" />}
                        <span className="text-[10px] font-black uppercase tracking-widest">{p}</span>
                      </div>
                      <button onClick={() => copyToClipboard(postResult[p], p)} className="text-gray-400 group-hover:text-white">
                        {copiedPlatform === p ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                      </button>
                    </div>
                    <p className="text-[11px] font-medium leading-relaxed italic line-clamp-3 text-gray-400">
                      {postResult[p]}
                    </p>
                  </div>
                ))
              ) : (
                <div className="h-full flex items-center justify-center text-gray-600 italic text-[10px] font-bold">待演算結果產出...</div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7 space-y-6">
          <div className="flex items-center space-x-2 px-2 text-gray-500">
            <div className="w-1.5 h-4 bg-[#FF6B35] rounded-full"></div>
            <p className="text-[11px] font-black uppercase tracking-widest">今日戰鬥行程</p>
          </div>
          <div className="space-y-4">
            {schedules.map((item) => (
              <div key={item.id} className="bg-[#1A1A1A] p-6 rounded-[32px] border border-white/5 flex items-center justify-between group hover:border-[#FF6B35]/50 transition-all">
                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <p className="text-xl font-black text-[#FF6B35] italic leading-none">{item.time}</p>
                    <p className="text-[8px] font-black text-gray-500 uppercase mt-1">Confirmed</p>
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-lg font-black truncate text-white">{item.title}</h4>
                    <p className="text-[10px] font-bold text-gray-500 flex items-center mt-1">
                      <MapPin size={10} className="mr-1 text-red-500" />
                      {item.location}
                    </p>
                  </div>
                </div>
                <button onClick={() => setLiveTopic(`${item.title} 現場`)} className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-gray-400 hover:bg-[#FF6B35] hover:text-white transition-all">
                  <Megaphone size={18} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-6">
          <div className="flex items-center space-x-2 px-2 text-gray-500">
            <div className="w-1.5 h-4 bg-purple-600 rounded-full"></div>
            <p className="text-[11px] font-black uppercase tracking-widest">戰略講稿庫</p>
          </div>
          <div className="p-8 bg-[#1A1A1A] rounded-[48px] border border-white/5 text-center space-y-4">
            <div className="w-16 h-16 bg-purple-600/20 text-purple-400 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Mic size={32} />
            </div>
            <h3 className="text-lg font-black italic">尚無今日講稿</h3>
            <p className="text-xs text-gray-500 font-bold italic leading-relaxed">AI 已準備就緒，隨時可以為您的下一場拜票生成對位講稿。</p>
            <button onClick={() => onDeploy("選區拜票講稿")} className="w-full h-14 bg-purple-600 text-white rounded-2xl font-black text-xs flex items-center justify-center space-x-2">
              <Sparkles size={18} />
              <span>生成對位講稿</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ScheduleManager;
