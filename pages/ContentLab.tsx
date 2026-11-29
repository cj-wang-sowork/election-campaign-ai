import React, { useState } from 'react';
import { 
  Facebook, 
  Sparkles, 
  Loader2, 
  ImageIcon, 
  Instagram,
  Hash,
  MessageCircle,
  PenTool,
  Send,
  MoreHorizontal,
  Fingerprint,
  Info
} from 'lucide-react';
import { generateSocialContent, translateToCampaignPrompt } from '../services/geminiService';
import { GoogleGenAI } from "@google/genai";
import { BrandDNA } from '../types';

const ContentLab: React.FC<{ dna: BrandDNA & { visualDNA?: string }, prefilledTopic?: string }> = ({ dna, prefilledTopic }) => {
  const [topic, setTopic] = useState(prefilledTopic || '');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [platform, setPlatform] = useState<'facebook' | 'instagram' | 'threads' | 'line'>('facebook');
  const [imgLoading, setImgLoading] = useState(false);
  const [img, setImg] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    try {
      const res = await generateSocialContent(topic, dna);
      setResult(res);
    } catch (e) { alert('演算失敗'); } finally { setLoading(false); }
  };

  const handleGenImg = async () => {
    setImgLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const prompt = await translateToCampaignPrompt(topic, dna);
      const parts: any[] = [];
      if (dna.visualDNA) parts.push({ inlineData: { data: dna.visualDNA.split(',')[1], mimeType: 'image/jpeg' } });
      parts.push({ text: prompt });

      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: [{ parts }],
      });
      const data = res.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
      if (data) setImg(`data:image/png;base64,${data}`);
    } catch (e) { alert('生成失敗'); } finally { setImgLoading(false); }
  };

  return (
    <div className="space-y-8 animate-in fade-in pb-24">
      {/* 戰略對焦提示 */}
      <div className="bg-[#1A1A1A] text-white p-6 rounded-[32px] shadow-xl flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-[#FF6B35] rounded-2xl">
            <Fingerprint size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-[#FF6B35]">AI 產線對焦中</p>
            <h4 className="font-bold text-sm italic">{dna.versionName}</h4>
          </div>
        </div>
        <div className="flex flex-col items-end opacity-40">
          <p className="text-[8px] font-bold">性格：{dna.personality}</p>
          <p className="text-[8px] font-bold">標語：{dna.slogan}</p>
        </div>
      </div>

      {/* 輸入區 */}
      <div className="bg-white p-8 rounded-[40px] shadow-xl space-y-6 border border-gray-50">
        <div className="flex items-center space-x-2 text-gray-400 px-1">
          <PenTool size={18} className="text-[#FF6B35]" />
          <p className="text-[10px] font-black uppercase tracking-widest">輸入文宣議題事實 (Facts)</p>
        </div>
        <textarea 
          placeholder="例如：關於地方交通建設，我爭取了哪些經費與工期優化..." 
          value={topic}
          onChange={e => setTopic(e.target.value)}
          className="w-full h-32 p-6 bg-gray-50 rounded-3xl border-none font-bold text-lg resize-none focus:ring-2 ring-orange-100"
        />
        <div className="grid grid-cols-2 gap-4">
          <button onClick={handleGenerate} disabled={loading || !topic} className="h-16 bg-[#1A1A1A] text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center space-x-2 shadow-lg active:scale-95 transition-all">
            {loading ? <Loader2 className="animate-spin" /> : <><Sparkles size={18} /><span>演算文案內容</span></>}
          </button>
          <button onClick={handleGenImg} disabled={imgLoading || !topic} className="h-16 bg-orange-50 text-[#FF6B35] rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center space-x-2 border border-orange-100 active:scale-95 transition-all">
            {imgLoading ? <Loader2 className="animate-spin" /> : <><ImageIcon size={18} /><span>生成戰略影像</span></>}
          </button>
        </div>
      </div>

      {/* 平台切換與預覽 */}
      <div className="space-y-6">
        <div className="flex overflow-x-auto space-x-2 px-2 custom-scrollbar">
          {(['facebook', 'instagram', 'threads', 'line'] as const).map(p => (
            <button key={p} onClick={() => setPlatform(p)} className={`px-6 py-3 rounded-full text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${platform === p ? 'bg-[#1A1A1A] text-white shadow-lg' : 'text-gray-400 bg-white border border-gray-100'}`}>
              {p}
            </button>
          ))}
        </div>

        {/* 模擬手機預覽 */}
        <div className="max-w-xs mx-auto aspect-[9/16] bg-white rounded-[48px] shadow-2xl border-[8px] border-gray-900 overflow-hidden flex flex-col relative">
           <div className="absolute top-0 w-full h-8 bg-gray-900 flex justify-center items-end pb-1 z-20">
              <div className="w-20 h-4 bg-black rounded-full"></div>
           </div>
           
           <div className="flex-1 overflow-y-auto bg-white pt-8 custom-scrollbar">
              {platform === 'facebook' && (
                <div className="animate-in fade-in">
                  <div className="p-3 flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gray-200 rounded-full overflow-hidden border border-gray-100">
                      {dna.visualDNA ? <img src={dna.visualDNA} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-orange-500" />}
                    </div>
                    <div className="leading-tight">
                      <p className="text-[10px] font-bold">{dna.candidateName}</p>
                      <p className="text-[8px] text-gray-400">贊助內容 · {dna.party}</p>
                    </div>
                  </div>
                  <div className="px-3 pb-2 text-[11px] font-medium leading-relaxed text-gray-800 whitespace-pre-wrap">
                    {result?.[platform] || "請在上方輸入議題事實並啟動演算..."}
                  </div>
                  {img && <img src={img} className="w-full object-cover border-y border-gray-50" />}
                  <div className="p-3 border-t border-gray-50 bg-gray-50/50">
                    <p className="text-[10px] font-black text-[#FF6B35] italic">{dna.slogan}</p>
                  </div>
                </div>
              )}
              {platform === 'instagram' && (
                <div className="animate-in fade-in">
                  <div className="p-3 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-7 h-7 bg-gray-200 rounded-full overflow-hidden border border-gray-100">
                        {dna.visualDNA ? <img src={dna.visualDNA} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-orange-500" />}
                      </div>
                      <span className="text-[10px] font-bold">{dna.candidateName}</span>
                    </div>
                    <MoreHorizontal size={14} className="text-gray-400" />
                  </div>
                  <div className="aspect-square bg-gray-100 flex items-center justify-center overflow-hidden">
                    {img ? <img src={img} className="w-full h-full object-cover" /> : <div className="text-center opacity-10"><ImageIcon size={48} /><p className="text-[10px] font-black uppercase mt-2">戰略影像預覽</p></div>}
                  </div>
                  <div className="p-3">
                    <p className="text-[10px] leading-relaxed"><span className="font-bold mr-1">{dna.candidateName}</span>{result?.[platform]}</p>
                    <p className="text-[9px] text-blue-500 mt-2 font-bold">#2026贏得勝選 #{dna.district} #{dna.candidateName}</p>
                  </div>
                </div>
              )}
              {/* 其他平台預覽可在此擴充 */}
           </div>
        </div>
      </div>
      
      <div className="bg-blue-50 p-6 rounded-[32px] border border-blue-100 flex items-start space-x-3">
        <Info className="text-blue-500 mt-1" size={16} />
        <p className="text-[10px] font-bold text-blue-800 leading-relaxed italic">
          提示：當前文案已對焦於戰略版本「{dna.versionName}」。AI 會自動將您的性格與核心標語融入文案中。
        </p>
      </div>

      <button className="w-full h-18 bg-[#1A1A1A] text-white rounded-[24px] font-black flex items-center justify-center space-x-3 shadow-xl active:scale-95 transition-all">
        <Send size={20} />
        <span className="italic uppercase tracking-widest text-sm">全通路戰略部署 (一鍵發布)</span>
      </button>
    </div>
  );
};

export default ContentLab;
