export type UserRole = 'Colaborador' | 'Técnico' | 'Service Request Manager' | 'Service Delivery Manager' | 'Responsable de Calidad';

export interface User {
  username: string;
  fullName: string;
  role: UserRole;
  avatarColor: string;
}

export type TicketStatus = 'Abierto' | 'En Progreso' | 'Resuelto' | 'Cerrado';
export type TicketCategory = 'Hardware' | 'Software' | 'Redes';
export type PriorityLevel = 'Baja' | 'Media' | 'Alta';
export type ImpactLevel = 'Bajo' | 'Medio' | 'Alto';
export type UrgencyLevel = 'Baja' | 'Media' | 'Alta';

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export interface Comment {
  id: string;
  author: string;
  role: UserRole;
  content: string;
  createdAt: string;
  isPrivate: boolean;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  category?: TicketCategory;
  priority: PriorityLevel;
  impact: ImpactLevel;
  urgency: UrgencyLevel;
  creator: string; // username
  creatorName: string; // full name
  assignee?: string; // username
  assigneeName?: string; // full name
  createdAt: string;
  comments: Comment[];
  attachments: Attachment[];
}
