export enum OXMode {
  MEMORY = "Memory Mode",
  PLANNING = "Planning Mode",
  REASONING = "Reasoning Mode",
  SIMULATION = "Simulation Mode",
  DIGITAL_TWIN = "Digital Twin Mode",
  EXAM_SUCCESS = "Exam Success Mode",
  STRATEGIC_GROWTH = "Strategic Growth Mode",
  OPTIMIZATION = "Optimization Mode",
  GENERAL = "General Assistant"
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  attachments?: Attachment[];
}

export interface Attachment {
  mimeType: string;
  data: string; // Base64
  name?: string;
}

export interface ChatState {
  messages: Message[];
  isThinking: boolean;
  currentMode: OXMode;
}