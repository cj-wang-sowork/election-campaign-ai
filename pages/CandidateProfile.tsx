
import React, { useState, useEffect } from 'react';
import { 
  User, 
  BookOpen, 
  MapPin, 
  Palette, 
  Zap, 
  ShieldCheck, 
  MoreHorizontal, 
  Plus,
  Trash2,
  Save,
  Check,
  ChevronDown
} from 'lucide-react';
import { dbService } from '../services/dbService';
import { CandidateProfile } from '../types';
import { 
  POLITICAL_PARTIES, 
  ELECTION_LEVELS, 
  CORE_VALUES_OPTIONS,
  CITIES,
  MAJOR_CITIES,
  OTHER_CITIES,
  CITY_COUNCIL_DISTRICTS
} from '../constants';

const CandidateProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<CandidateProfile>(dbService.getCandidateProfile());
  const [saveStatus, setSaveStatus] = useState(false);

  // 解析現有的選區欄位，拆分為縣市與選區
  const [selectedCity, setSelectedCity] = useState(CITIES[0]);
  const [selectedDistrict, setSelectedDistrict] = useState("");

  // 根據參選層級獲取可選縣市列表
  const getFilteredCities = (level: string) => {
    if (level === '直轄市長') return MAJOR_CITIES;
    if (level === '縣市長') return OTHER_CITIES;
    return CITIES;
  };

  useEffect(() => {
    // 試圖從 profile.district 解析出縣市與選區 (例如 "台北市 第一選區")
    const currentDistrict = profile.district || "";
    let city = CITIES.find(c => currentDistrict.startsWith(c)) || CITIES[0];
    let district = currentDistrict.replace(city, "").trim();

    setSelectedCity(city);
    
    const availableDistricts = CITY_COUNCIL_DISTRICTS[city] || [];
    if (availableDistricts.includes(district)) {
      setSelectedDistrict(district);
    } else {
      setSelectedDistrict(availableDistricts[0] || "");
    }
  }, []);

  const handleSave = () => {
    // 在存入資料庫前，根據層級組合 district 字串
    let finalDistrict = selectedCity;
    if (profile.electionLevel === '市議員') {
      finalDistrict = `${selectedCity} ${selectedDistrict}`;
    }
    
    const updatedProfile = { ...profile, district: finalDistrict };
    dbService.saveCandidateProfile(updatedProfile);
    setProfile(updatedProfile);
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2000);
  };

  const toggleValue = (val: string) => {
    const current = profile.coreValues || [];
    if (current.includes(val)) setProfile({...profile, coreValues: current.filter(v => v !== val)});
    else setProfile({...profile, coreValues: [...current, val]});
  };

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    const districts = CITY_COUNCIL_DISTRICTS[city] || [];
    setSelectedDistrict(districts[0] || "");
    
    // 如果不是議員層級，直接更新 profile.district 為縣市名
    if (profile.electionLevel !== '市議員') {
      setProfile({...profile, district: city});
    } else {
      setProfile({...profile, district: `${city} ${districts[0] || ""}`});
    }
  };

  const handleDistrictChange = (dist: string) => {
    setSelectedDistrict(dist);
    setProfile({...profile, district: `${selectedCity} ${dist}`});
  };

  const handleLevelChange = (level: string) => {
    const filteredCities = getFilteredCities(level);
    let newCity = selectedCity;
    
    // 如果當前選擇的縣市不在新的過濾列表中，自動重設為第一個
    if (!filteredCities.includes(selectedCity)) {
      newCity = filteredCities[0];
      setSelectedCity(newCity);
    }

    if (level === '市議員') {
      const districts = CITY_COUNCIL_DISTRICTS[newCity] || [];
      const d = districts[0] || "";
      setSelectedDistrict(d);
      setProfile(prev => ({...prev, electionLevel: level as any, district: `${newCity} ${d}`}));
    } else {
      setProfile(prev => ({...prev, electionLevel: level as any, district: newCity}));
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in pb-10">
      <div className="flex justify-between items-center px-1">
        <h2 className="text-2xl font-black italic tracking-tighter uppercase">候選人數位分身 (Avatar)</h2>
        <button 
          onClick={handleSave}
          className={`px-6 py-3 rounded-2xl font-black text-xs uppercase flex items-center space-x-2 shadow-lg transition-all ${saveStatus ? 'bg-green-600' : 'bg-[#FF6B35]'}`}
        >
          {saveStatus ? <Check size={18} /> : <Save size={18} />}
          <span>{saveStatus ? '已儲存' : '儲存變更'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* 基本資料區 */}
        <section className="bg-[#1A1A1A] p-8 rounded-[40px] border border-white/5 space-y-6">
          <div className="flex items-center space-x-2 text-[#FF6B35]">
            <User size={20} />
            <span className="text-[10px] font-black uppercase tracking-widest">基本戰力資料 (Basic Bio)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase">候選人姓名</label>
              <input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 focus:ring-[#FF6B35] text-white" />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase">代表政黨</label>
              <div className="relative">
                <select value={profile.party} onChange={e => setProfile({...profile, party: e.target.value})} className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 text-white appearance-none">
                  {POLITICAL_PARTIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={16} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase">參選層級</label>
              <div className="relative">
                <select value={profile.electionLevel} onChange={e => handleLevelChange(e.target.value)} className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 text-white appearance-none">
                  {ELECTION_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={16} />
              </div>
            </div>
            
            {/* 聯動選區欄位 */}
            <div className={`grid gap-4 ${profile.electionLevel === '市議員' ? 'grid-cols-2' : 'grid-cols-1'}`}>
              <div className="space-y-2">
                <label className="text-[9px] font-black text-gray-500 uppercase">參選縣市</label>
                <div className="relative">
                  <select value={selectedCity} onChange={e => handleCityChange(e.target.value)} className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 text-white appearance-none">
                    {getFilteredCities(profile.electionLevel).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={16} />
                </div>
              </div>
              
              {profile.electionLevel === '市議員' && (
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-gray-500 uppercase">選區名稱</label>
                  <div className="relative">
                    <select value={selectedDistrict} onChange={e => handleDistrictChange(e.target.value)} className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 text-white appearance-none">
                      {(CITY_COUNCIL_DISTRICTS[selectedCity] || []).map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={16} />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[9px] font-black text-gray-500 uppercase">學歷與關鍵經歷</label>
            <textarea value={profile.experience} onChange={e => setProfile({...profile, experience: e.target.value})} className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold h-24 outline-none ring-1 ring-white/10 text-white placeholder-gray-600" />
          </div>
        </section>

        {/* 核心價值與視覺區 */}
        <section className="bg-[#1A1A1A] p-8 rounded-[40px] border border-white/5 space-y-6">
          <div className="flex items-center space-x-2 text-[#FF6B35]">
            <Palette size={20} />
            <span className="text-[10px] font-black uppercase tracking-widest">核心價值與視覺 (Brand Identity)</span>
          </div>
          <div className="space-y-4">
            <label className="text-[9px] font-black text-gray-500 uppercase">核心價值標籤 (影響 AI 論述偏好)</label>
            <div className="flex flex-wrap gap-2">
              {CORE_VALUES_OPTIONS.map(val => (
                <button 
                  key={val} 
                  onClick={() => toggleValue(val)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all ${profile.coreValues.includes(val) ? 'bg-[#FF6B35] text-white' : 'bg-white/5 text-gray-500 hover:text-white'}`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase">競選代表色 (HEX)</label>
              <div className="flex items-center space-x-3">
                <input type="color" value={profile.brandColor} onChange={e => setProfile({...profile, brandColor: e.target.value})} className="w-12 h-12 rounded-xl bg-transparent border-none cursor-pointer" />
                <input type="text" value={profile.brandColor} onChange={e => setProfile({...profile, brandColor: e.target.value})} className="flex-1 bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase">主要競選口號</label>
              <input type="text" value={profile.slogan} onChange={e => setProfile({...profile, slogan: e.target.value})} className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 text-white" />
            </div>
          </div>
        </section>

        {/* AI 語氣與立場 */}
        <section className="bg-[#1A1A1A] p-8 rounded-[40px] border border-white/5 space-y-6">
          <div className="flex items-center space-x-2 text-purple-400">
            <ShieldCheck size={20} />
            <span className="text-[10px] font-black uppercase tracking-widest">AI 語氣與政治立場 (Tone & Stance)</span>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase">AI 說話風格</label>
              <input type="text" value={profile.aiTone.style} onChange={e => setProfile({...profile, aiTone: {...profile.aiTone, style: e.target.value}})} placeholder="例如：溫暖親民但帶有改革的銳氣" className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 text-white" />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase">禁用詞列表 (地雷過濾)</label>
              <input type="text" value={profile.aiTone.forbiddenWords.join(', ')} onChange={e => setProfile({...profile, aiTone: {...profile.aiTone, forbiddenWords: e.target.value.split(',').map(s => s.trim())}})} placeholder="以逗號分隔，例如：黑金, 可能, 大概" className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 text-white" />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase">重大議題特定立場</label>
              <textarea value={profile.aiTone.stanceOnKeyIssues} onChange={e => setProfile({...profile, aiTone: {...profile.aiTone, stanceOnKeyIssues: e.target.value}})} className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold h-24 outline-none ring-1 ring-white/10 text-white" placeholder="例如：堅定支持核能延役、反對廢除死刑..." />
            </div>
          </div>
        </section>

        <section className="bg-[#1A1A1A] p-8 rounded-[40px] border border-white/5 space-y-6">
          <div className="flex items-center space-x-2 text-blue-400">
            <MapPin size={20} />
            <span className="text-[10px] font-black uppercase tracking-widest">選區輪廓分析 (District Intelligence)</span>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase">主要產業類型</label>
              <input type="text" value={profile.districtProfile.industries.join(', ')} onChange={e => setProfile({...profile, districtProfile: {...profile.districtProfile, industries: e.target.value.split(',').map(s => s.trim())}})} className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 text-white" />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase">競爭對手名單</label>
              <input type="text" value={profile.districtProfile.competitors.join(', ')} onChange={e => setProfile({...profile, districtProfile: {...profile.districtProfile, competitors: e.target.value.split(',').map(s => s.trim())}})} className="w-full bg-white/5 border-none rounded-2xl p-4 font-bold outline-none ring-1 ring-white/10 text-white" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CandidateProfilePage;
