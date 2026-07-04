import { Injectable } from '@angular/core';
import { Ticket, TicketStatus, TicketCategory, PriorityLevel, ImpactLevel, UrgencyLevel, Comment, Attachment, User } from '../models/types';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private readonly STORAGE_KEY = 'service_desk_tickets';
  private ticketsSubject = new BehaviorSubject<Ticket[]>([]);
  public tickets$: Observable<Ticket[]> = this.ticketsSubject.asObservable();

  constructor(private authService: AuthService) {
    this.loadTickets();
  }

  private loadTickets(): void {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    let list: Ticket[] = [];
    if (saved) {
      try {
        list = JSON.parse(saved);
      } catch (e) {
        list = [];
      }
    }

    if (list.length === 0) {
      list = this.getSeedTickets();
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list));
    }
    this.ticketsSubject.next(list);
  }

  private saveTickets(tickets: Ticket[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(tickets));
    this.ticketsSubject.next(tickets);
  }

  private getSeedTickets(): Ticket[] {
    return [
      {
        id: 'TK-1001',
        title: 'Error de conexión en base de datos de producción',
        description: 'No se puede establecer conexión con la base de datos de producción desde el cliente web. Lanza un timeout.',
        status: 'Abierto',
        category: 'Redes',
        priority: 'Alta',
        impact: 'Alto',
        urgency: 'Alta',
        creator: 'colaborador1',
        creatorName: 'Juan Pérez (Colaborador)',
        assignee: 'rodrigo.andrade',
        assigneeName: 'Rodrigo Andrade',
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        comments: [
          {
            id: 'c1',
            author: 'Rodrigo Andrade',
            role: 'Técnico',
            content: 'He verificado la conectividad y parece ser un bloqueo en el puerto 5432 del firewall corporativo.',
            createdAt: new Date(Date.now() - 3600000 * 23).toISOString(),
            isPrivate: true
          }
        ],
        attachments: []
      },
      {
        id: 'TK-1002',
        title: 'Reemplazo de teclado dañado',
        description: 'La tecla "Enter" del portátil corporativo no funciona correctamente y dificulta el trabajo diario.',
        status: 'En Progreso',
        category: 'Hardware',
        priority: 'Baja',
        impact: 'Bajo',
        urgency: 'Baja',
        creator: 'colaborador2',
        creatorName: 'María López (Colaborador)',
        assignee: 'josue.cevallos',
        assigneeName: 'Josue Cevallos',
        createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
        comments: [],
        attachments: []
      },
      {
        id: 'TK-1003',
        title: 'Instalación de licencia de IntelliJ IDEA',
        description: 'Solicito la renovación y activación de la licencia corporativa para el desarrollo de microservicios.',
        status: 'Resuelto',
        category: 'Software',
        priority: 'Media',
        impact: 'Medio',
        urgency: 'Media',
        creator: 'colaborador1',
        creatorName: 'Juan Pérez (Colaborador)',
        assignee: 'esteban.galindo',
        assigneeName: 'Esteban Galindo',
        createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
        comments: [
          {
            id: 'c2',
            author: 'Esteban Galindo',
            role: 'Técnico',
            content: 'Licencia renovada y enviada al correo del colaborador.',
            createdAt: new Date(Date.now() - 3600000 * 70).toISOString(),
            isPrivate: false
          }
        ],
        attachments: []
      }
    ];
  }

  // Calculate priority based on Impact & Urgency
  public calculatePriority(impact: ImpactLevel, urgency: UrgencyLevel): PriorityLevel {
    if (impact === 'Alto' && urgency === 'Alta') return 'Alta';
    if (impact === 'Alto' && urgency === 'Media') return 'Alta';
    if (impact === 'Alto' && urgency === 'Baja') return 'Media';

    if (impact === 'Medio' && urgency === 'Alta') return 'Alta';
    if (impact === 'Medio' && urgency === 'Media') return 'Media';
    if (impact === 'Medio' && urgency === 'Baja') return 'Baja';

    if (impact === 'Bajo' && urgency === 'Alta') return 'Media';
    if (impact === 'Bajo' && urgency === 'Media') return 'Baja';
    return 'Baja';
  }

  // Create Ticket
  public createTicket(title: string, description: string, impact: ImpactLevel, urgency: UrgencyLevel, attachments: Attachment[] = []): Ticket {
    const user = this.authService.currentUserValue;
    if (!user) throw new Error('Debe iniciar sesión para crear un ticket');

    const tickets = this.ticketsSubject.value;
    const nextId = tickets.length > 0 
      ? 'TK-' + (Math.max(...tickets.map(t => parseInt(t.id.replace('TK-', '')))) + 1)
      : 'TK-1001';

    const priority = this.calculatePriority(impact, urgency);

    const newTicket: Ticket = {
      id: nextId,
      title,
      description,
      status: 'Abierto',
      priority,
      impact,
      urgency,
      creator: user.username,
      creatorName: user.fullName,
      createdAt: new Date().toISOString(),
      comments: [],
      attachments
    };

    const updated = [newTicket, ...tickets];
    this.saveTickets(updated);
    return newTicket;
  }

  // Update Status with validation
  public updateTicketStatus(ticketId: string, targetStatus: TicketStatus): { success: boolean; error?: string } {
    const tickets = this.ticketsSubject.value;
    const ticketIdx = tickets.findIndex(t => t.id === ticketId);
    if (ticketIdx === -1) return { success: false, error: 'Ticket no encontrado' };

    const ticket = tickets[ticketIdx];

    // Business Rule (US 3.1): Enforce transition through Resuelto before closing
    if (targetStatus === 'Cerrado' && ticket.status !== 'Resuelto') {
      return { 
        success: false, 
        error: 'No se puede cerrar un ticket que no está en el estado "Resuelto". Por favor, resuelva el ticket primero.' 
      };
    }

    const updatedTicket = { ...ticket, status: targetStatus };
    const updatedList = [...tickets];
    updatedList[ticketIdx] = updatedTicket;
    this.saveTickets(updatedList);

    return { success: true };
  }

  // Update Triage properties (Category, Assignee, Priority etc)
  public updateTicketTriage(ticketId: string, data: Partial<Ticket>): { success: boolean; error?: string } {
    const tickets = this.ticketsSubject.value;
    const ticketIdx = tickets.findIndex(t => t.id === ticketId);
    if (ticketIdx === -1) return { success: false, error: 'Ticket no encontrado' };

    const ticket = tickets[ticketIdx];
    
    // Auto re-calculate priority if impact or urgency changed
    let priority = ticket.priority;
    if (data.impact || data.urgency) {
      const imp = data.impact || ticket.impact;
      const urg = data.urgency || ticket.urgency;
      priority = this.calculatePriority(imp, urg);
    }

    const updatedTicket = {
      ...ticket,
      ...data,
      priority
    };

    const updatedList = [...tickets];
    updatedList[ticketIdx] = updatedTicket;
    this.saveTickets(updatedList);

    return { success: true };
  }

  // Add Comment (Internal note option)
  public addComment(ticketId: string, content: string, isPrivate: boolean): void {
    const user = this.authService.currentUserValue;
    if (!user) throw new Error('Debe iniciar sesión para comentar');

    const tickets = this.ticketsSubject.value;
    const ticketIdx = tickets.findIndex(t => t.id === ticketId);
    if (ticketIdx === -1) return;

    const ticket = tickets[ticketIdx];
    const newComment: Comment = {
      id: 'c-' + Math.random().toString(36).substr(2, 9),
      author: user.fullName,
      role: user.role,
      content,
      createdAt: new Date().toISOString(),
      isPrivate
    };

    const updatedTicket = {
      ...ticket,
      comments: [...ticket.comments, newComment]
    };

    const updatedList = [...tickets];
    updatedList[ticketIdx] = updatedTicket;
    this.saveTickets(updatedList);
  }
}
