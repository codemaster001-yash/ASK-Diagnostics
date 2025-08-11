export interface GeminiAction {
  type: 'question' | 'test' | 'information' | 'conclusion';
  label: string;
  options?: string[];
  instructions?: string;
}

export interface GeminiResponse {
  current_hypothesis: string;
  explanation: string;
  required_actions: GeminiAction[];
}

export interface HistoryItem {
  role: 'user' | 'model';
  content: string | GeminiResponse;
  timestamp: string;
}

export interface Session {
  id: number;
  domain: string;
  initialProblem: string;
  history: HistoryItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ExploreResponse {
  guiding_statement: string;
  suggested_questions: string[];
}

export interface AnswerResponse {
  answer: string;
}

export enum AppState {
  Home,
  Diagnostic,
  Explore,
}