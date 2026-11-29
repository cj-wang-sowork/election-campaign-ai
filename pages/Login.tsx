import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Mail, 
  User as UserIcon, 
  ArrowRight, 
  Loader2, 
  CheckCircle2,
  Sparkles,
  AlertCircle,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { authService } from '../services/authService';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [popupBlocked, setPopupBlocked] = useState(false);
  const isPreview = authService.isPreviewEnv();

  // 處理 Email Link Callback
  useEffect(() => {
    const handleCallback = async () => {
      try {
        const result = await authService.completeEmailLinkSignIn();
        if (result) {
          onLogin();
        }
      } catch (err) {
        console.error("Login callback error:", err);
      }
    };
    handleCallback();
  }, []);

  const handleGuestLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("請輸入您的姓名或暱稱以啟動試用。");
      return;
    }
    setLoading(true);
    try {
      authService.signInAsGuest(name);
      onLogin();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    if (!email) {
      alert("請輸入電子信箱以發送連結。");
      return;
    }
    setLoading(true);
    try {
      await authService.sendEmailLink(email);
      setEmailSent(true);
    } catch (err) {
      console.error(err);
      alert("發送連結失敗，請檢查環境是否支援 Firebase 或更換登入方式。");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setPopupBlocked(false);
    try {
      await authService.signInWithGoogle();
      onLogin();
    } catch (err: any) {
      if (err.code === 'auth/popup-blocked') {
        setPopupBlocked(true);
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRedirectLogin = async () => {
    setLoading(true);
    try {
      await authService.signInWithGoogleRedirect();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="fixed inset-0 bg-[#0A0A0A] flex flex-col items-center justify-center px-8 text-center font-['Noto_Sans_TC']">
        <div className="bg-white/5 p-12 rounded-[48px] border border-[#FF6B35]/30 space-y-6 max-w-sm animate-in zoom-in">
           <div className="w-20 h-20 bg-green-500 rounded-3xl flex items-center justify-center text-white mx-auto shadow-2xl">
              <CheckCircle2 size={40} />
           </div>
           <h2 className="text-2xl font-black text-white italic">連結已發送！</h2>
           <p className="text-gray-400 text-sm font-bold leading-relaxed">
              請前往您的信箱 <span className="text-white">{email}</span> 點擊登入連結。<br/>
              完成後此頁面將自動重新導向。
           </p>
           <button onClick={() => setEmailSent(false)} className="text-xs font-black text-[#FF6B35] uppercase tracking-widest hover:underline">
              重新輸入
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#0A0A0A] flex flex-col items-center justify-center px-8 py-10 text-center font-['Noto_Sans_TC'] overflow-y-auto">
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#FF6B35] rounded-full filter blur-[120px] animate-pulse"></div>
      </div>

      <div className="relative z-10 space-y-8 w-full max-w-sm my-auto">
         <div className="space-y-4">
            <div className="w-20 h-20 bg-white rounded-[32px] flex items-center justify-center text-black shadow-2xl mx-auto rotate-3">
              <Zap size={40} className="fill-current" />
            </div>
            <h1 className="text-5xl font-black text-white tracking-tighter italic leading-none">
               Win <span className="text-[#FF6B35]">2026</span>
            </h1>
            <p className="text-gray-500 text-xs font-bold leading-relaxed uppercase tracking-[0.2em]">
               數據定策 ‧ 全線對焦
            </p>
         </div>

         {/* 試用模式主要區域 */}
         <div className="bg-white/5 p-8 rounded-[48px] border border-white/10 space-y-6 shadow-2xl backdrop-blur-md">
            <div className="space-y-2">
               <h3 className="text-white font-black text-lg italic tracking-tight">快速啟動試用</h3>
               <p className="text-[10px] text-gray-500 font-bold">無需註冊，輸入名稱即可體驗 AI 戰略威力</p>
            </div>
            <form onSubmit={handleGuestLogin} className="space-y-4">
               <div className="relative">
                 <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                 <input 
                   type="text" 
                   required
                   placeholder="您的姓名或候選人職稱" 
                   value={name}
                   onChange={e => setName(e.target.value)}
                   className="w-full bg-black/20 border border-white/10 rounded-3xl py-5 pl-14 pr-6 text-white font-bold outline-none focus:border-[#FF6B35] transition-all" 
                 />
               </div>
               <button 
                 type="submit" 
                 disabled={loading}
                 className="w-full py-5 bg-[#FF6B35] text-white rounded-3xl font-black text-lg italic flex items-center justify-center space-x-3 shadow-[0_15px_30px_-5px_rgba(255,107,53,0.3)] active:scale-95 transition-all"
               >
                  {loading ? <Loader2 className="animate-spin" size={24} /> : <><span>直接進入試用</span><ArrowRight size={20} /></>}
               </button>
            </form>
            <div className="flex items-center justify-center space-x-2 text-[10px] font-black text-green-500/60 uppercase">
               <ShieldCheck size={12} />
               <span>本地存儲模式 ‧ 即刻體驗</span>
            </div>
         </div>

         {/* 分隔線與正式帳號 */}
         <div className="space-y-6">
           <div className="flex items-center space-x-4 px-4 opacity-30">
              <div className="flex-1 h-px bg-white"></div>
              <span className="text-[10px] font-black text-white uppercase tracking-widest whitespace-nowrap">或使用正式帳號</span>
              <div className="flex-1 h-px bg-white"></div>
           </div>

           <div className="space-y-4">
              {popupBlocked && (
                <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-2xl flex flex-col space-y-3 text-left">
                   <div className="flex items-center space-x-2">
                     <AlertCircle size={18} className="text-red-500" />
                     <p className="text-xs font-bold text-red-200">彈窗被攔截</p>
                   </div>
                   <button 
                     onClick={handleRedirectLogin}
                     className="w-full py-2 bg-white/10 text-white rounded-xl text-[10px] font-black uppercase flex items-center justify-center space-x-2 border border-white/5"
                   >
                     <ExternalLink size={12} />
                     <span>使用重新導向模式</span>
                   </button>
                </div>
              )}

              <button 
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full py-4 border border-white/10 bg-white/5 rounded-3xl font-black text-xs text-white hover:bg-white/10 transition-all flex items-center justify-center space-x-3"
              >
                 <img src="https://www.google.com/favicon.ico" className="w-4 h-4" />
                 <span>使用 Google 登入</span>
              </button>

              <div className="relative group">
                <input 
                  type="email" 
                  placeholder="電子信箱連結登入"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-3xl py-4 pl-6 pr-12 text-xs text-white font-bold outline-none focus:border-white/30 transition-all" 
                />
                <button 
                  onClick={handleMagicLink}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  <Mail size={16} />
                </button>
              </div>

              <div className="flex items-center justify-center space-x-2 text-[#FF6B35]/60">
                 <AlertCircle size={12} />
                 <p className="text-[10px] font-bold">ℹ️ Google 登入需在正式部署環境使用</p>
              </div>
           </div>
         </div>

         <div className="pt-4 space-y-2 opacity-40">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 flex items-center justify-center">
              <Sparkles size={12} className="mr-2" />
              數據定策 ‧ 贏得選戰
            </p>
            <p className="text-[8px] font-bold text-gray-700 uppercase tracking-widest">Secure Cluster: Taiwan Election 2026</p>
         </div>
      </div>
    </div>
  );
};

export default Login;
