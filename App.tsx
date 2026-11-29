import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import WarRoom from './pages/WarRoom';
import ContentLab from './pages/ContentLab';
import DNALab from './pages/DNALab';
import ScheduleManager from './pages/ScheduleManager';
import CandidateProfilePage from './pages/CandidateProfile';
import Login from './pages/Login';
import { BrandDNA } from './types';
import { dbService } from './services/dbService';
import { syncService } from './services/syncService';
import { authService } from './services/authService';
import { firestoreService } from './services/firestoreService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dna, setDna] = useState<BrandDNA>(dbService.getDNA());
  const [deploymentTopic, setDeploymentTopic] = useState<string>('');

  useEffect(() => {
    // 監聽 登入狀態 (包含本地訪客與 Firebase 使用者)
    const unsubscribe = authService.onAuthChange(async (user) => {
      setCurrentUser(user);
      if (user && !user.isGuest) {
        // 真實使用者登入後處理雲端同步
        const pendingName = localStorage.getItem('pendingDisplayName');
        await firestoreService.ensureUserDoc(user.uid, {
          email: user.email,
          displayName: pendingName || user.displayName || '候選人',
          photoURL: user.photoURL
        });
        localStorage.removeItem('pendingDisplayName');
        
        // 啟動離線同步
        syncService.init();
      }
      setAuthLoading(false);
    });

    const handleUpdate = () => {
      setDna(dbService.getDNA());
      // 當 DNA 更新時，如果使用者是訪客，也確保介面同步
      const user = authService.getCurrentUser();
      if (user) setCurrentUser(user);
    };
    
    window.addEventListener('dnaUpdated', handleUpdate);
    return () => {
      unsubscribe();
      window.removeEventListener('dnaUpdated', handleUpdate);
    };
  }, []);

  const handleSetDna = (newDna: BrandDNA) => {
    const saved = dbService.saveDNA(newDna);
    setDna(saved);
  };

  const handleStartDeployment = (topic: string) => {
    setDeploymentTopic(topic);
    setActiveTab('content');
  };

  if (authLoading) {
    return (
      <div className="fixed inset-0 bg-[#0A0A0A] flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-[#FF6B35] mb-4" size={48} />
        <p className="text-xs font-black text-gray-500 uppercase tracking-widest">系統安全載入中...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onLogin={() => {}} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard dna={dna} setActiveTab={setActiveTab} onDeploy={handleStartDeployment} />;
      case 'dna': return <DNALab dna={dna} setDna={handleSetDna} setActiveTab={setActiveTab} />;
      case 'warroom': return <WarRoom dna={dna} />;
      case 'content': return <ContentLab dna={dna} prefilledTopic={deploymentTopic} />;
      case 'schedule': return <ScheduleManager dna={dna} onDeploy={handleStartDeployment} />;
      case 'profile': return <CandidateProfilePage />;
      default: return <Dashboard dna={dna} setActiveTab={setActiveTab} onDeploy={handleStartDeployment} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} dna={dna}>
      {renderContent()}
    </Layout>
  );
};

// 輔助 Loading 組件
const Loader2 = ({ size, className }: { size: number, className: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

export default App;
