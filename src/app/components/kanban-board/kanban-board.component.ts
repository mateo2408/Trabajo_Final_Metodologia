import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../services/ticket.service';
import { AuthService } from '../../services/auth.service';
import { Ticket, TicketStatus, TicketCategory, PriorityLevel, ImpactLevel, UrgencyLevel, User } from '../../models/types';

interface Toast {
  message: string;
  type: 'info' | 'success' | 'warning';
}

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="kanban-container">
      <!-- TOAST NOTIFICATION -->
      @if (toast) {
        <div class="toast-notification" [ngClass]="'toast-' + toast.type">
          <div class="toast-icon">⚡</div>
          <div class="toast-body">{{ toast.message }}</div>
          <button class="toast-close" (click)="clearToast()">&times;</button>
        </div>
      }

      <!-- KANBAN BOARD HEADER -->
      <div class="kanban-header glass-panel">
        <div>
          <h1>Tablero Kanban de Mesa de Servicios</h1>
          <p class="subtitle">Roles autorizados: Gestión de Incidentes y Requerimientos TI</p>
        </div>
        <div class="team-quick-view">
          <span class="label">Operando como:</span>
          <div class="active-badge">
            <span class="avatar-dot" [style.background-color]="currentUser?.avatarColor"></span>
            <strong>{{ currentUser?.fullName }}</strong> ({{ currentUser?.role }})
          </div>
        </div>
      </div>

      <!-- KANBAN COLUMNS -->
      <div class="board-columns">
        <!-- ABIERTO COLUMN -->
        <div class="column glass-panel">
          <div class="column-header">
            <h3>Abierto</h3>
            <span class="count">{{ getTicketsByStatus('Abierto').length }}</span>
          </div>
          <div class="card-list">
            @for (ticket of getTicketsByStatus('Abierto'); track ticket.id) {
              <div class="ticket-card" (click)="openDetail(ticket)">
                <div class="card-top">
                  <span class="ticket-id">{{ ticket.id }}</span>
                  <span class="badge" [ngClass]="'badge-' + ticket.priority.toLowerCase()">
                    {{ ticket.priority }}
                  </span>
                </div>
                <h4 class="card-title">{{ ticket.title }}</h4>
                <div class="card-meta">
                  <span class="category-tag" *ngIf="ticket.category">{{ ticket.category }}</span>
                  <span class="category-tag unassigned" *ngIf="!ticket.category">Sin Clasificar</span>
                </div>
                <div class="card-footer">
                  <span class="date">{{ ticket.createdAt | date:'dd/MM' }}</span>
                  <div class="assignee-avatar" 
                    [style.background-color]="ticket.assignee ? '#16a34a' : '#71717a'"
                    [title]="ticket.assigneeName || 'Sin asignar'">
                    {{ getInitials(ticket.assigneeName || 'S A') }}
                  </div>
                </div>
                <!-- Action to progress -->
                <div class="quick-actions" (click)="$event.stopPropagation()">
                  <button class="btn-action" (click)="moveTicket(ticket.id, 'En Progreso')">Atender &rarr;</button>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- EN PROGRESO COLUMN -->
        <div class="column glass-panel">
          <div class="column-header">
            <h3>En Progreso</h3>
            <span class="count">{{ getTicketsByStatus('En Progreso').length }}</span>
          </div>
          <div class="card-list">
            @for (ticket of getTicketsByStatus('En Progreso'); track ticket.id) {
              <div class="ticket-card" (click)="openDetail(ticket)">
                <div class="card-top">
                  <span class="ticket-id">{{ ticket.id }}</span>
                  <span class="badge" [ngClass]="'badge-' + ticket.priority.toLowerCase()">
                    {{ ticket.priority }}
                  </span>
                </div>
                <h4 class="card-title">{{ ticket.title }}</h4>
                <div class="card-meta">
                  <span class="category-tag" *ngIf="ticket.category">{{ ticket.category }}</span>
                  <span class="category-tag unassigned" *ngIf="!ticket.category">Sin Clasificar</span>
                </div>
                <div class="card-footer">
                  <span class="date">{{ ticket.createdAt | date:'dd/MM' }}</span>
                  <div class="assignee-avatar" 
                    [style.background-color]="ticket.assignee ? '#16a34a' : '#71717a'"
                    [title]="ticket.assigneeName || 'Sin asignar'">
                    {{ getInitials(ticket.assigneeName || 'S A') }}
                  </div>
                </div>
                <!-- Quick actions to progress/regress -->
                <div class="quick-actions" (click)="$event.stopPropagation()">
                  <button class="btn-action secondary" (click)="moveTicket(ticket.id, 'Abierto')">&larr; Volver</button>
                  <button class="btn-action" (click)="moveTicket(ticket.id, 'Resuelto')">Resolver &rarr;</button>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- RESUELTO COLUMN -->
        <div class="column glass-panel">
          <div class="column-header">
            <h3>Resuelto</h3>
            <span class="count">{{ getTicketsByStatus('Resuelto').length }}</span>
          </div>
          <div class="card-list">
            @for (ticket of getTicketsByStatus('Resuelto'); track ticket.id) {
              <div class="ticket-card" (click)="openDetail(ticket)">
                <div class="card-top">
                  <span class="ticket-id">{{ ticket.id }}</span>
                  <span class="badge" [ngClass]="'badge-' + ticket.priority.toLowerCase()">
                    {{ ticket.priority }}
                  </span>
                </div>
                <h4 class="card-title">{{ ticket.title }}</h4>
                <div class="card-meta">
                  <span class="category-tag" *ngIf="ticket.category">{{ ticket.category }}</span>
                </div>
                <div class="card-footer">
                  <span class="date">{{ ticket.createdAt | date:'dd/MM' }}</span>
                  <div class="assignee-avatar" 
                    [style.background-color]="ticket.assignee ? '#16a34a' : '#71717a'"
                    [title]="ticket.assigneeName || 'Sin asignar'">
                    {{ getInitials(ticket.assigneeName || 'S A') }}
                  </div>
                </div>
                <!-- Actions -->
                <div class="quick-actions" (click)="$event.stopPropagation()">
                  <button class="btn-action secondary" (click)="moveTicket(ticket.id, 'En Progreso')">&larr; Progreso</button>
                  <button class="btn-action success" (click)="moveTicket(ticket.id, 'Cerrado')">Cerrar &rarr;</button>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- CERRADO COLUMN -->
        <div class="column glass-panel">
          <div class="column-header">
            <h3>Cerrado</h3>
            <span class="count">{{ getTicketsByStatus('Cerrado').length }}</span>
          </div>
          <div class="card-list">
            @for (ticket of getTicketsByStatus('Cerrado'); track ticket.id) {
              <div class="ticket-card closed-card" (click)="openDetail(ticket)">
                <div class="card-top">
                  <span class="ticket-id">{{ ticket.id }}</span>
                  <span class="badge badge-cerrado">CERRADO</span>
                </div>
                <h4 class="card-title">{{ ticket.title }}</h4>
                <div class="card-meta">
                  <span class="category-tag" *ngIf="ticket.category">{{ ticket.category }}</span>
                </div>
                <div class="card-footer">
                  <span class="date">{{ ticket.createdAt | date:'dd/MM' }}</span>
                  <div class="assignee-avatar" [style.background-color]="'#71717a'">
                    {{ getInitials(ticket.assigneeName || 'S A') }}
                  </div>
                </div>
                <!-- Action to reopen -->
                <div class="quick-actions" (click)="$event.stopPropagation()">
                  <button class="btn-action secondary" (click)="moveTicket(ticket.id, 'Resuelto')">&larr; Reabrir</button>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>

    <!-- DETAILS & EDIT MODAL -->
    @if (selectedTicket) {
      <div class="modal-overlay" (click)="closeDetail()">
        <div class="modal-content detail-modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Gestión e Inspección Técnica #{{ selectedTicket.id }}</h3>
            <button class="close-btn" (click)="closeDetail()">&times;</button>
          </div>
          <div class="modal-body scrollable-body">
            <div class="detail-grid">
              
              <!-- LEFT AREA -->
              <div class="main-info">
                <h4>{{ selectedTicket.title }}</h4>
                <p class="creation-date">
                  Reportado por: <strong>{{ selectedTicket.creatorName }}</strong> el {{ selectedTicket.createdAt | date:'dd/MM/yyyy HH:mm' }}
                </p>

                <!-- Description -->
                <div class="description-box">
                  <h5>Reporte del Colaborador</h5>
                  <p>{{ selectedTicket.description }}</p>
                </div>

                <!-- Attachments -->
                @if (selectedTicket.attachments.length > 0) {
                  <div class="attachments-section">
                    <h5>Archivos Adjuntos</h5>
                    <div class="preview-grid">
                      @for (file of selectedTicket.attachments; track file.id) {
                        <div class="preview-card">
                          @if (file.type.startsWith('image/')) {
                            <img [src]="file.dataUrl" alt="Vista previa" class="preview-img">
                          } @else {
                            <div class="pdf-icon">PDF</div>
                          }
                          <div class="preview-info">
                            <span class="file-name" [title]="file.name">{{ file.name }}</span>
                            <a [href]="file.dataUrl" [download]="file.name" class="download-link">Descargar</a>
                          </div>
                        </div>
                      }
                    </div>
                  </div>
                }

                <!-- COMMENTS (INCLUDES PRIVATE NOTES) -->
                <div class="comments-section">
                  <h5>Historial de Comentarios & Notas Internas</h5>
                  
                  <div class="comments-list">
                    @for (comment of selectedTicket.comments; track comment.id) {
                      <div class="comment-card" [class.private-comment]="comment.isPrivate">
                        <div class="comment-header">
                          <span class="comment-author">
                            {{ comment.author }} ({{ comment.role }})
                            @if (comment.isPrivate) {
                              <span class="private-badge">Nota Privada</span>
                            }
                          </span>
                          <span class="comment-date">{{ comment.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                        </div>
                        <p class="comment-text">{{ comment.content }}</p>
                      </div>
                    } @empty {
                      <p class="no-comments">No hay comentarios ni notas registradas.</p>
                    }
                  </div>

                  <!-- ADD COMMENT / PRIVATE NOTE -->
                  <div class="add-comment-box">
                    <textarea 
                      [(ngModel)]="newCommentText" 
                      placeholder="Escriba comentarios para el usuario o notas de resolución..." 
                      rows="2"></textarea>
                    
                    <div class="comment-options mt-2">
                      <label class="checkbox-label">
                        <input type="checkbox" [(ngModel)]="newCommentIsPrivate">
                        Marcar como Nota Privada (Oculta para el Colaborador)
                      </label>
                      <button 
                        class="btn btn-primary btn-sm" 
                        [disabled]="!newCommentText.trim()" 
                        (click)="submitComment()">
                        Guardar Comentario
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- RIGHT TRIAGE SIDEBAR -->
              <div class="detail-sidebar">
                <div class="sidebar-item">
                  <label>Estado del Flujo</label>
                  <select 
                    [ngModel]="selectedTicket.status" 
                    (ngModelChange)="moveTicket(selectedTicket.id, $event)">
                    <option value="Abierto">Abierto</option>
                    <option value="En Progreso">En Progreso</option>
                    <option value="Resuelto">Resuelto</option>
                    <option value="Cerrado">Cerrado</option>
                  </select>
                </div>

                <div class="sidebar-item">
                  <label>Categorización</label>
                  <select 
                    [ngModel]="selectedTicket.category || ''" 
                    (ngModelChange)="updateCategory($event)">
                    <option value="">-- Sin Clasificar --</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Software">Software</option>
                    <option value="Redes">Redes</option>
                  </select>
                </div>

                <div class="sidebar-item">
                  <label>Técnico Asignado</label>
                  <select 
                    [ngModel]="selectedTicket.assignee || ''" 
                    (ngModelChange)="updateAssignee($event)">
                    <option value="">-- Sin Asignar --</option>
                    @for (tech of technicians; track tech.username) {
                      <option [value]="tech.username">{{ tech.fullName }}</option>
                    }
                  </select>
                </div>

                <!-- PRIORITY MATRIX PANEL -->
                <div class="triage-matrix-box">
                  <h5>Matriz de Priorización</h5>
                  <div class="sidebar-item mt-2">
                    <label>Impacto</label>
                    <select 
                      [ngModel]="selectedTicket.impact" 
                      (ngModelChange)="updateImpact($event)">
                      <option value="Bajo">Bajo (Usuario)</option>
                      <option value="Medio">Medio (Departamento)</option>
                      <option value="Alto">Alto (Empresa)</option>
                    </select>
                  </div>
                  
                  <div class="sidebar-item mt-2">
                    <label>Urgencia</label>
                    <select 
                      [ngModel]="selectedTicket.urgency" 
                      (ngModelChange)="updateUrgency($event)">
                      <option value="Baja">Baja</option>
                      <option value="Media">Media</option>
                      <option value="Alta">Alta</option>
                    </select>
                  </div>

                  <div class="priority-result-display mt-3">
                    <span class="label">Prioridad Resultante</span>
                    <span class="badge" [ngClass]="'badge-' + selectedTicket.priority.toLowerCase()">
                      {{ selectedTicket.priority }}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .kanban-container {
      padding: 30px;
      display: flex;
      flex-direction: column;
      gap: 30px;
      position: relative;
    }
    .kanban-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 30px;
    }
    .subtitle {
      color: var(--text-secondary);
      font-size: 14px;
      margin-top: 4px;
    }
    .team-quick-view {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
    }
    .team-quick-view .label {
      font-size: 11px;
      color: var(--text-muted);
      text-transform: uppercase;
    }
    .active-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-color);
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 14px;
    }
    .avatar-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
    .board-columns {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      align-items: start;
    }
    .column {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      background: rgba(24, 24, 27, 0.4);
      min-height: 500px;
    }
    .column-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 12px;
    }
    .column-header h3 {
      font-size: 16px;
    }
    .column-header .count {
      background: rgba(255, 255, 255, 0.08);
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }
    .card-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .ticket-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 16px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: var(--transition-smooth);
    }
    .ticket-card:hover {
      transform: translateY(-2px);
      border-color: var(--color-primary-hover);
      background: rgba(99, 102, 241, 0.03);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    }
    .closed-card {
      opacity: 0.7;
    }
    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .ticket-id {
      font-size: 12px;
      font-weight: 700;
      color: var(--text-secondary);
    }
    .card-title {
      font-size: 15px;
      font-weight: 500;
      line-height: 1.4;
    }
    .category-tag {
      font-size: 11px;
      background: rgba(255,255,255,0.06);
      border: 1px solid var(--border-color);
      padding: 2px 8px;
      border-radius: 4px;
      color: var(--text-secondary);
    }
    .category-tag.unassigned {
      color: var(--text-muted);
      border-style: dashed;
    }
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 4px;
    }
    .card-footer .date {
      font-size: 12px;
      color: var(--text-muted);
    }
    .assignee-avatar {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 9px;
    }
    .quick-actions {
      display: flex;
      gap: 8px;
      border-top: 1px solid rgba(255,255,255,0.05);
      padding-top: 10px;
      margin-top: 4px;
    }
    .btn-action {
      flex: 1;
      padding: 4px 8px;
      background: var(--color-primary-glow);
      color: var(--color-primary);
      border: 1px solid rgba(99, 102, 241, 0.2);
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: var(--transition-smooth);
    }
    .btn-action:hover {
      background: var(--color-primary);
      color: white;
    }
    .btn-action.secondary {
      background: transparent;
      border-color: var(--border-color);
      color: var(--text-secondary);
    }
    .btn-action.secondary:hover {
      background: rgba(255,255,255,0.05);
    }
    .btn-action.success {
      background: rgba(16, 185, 129, 0.1);
      color: var(--color-success);
      border-color: rgba(16, 185, 129, 0.2);
    }
    .btn-action.success:hover {
      background: var(--color-success);
      color: white;
    }
    .detail-modal {
      max-width: 900px;
    }
    .scrollable-body {
      max-height: 75vh;
      overflow-y: auto;
    }
    .detail-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 24px;
    }
    .creation-date {
      font-size: 13px;
      color: var(--text-muted);
      margin-top: 4px;
      margin-bottom: 20px;
    }
    .description-box {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-color);
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 24px;
    }
    .description-box h5, .attachments-section h5, .comments-section h5 {
      font-size: 13px;
      text-transform: uppercase;
      color: var(--text-secondary);
      margin-bottom: 10px;
      letter-spacing: 0.05em;
    }
    .description-box p {
      font-size: 15px;
      line-height: 1.6;
    }
    .attachments-section {
      margin-bottom: 24px;
    }
    .preview-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
      gap: 12px;
    }
    .preview-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .preview-img {
      height: 90px;
      object-fit: cover;
    }
    .pdf-icon {
      height: 90px;
      background: #f43f5e;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 20px;
    }
    .preview-info {
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .preview-info .file-name {
      font-size: 11px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .download-link {
      font-size: 11px;
      color: var(--color-primary);
      text-decoration: none;
    }
    .comments-section {
      margin-top: 24px;
    }
    .comments-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 16px;
    }
    .comment-card {
      background: rgba(255, 255, 255, 0.01);
      border: 1px solid var(--border-color);
      padding: 12px 16px;
      border-radius: 8px;
    }
    .comment-card.private-comment {
      border-color: rgba(245, 158, 11, 0.3);
      background: rgba(245, 158, 11, 0.03);
    }
    .comment-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
      font-size: 12px;
    }
    .comment-author {
      font-weight: 600;
      color: var(--color-primary);
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .private-badge {
      background: var(--color-warning-bg);
      color: var(--color-warning);
      border: 1px solid rgba(245, 158, 11, 0.2);
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 9px;
      text-transform: uppercase;
      font-weight: 700;
    }
    .comment-date {
      color: var(--text-muted);
    }
    .comment-text {
      font-size: 14px;
      line-height: 1.5;
    }
    .no-comments {
      font-size: 13px;
      color: var(--text-muted);
      text-align: center;
      padding: 12px;
    }
    .add-comment-box {
      margin-top: 15px;
    }
    .comment-options {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .checkbox-label {
      font-size: 13px;
      color: var(--text-secondary);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      margin-bottom: 0;
    }
    .checkbox-label input {
      width: auto;
    }
    .detail-sidebar {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      align-self: start;
    }
    .sidebar-item {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .triage-matrix-box {
      border-top: 1px solid var(--border-color);
      padding-top: 16px;
      margin-top: 10px;
    }
    .triage-matrix-box h5 {
      font-size: 12px;
      text-transform: uppercase;
      color: var(--text-secondary);
    }
    .priority-result-display {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px;
      background: rgba(255, 255, 255, 0.03);
      border-radius: 6px;
      border: 1px dashed var(--border-color);
    }
    .priority-result-display .label {
      font-size: 13px;
      color: var(--text-secondary);
    }
    /* TOAST NOTIFICATION STYLING */
    .toast-notification {
      position: fixed;
      top: 24px;
      right: 24px;
      background: #1e1b4b;
      border: 1px solid var(--color-primary);
      border-radius: 12px;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      gap: 12px;
      z-index: 2000;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
      animation: toastSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      max-width: 380px;
    }
    .toast-success {
      background: #022c22;
      border-color: var(--color-success);
    }
    .toast-warning {
      background: #451a03;
      border-color: var(--color-warning);
    }
    .toast-icon {
      font-size: 20px;
    }
    .toast-body {
      font-size: 14px;
      font-weight: 500;
      color: var(--text-primary);
    }
    .toast-close {
      background: none;
      border: none;
      color: var(--text-muted);
      font-size: 20px;
      cursor: pointer;
    }
    .toast-close:hover {
      color: var(--text-primary);
    }
    @keyframes toastSlideIn {
      from { transform: translateX(100%) scale(0.9); opacity: 0; }
      to { transform: translateX(0) scale(1); opacity: 1; }
    }
    .mt-2 { margin-top: 8px; }
    .mt-3 { margin-top: 12px; }
    .btn-sm { padding: 6px 12px; font-size: 13px; }
  `]
})
export class KanbanBoardComponent implements OnInit {
  tickets: Ticket[] = [];
  currentUser: User | null = null;
  technicians: User[] = [];
  selectedTicket: Ticket | null = null;

  // New Comment Fields
  newCommentText = '';
  newCommentIsPrivate = false;

  // Real-Time Notification Toast
  toast: Toast | null = null;
  private toastTimeout: any;

  constructor(
    private ticketService: TicketService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Current user subscription
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    // Populate technicians
    this.technicians = this.authService.users.filter(u => u.role === 'Técnico');

    // Tickets subscription
    this.ticketService.tickets$.subscribe(list => {
      this.tickets = list;
      // Keep modal reference synchronized with latest list data
      if (this.selectedTicket) {
        const fresh = list.find(t => t.id === this.selectedTicket?.id);
        if (fresh) {
          this.selectedTicket = fresh;
        }
      }
    });
  }

  getTicketsByStatus(status: TicketStatus): Ticket[] {
    return this.tickets.filter(t => t.status === status);
  }

  getInitials(fullName: string): string {
    const parts = fullName.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  }

  getStatusClass(status: string): string {
    if (status === 'En Progreso') return 'progreso';
    return status.toLowerCase();
  }

  // Move ticket (US 3.1 & 2.3 logic)
  moveTicket(ticketId: string, targetStatus: TicketStatus): void {
    const res = this.ticketService.updateTicketStatus(ticketId, targetStatus);
    if (!res.success) {
      this.showToast(res.error || 'No se pudo mover el ticket', 'warning');
    } else {
      this.showToast(`Ticket ${ticketId} movido a "${targetStatus}"`, 'success');
    }
  }

  // Triage: update Category (US 2.1)
  updateCategory(categoryValue: string): void {
    if (!this.selectedTicket) return;
    const cat = categoryValue as TicketCategory || undefined;
    this.ticketService.updateTicketTriage(this.selectedTicket.id, { category: cat });
    this.showToast(`Ticket ${this.selectedTicket.id} clasificado como ${cat || 'Sin Clasificar'}`, 'info');
  }

  // Triage: update Assignee (US 2.3)
  updateAssignee(usernameValue: string): void {
    if (!this.selectedTicket) return;
    
    const tech = this.technicians.find(t => t.username === usernameValue);
    const assigneeName = tech ? tech.fullName : undefined;
    const assignee = tech ? tech.username : undefined;

    this.ticketService.updateTicketTriage(this.selectedTicket.id, { 
      assignee, 
      assigneeName 
    });

    if (tech) {
      // US 2.3: Técnico recibe notificación inmediata (Toast Alert)
      this.showToast(`¡Asignación exitosa! Se ha enviado una notificación inmediata al Técnico: ${tech.fullName} por el ticket ${this.selectedTicket.id}.`, 'success');
    } else {
      this.showToast(`Ticket ${this.selectedTicket.id} desasignado`, 'info');
    }
  }

  // Matrix-priority triggers (US 2.2)
  updateImpact(impact: ImpactLevel): void {
    if (!this.selectedTicket) return;
    this.ticketService.updateTicketTriage(this.selectedTicket.id, { impact });
  }

  updateUrgency(urgency: UrgencyLevel): void {
    if (!this.selectedTicket) return;
    this.ticketService.updateTicketTriage(this.selectedTicket.id, { urgency });
  }

  // Details Modal controls
  openDetail(ticket: Ticket): void {
    this.selectedTicket = ticket;
    this.newCommentText = '';
    this.newCommentIsPrivate = false;
  }

  closeDetail(): void {
    this.selectedTicket = null;
  }

  // Comment submit (public or private notes - US 3.2)
  submitComment(): void {
    if (!this.selectedTicket || !this.newCommentText.trim()) return;

    this.ticketService.addComment(
      this.selectedTicket.id,
      this.newCommentText.trim(),
      this.newCommentIsPrivate
    );

    this.newCommentText = '';
    this.newCommentIsPrivate = false;
    this.showToast('Comentario agregado con éxito', 'success');
  }

  // Toast System
  showToast(message: string, type: 'info' | 'success' | 'warning'): void {
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
    this.toast = { message, type };
    this.toastTimeout = setTimeout(() => {
      this.clearToast();
    }, 6000); // Show for 6 seconds
  }

  clearToast(): void {
    this.toast = null;
  }
}
