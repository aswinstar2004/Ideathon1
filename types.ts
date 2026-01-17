

export enum Page {
  Home = 'Home',
  Scan = 'Scan',
  Analysis = 'Analysis',
  MyBites = 'My Bites',
  BiteDetail = 'Bite Detail',
  Emergency = 'Emergency',
  More = 'More',
}

export enum RiskLevel {
  Mild = 'Mild',
  Moderate = 'Moderate',
  High = 'High',
}

export interface AnalysisResult {
  identifiedInsect: string;
  riskLevel: RiskLevel;
  riskExplanation: string;
  firstAidSteps: string[];
  homeRemedies: string;
  emergencyInfo: string;
}

export interface SymptomLog {
  date: string;
  pain: number; // Scale of 1-10
  swelling: boolean;
  redness: boolean;
  fever: boolean;
  notes: string;
}

export interface Bite {
  id: string;
  date: string;
  photo: string; // base64 string
  location: string;
  initialSymptoms: string;
  analysisResult: AnalysisResult;
  symptomLogs: SymptomLog[];
}

export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

export interface User {
  patientId: string;
  name: string;
  email: string;
}
