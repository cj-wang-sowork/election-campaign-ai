
import { BrandDNA, CandidateProfile, Asset } from "../types";
import { MOCK_DNA } from "../constants";
import { firestoreService, auth } from "./firestoreService";

const DNA_HISTORY_KEY = 'win2026_dna_history';
const ACTIVE_DNA_ID_KEY = 'win2026_active_dna_id';
const ASSETS_KEY = 'win2026_assets';
const CANDIDATE_PROFILE_KEY = 'win2026_candidate_profile';
const POLLING_DATA_KEY = 'win2026_polling_data';
const TASKS_KEY = 'win2026_tasks';
const SOCIAL_ACCOUNTS_KEY = 'win2026_social_accounts';

const useCloud = () => navigator.onLine && firestoreService.isAvailable() && !!auth.currentUser;
const getUserId = () => auth.currentUser?.uid || 'guest';

export const dbService = {
  getDNAHistory: (): BrandDNA[] => {
    const userId = getUserId();
    const key = `${DNA_HISTORY_KEY}_${userId}`;
    const saved = localStorage.getItem(key);
    if (!saved) {
      const initial = [{ ...MOCK_DNA, id: `init_${userId}`, versionName: '初始戰略設定', userId }];
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(saved);
  },

  getDNA: (): BrandDNA => {
    const history = dbService.getDNAHistory();
    const userId = getUserId();
    const activeId = localStorage.getItem(`${ACTIVE_DNA_ID_KEY}_${userId}`);
    return history.find(d => d.id === activeId) || history[0];
  },

  setActiveDNA: (id: string) => {
    const userId = getUserId();
    localStorage.setItem(`${ACTIVE_DNA_ID_KEY}_${userId}`, id);
    window.dispatchEvent(new Event('dnaUpdated'));
  },

  saveDNA: (dna: BrandDNA) => {
    const userId = getUserId();
    const history = dbService.getDNAHistory();
    const index = history.findIndex(h => h.id === dna.id);
    const updatedDna = { ...dna, userId, lastUpdated: new Date().toLocaleString() };
    
    if (index >= 0) history[index] = updatedDna;
    else history.unshift(updatedDna);
    
    localStorage.setItem(`${DNA_HISTORY_KEY}_${userId}`, JSON.stringify(history));
    localStorage.setItem(`${ACTIVE_DNA_ID_KEY}_${userId}`, updatedDna.id);

    if (useCloud()) {
      firestoreService.saveDNA(updatedDna).catch(console.error);
    }

    window.dispatchEvent(new Event('dnaUpdated'));
    return updatedDna;
  },

  // Fix for: Property 'deleteDNA' does not exist on dbService
  deleteDNA: (id: string) => {
    const userId = getUserId();
    const history = dbService.getDNAHistory().filter(h => h.id !== id);
    localStorage.setItem(`${DNA_HISTORY_KEY}_${userId}`, JSON.stringify(history));
    
    const activeId = localStorage.getItem(`${ACTIVE_DNA_ID_KEY}_${userId}`);
    if (activeId === id) {
      localStorage.setItem(`${ACTIVE_DNA_ID_KEY}_${userId}`, history[0]?.id || '');
    }
    window.dispatchEvent(new Event('dnaUpdated'));
  },

  getCandidateProfile: (): CandidateProfile => {
    const userId = getUserId();
    const saved = localStorage.getItem(`${CANDIDATE_PROFILE_KEY}_${userId}`);
    if (!saved) {
      return {
        name: "王小明",
        education: "東海大學公共行政碩士",
        experience: "兩屆市議員",
        electionLevel: "市議員",
        district: "示範市 第一選區",
        party: '無黨籍',
        brandColor: "#FF6B35",
        slogan: "深耕巷弄，點亮家園",
        coreValues: ["交通安全", "教育平等"],
        districtProfile: { industries: [], issueRanking: [], competitors: [] },
        aiTone: { style: "親民專業", forbiddenWords: [], stanceOnKeyIssues: "" }
      };
    }
    return JSON.parse(saved);
  },

  saveCandidateProfile: (profile: CandidateProfile) => {
    const userId = getUserId();
    localStorage.setItem(`${CANDIDATE_PROFILE_KEY}_${userId}`, JSON.stringify(profile));
    
    if (useCloud()) {
      firestoreService.saveCandidate(profile).catch(console.error);
    }

    window.dispatchEvent(new Event('profileUpdated'));
    return profile;
  },

  getAssets: () => JSON.parse(localStorage.getItem(`${ASSETS_KEY}_${getUserId()}`) || '[]'),
  addAsset: (title: string, content: string, category: string) => {
    const userId = getUserId();
    const assets = dbService.getAssets();
    const newAsset: Asset = {
      id: `asset_${Date.now()}`,
      title,
      content,
      category: category as any,
      date: new Date().toLocaleDateString()
    };
    assets.unshift(newAsset);
    localStorage.setItem(`${ASSETS_KEY}_${userId}`, JSON.stringify(assets));
  },

  getIntel: () => {
    const saved = localStorage.getItem(`win2026_intel_${getUserId()}`);
    return saved ? JSON.parse(saved) : null;
  },

  saveIntel: (list: any[]) => {
    const data = { list, lastUpdated: new Date().toLocaleString() };
    localStorage.setItem(`win2026_intel_${getUserId()}`, JSON.stringify(data));
    return data;
  },

  // Fix for: Property 'getPollingData' and 'savePollingData' does not exist on dbService
  getPollingData: () => {
    const saved = localStorage.getItem(`${POLLING_DATA_KEY}_${getUserId()}`);
    return saved ? JSON.parse(saved) : null;
  },

  savePollingData: (data: any) => {
    localStorage.setItem(`${POLLING_DATA_KEY}_${getUserId()}`, JSON.stringify(data));
    return data;
  },

  // Fix for: Property 'getTasks' and 'setTask' does not exist on dbService
  getTasks: () => {
    const saved = localStorage.getItem(`${TASKS_KEY}_${getUserId()}`);
    return saved ? JSON.parse(saved) : {};
  },

  setTask: (id: string, status: string, result?: any) => {
    const tasks = dbService.getTasks();
    tasks[id] = { status, result, updatedAt: new Date().toISOString() };
    localStorage.setItem(`${TASKS_KEY}_${getUserId()}`, JSON.stringify(tasks));
  },

  // Fix for: Property 'getUserProfile' does not exist on dbService
  getUserProfile: () => {
    const userId = getUserId();
    const social = dbService.getSocialAccounts();
    return {
      name: social.googleInfo?.name || "候選人",
      role: "總部指揮官",
      level: "一級戰略官",
      email: social.googleInfo?.email || auth.currentUser?.email || "candidate@win2026.com"
    };
  },

  // Fix for: Property 'getSocialAccounts', 'saveGoogleAuth', and 'toggleSocial' does not exist on dbService
  getSocialAccounts: () => {
    const saved = localStorage.getItem(`${SOCIAL_ACCOUNTS_KEY}_${getUserId()}`);
    return saved ? JSON.parse(saved) : { google: false, fb: false, line: false };
  },

  saveGoogleAuth: (info: any) => {
    const accounts = dbService.getSocialAccounts();
    accounts.google = true;
    accounts.googleInfo = info;
    accounts.lastSync = new Date().toLocaleString();
    localStorage.setItem(`${SOCIAL_ACCOUNTS_KEY}_${getUserId()}`, JSON.stringify(accounts));
    window.dispatchEvent(new Event('socialUpdated'));
  },

  toggleSocial: (platform: string) => {
    const accounts = dbService.getSocialAccounts();
    accounts[platform] = !accounts[platform];
    if (platform === 'google' && !accounts.google) {
      delete accounts.googleInfo;
    }
    localStorage.setItem(`${SOCIAL_ACCOUNTS_KEY}_${getUserId()}`, JSON.stringify(accounts));
    window.dispatchEvent(new Event('socialUpdated'));
    return accounts;
  }
};
