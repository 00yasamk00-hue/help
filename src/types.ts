export type TriageCategory =
  | 'امتحانات وثانوية عامة'
  | 'تصديق وشهادات'
  | 'تسجيل ونقل طلبة'
  | 'تعليم إلكتروني/بديل'
  | 'شؤون موظفين ومعلمين'
  | 'شكاوى ومقترحات'
  | 'عام / خارج النطاق';

export type AssistantStatus =
  | 'grounded_answer'
  | 'needs_clarification'
  | 'missing_info'
  | 'escalation'
  | 'guardrail_refusal';

export interface KnowledgeRecord {
  id: string;
  refNumber: string;
  title: string;
  category: Exclude<TriageCategory, 'عام / خارج النطاق'>;
  updatedAt: string;
  officialUrl?: string;
  content: string;
  active: boolean;
}

export interface PortalSettings {
  officialPortalUrl: string;
  complaintsPortalUrl: string;
  elearningPortalUrl: string;
}

export interface EscalationSummary {
  department: string;
  subject: string;
  points: string[];
  officialUrl?: string;
}

export interface AssistantMeta {
  category: TriageCategory;
  status: AssistantStatus;
  sourcesUsed: string[];
  suggestedFollowUps?: string[];
  escalationSummary?: EscalationSummary | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  meta?: AssistantMeta;
  isError?: boolean;
}

export interface ChatRequestPayload {
  messages: Array<{ role: 'user' | 'assistant'; text: string }>;
  knowledgeRecords: KnowledgeRecord[];
  portalSettings: PortalSettings;
}

export interface ChatApiResponse {
  reply: string;
  category: TriageCategory;
  status: AssistantStatus;
  sourcesUsed: string[];
  suggestedFollowUps?: string[];
  escalationSummary?: EscalationSummary | null;
}
