
export interface BrandDNA {
  id: string;
  versionName: string;
  candidateName: string;
  party: string;
  personality: string;
  competitiveEdge: string;
  targetVoters: string;
  coreMessage: string;
  slogan: string;
  district: string;
  electionLevel: string;
  visualDNA?: string;
  strategicTriangle?: {
    voterPainPoints: string;
    competitorWeakness: string;
    candidateStrengths: string;
  };
  lastUpdated?: string;
}

export interface CandidateProfile {
  name: string;
  education: string;
  experience: string;
  electionLevel: '市議員' | '縣市長' | '直轄市長' | '其他';
  district: string;
  party: string;
  brandColor: string;
  slogan: string;
  coreValues: string[];
  districtProfile: {
    industries: string[];
    issueRanking: string[];
    competitors: string[];
  };
  aiTone: {
    style: string;
    forbiddenWords: string[];
    stanceOnKeyIssues: string;
  };
}

export interface Asset {
  id: string;
  title: string;
  content: string;
  category: 'inspiration' | 'speech' | 'strategy';
  date: string;
}
