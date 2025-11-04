

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export enum LoadingState {
  IDLE,
  LOADING,
  SUCCESS,
  ERROR,
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  phone: string;
  pictureUrl: string; // Can be a URL or a data URI for local previews
}

// FIX: Added missing type definitions and removed conflicting global declaration.
export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export type VideoAspectRatio = '16:9' | '9:16';

export interface LiveSession {
  sendRealtimeInput: (input: unknown) => void;
  sendToolResponse: (response: unknown) => void;
  close: () => void;
}

export interface MaterialLog {
  id: string;
  item: string;
  quantity: number;
  cost: number;
}

export interface HourLog {
  id: string;
  date: string;
  hours: number;
  notes: string;
}

export interface WeeklyReport {
    id: string;
    date: string;
    summary: string;
    author: string;
}

export interface ToolLog {
    id: string;
    name: string;
    condition: 'Good' | 'Fair' | 'Needs Repair';
    notes: string;
}

export interface MaterialOrder {
    id: string;
    item: string;
    quantity: number;
    supplier: string;
    status: 'Ordered' | 'Shipped' | 'Delivered' | 'Pending';
}

export interface Job {
  id: string;
  title: string;
  client: string;
  status: 'In Progress' | 'To Do' | 'On Hold' | 'Completed';
  description?: string;
  location?: string;
  priority?: 'Low' | 'Medium' | 'High';
  estimates?: Estimate[];
  invoices?: Invoice[];
  materialsUsed?: MaterialLog[];
  hoursLogged?: HourLog[];
  weeklyReports?: WeeklyReport[];
  toolLog?: ToolLog[];
  materialOrders?: MaterialOrder[];
}

export interface Invoice {
  id: string;
  client: string;
  amount: number;
  dueDate: string;
  status: 'Sent' | 'Paid' | 'Overdue' | 'Draft';
}

export interface Estimate {
  id: string;
  client: string;
  amount: number;
  expiryDate: string;
  status: 'Sent' | 'Accepted' | 'Declined';
}

export interface Activity {
  id: number;
  user: string;
  action: string;
  timestamp: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Lost';
  source: string;
}

export interface SafetyIncident {
  id: string;
  date: string;
  jobId: string;
  jobTitle: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High';
  reportedBy: string;
}

export interface ToolboxTalk {
  id: string;
  topic: string;
  points: string[];
}
