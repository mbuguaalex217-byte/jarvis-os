export type Role = "USER" | "ADMIN";

export interface ChatMessageDTO {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
}

export interface CalendarEventDTO {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string | null;
  location: string | null;
  notes: string | null;
}

export interface DocumentDTO {
  id: string;
  title: string;
  content: string;
  kind: string;
  createdAt: string;
}

export interface EmailDTO {
  id: string;
  sender: string;
  subject: string;
  snippet: string;
  receivedAt: string;
}

export interface AdminUserDTO {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  createdAt: string;
}

export interface AnalyticsSummaryDTO {
  totalUsers: number;
  totalConversations: number;
  totalMessages: number;
  totalDocuments: number;
  messagesByDay: { date: string; count: number }[];
}
