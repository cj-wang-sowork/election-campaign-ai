import React from 'react';
import { FileText, Lightbulb, Search, Trash2, ExternalLink, Bookmark, Tag } from 'lucide-react';

const MOCK_ASSETS = [
  { id: '1', title: '大肚交通改善建議', category: 'strategy', date: '2024/05/22', excerpt: '針對行人徒步區擴大的初步分析...' },
  { id: '2', title: '廟口開講講稿 (最終版)', category: 'speech', date: '2024/05/20', excerpt: '各位鄉親父老大家好，我是王小明...' },
  { id: '3', title: '靈感：智慧候車亭', category: 'inspiration', date: '2024/05/19', excerpt: '參考新加坡系統，結合在地公車動態...' },
];

const AssetVault: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in pb-24 px-1">
      <div className="flex flex-col space-y-4">
        <h3 className="text-xl font-black italic tracking-tight uppercase flex items-center space-x-3">
          <div className="w-1.5 h-6 bg-[#FF6B35] rounded-full"></div>
          <span>戰略金庫</span>
        </h3>
        <div className="flex bg-white rounded-2xl p-2 shadow-sm border border-gray-100 items-center">
          <Search size={18} className="text-gray-300 ml-3" />
          <input type="text" placeholder="搜尋資產..." className="flex-1 bg-transparent px-3 py-3 outline-none font-bold text-sm" />
        </div>
      </div>

      <div className="space-y-4">
        {MOCK_ASSETS.map((asset) => (
          <div key={asset.id} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 relative overflow-hidden flex flex-col">
            <div className="flex justify-between items-start mb-6">
              <div className={`p-4 rounded-2xl shadow-sm ${
                asset.category === 'speech' ? 'bg-orange-50 text-orange-600' : 
                asset.category === 'strategy' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'
              }`}>
                {asset.category === 'speech' ? <FileText size={20} /> : <Lightbulb size={20} />}
              </div>
              <div className="text-right">
                <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest">{asset.date}</p>
                <span className={`text-[7px] font-black uppercase tracking-widest px-2 py-1 rounded-md mt-1 inline-block ${
                  asset.category === 'speech' ? 'bg-orange-100 text-orange-600' : 
                  asset.category === 'strategy' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'
                }`}>{asset.category}</span>
              </div>
            </div>
            
            <h3 className="text-lg font-black mb-2 tracking-tight leading-tight">{asset.title}</h3>
            <p className="text-xs text-gray-400 font-bold leading-relaxed italic mb-8 line-clamp-2">{asset.excerpt}</p>
            
            <div className="flex justify-between items-center pt-6 border-t border-gray-50">
              <div className="flex space-x-2">
                <button className="p-2 text-gray-300"><Bookmark size={16} /></button>
                <button className="p-2 text-gray-300"><Tag size={16} /></button>
              </div>
              <div className="flex space-x-2">
                <button className="p-2 text-gray-200"><Trash2 size={16} /></button>
                <button className="w-12 h-12 bg-[#1A1A1A] text-white rounded-xl flex items-center justify-center"><ExternalLink size={18} /></button>
              </div>
            </div>
          </div>
        ))}
        
        <button className="w-full h-32 border-2 border-dashed border-gray-200 rounded-[32px] flex flex-col items-center justify-center text-gray-300 space-y-2 active:bg-gray-50 active:border-[#FF6B35] transition-all">
          <div className="p-3 bg-white rounded-xl shadow-sm"><FileText size={24} /></div>
          <span className="text-[8px] font-black uppercase tracking-[0.4em]">新增戰略素材</span>
        </button>
      </div>
    </div>
  );
};

export default AssetVault;
