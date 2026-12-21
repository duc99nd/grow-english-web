export type LanguageVariant = 'en-US' | 'en-GB';

export interface GrammarIssue {
  id: string;
  offset: number;
  length: number;
  text: string;
  category: 'grammar' | 'spelling' | 'punctuation' | 'style';
  ruleId: string;
  message: string;
  shortTitleVi: string;
  explanationVi: string;
  replacements: string[];
  lessonId?: string;
  severity: 'low' | 'medium' | 'high';
}

export interface GrammarStats {
  total: number;
  byCategory: {
    grammar: number;
    spelling: number;
    punctuation: number;
    style: number;
  };
}

export interface CheckTextResponse {
  stats: GrammarStats;
  issues: GrammarIssue[];
}

export interface CheckTextRequest {
  text: string;
  language?: LanguageVariant;
}
