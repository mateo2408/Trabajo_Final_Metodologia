import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../services/ticket.service';
import { AuthService } from '../../services/auth.service';
import { Ticket, Attachment, ImpactLevel, UrgencyLevel } from '../../models/types';

@Component({
  selector: 'app-collaborator-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <!-- HEADER -->
      <div class="dashboard-header glass-panel">
        <div>
          <h1>Portal del Colaborador</h1>
          <p class="subtitle">Reporte fallas técnicas de manera inmediata</p>
        </div>
        <button class="btn btn-primary" (click)="openCreateModal()">
          + Reportar Falla / Requerimiento
        </button>
      </div>

      <!-- TICKETS TABLE -->
      <div class="glass-panel main-panel">
        <div class="panel-header">
          <h3>Mis Tickets Recientes</h3>
          <p class="panel-desc">Visualización en tiempo real de sus solicitudes activas.</p>
        </div>

        @if (myTickets.length === 0) {
          <div class="empty-state">
            <p>No ha reportado ningún ticket todavía.</p>
          </div>
        } @else {
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Título</th>
                  <th>Fecha de Creación</th>
                  <th>Prioridad</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                @for (ticket of myTickets; track ticket.id) {
                  <tr>
                    <td><strong>{{ ticket.id }}</strong></td>
                    <td>{{ ticket.title }}</td>
                    <td>{{ ticket.createdAt | date:'dd/MM/yyyy HH:mm' }}</td>
                    <td>
                      <span class="badge" [ngClass]="'badge-' + ticket.priority.toLowerCase()">
                        {{ ticket.priority }}
                      </span>
                    </td>
                    <td>
                      <span class="badge" [ngClass]="'badge-' + getStatusClass(ticket.status)">
                        {{ ticket.status }}
                      </span>
                    </td>
                    <td>
                      <button class="btn btn-secondary btn-sm" (click)="viewTicket(ticket)">
                        Ver Detalle
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>

    <!-- TICKET CREATION MODAL -->
    @if (showCreateModal) {
      <div class="modal-overlay" (click)="closeCreateModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Reportar Nueva Falla</h3>
            <button class="close-btn" (click)="closeCreateModal()">&times;</button>
          </div>
          <div class="modal-body">
            @if (validationError) {
              <div class="error-banner mb-4">
                {{ validationError }}
              </div>
            }

            <form (submit)="onCreateSubmit()" class="modal-form">
              <div class="form-group">
                <label for="ticket-title">Título <span class="required">*</span></label>
                <input 
                  type="text" 
                  id="ticket-title" 
                  name="title" 
                  [(ngModel)]="newTicket.title" 
                  placeholder="ej: Pantalla azul en laptop corporativa" 
                  required>
              </div>

              <div class="form-group">
                <label for="ticket-desc">Descripción <span class="required">*</span></label>
                <textarea 
                  id="ticket-desc" 
                  name="description" 
                  [(ngModel)]="newTicket.description" 
                  rows="4" 
                  placeholder="Describa a detalle el error, lo que estaba haciendo, y los mensajes mostrados..." 
                  required></textarea>
              </div>

              <div class="row-grid">
                <div class="form-group">
                  <label for="ticket-impact">Impacto</label>
                  <select 
                    id="ticket-impact" 
                    name="impact" 
                    [(ngModel)]="newTicket.impact"
                    (change)="updatePriorityPreview()">
                    <option value="Bajo">Bajo (Afecta solo al usuario)</option>
                    <option value="Medio">Medio (Afecta a un departamento)</option>
                    <option value="Alto">Alto (Afecta a toda la empresa)</option>
                  </select>
                </div>

                <div class="form-group">
                  <label for="ticket-urgency">Urgencia</label>
                  <select 
                    id="ticket-urgency" 
                    name="urgency" 
                    [(ngModel)]="newTicket.urgency"
                    (change)="updatePriorityPreview()">
                    <option value="Baja">Baja (Permite seguir trabajando)</option>
                    <option value="Media">Media (Dificulta la operación)</option>
                    <option value="Alta">Alta (Operación totalmente detenida)</option>
                  </select>
                </div>
              </div>

              <!-- AUTO-CALCULATED PRIORITY PREVIEW -->
              <div class="priority-preview">
                <span>Prioridad calculada automáticamente: </span>
                <span class="badge" [ngClass]="'badge-' + priorityPreview.toLowerCase()">
                  {{ priorityPreview }}
                </span>
              </div>

              <!-- FILE ATTACHMENT -->
              <div class="form-group">
                <label>Archivos Adjuntos (Opcional, Máx. 5MB, JPG, PNG, PDF)</label>
                <div class="file-upload-zone">
                  <input 
                    type="file" 
                    id="file-input" 
                    (change)="onFileSelected($event)" 
                    multiple 
                    accept=".jpg,.jpeg,.png,.pdf">
                  <p class="file-desc">Haga clic aquí para examinar archivos</p>
                </div>
                
                @if (selectedFiles.length > 0) {
                  <div class="attachment-list">
                    @for (file of selectedFiles; track file.id; let idx = $index) {
                      <div class="attachment-pill">
                        <span class="file-name">{{ file.name }} ({{ (file.size / 1024).toFixed(1) }} KB)</span>
                        <button type="button" class="remove-file-btn" (click)="removeFile(idx)">&times;</button>
                      </div>
                    }
                  </div>
                }
              </div>

              <div class="modal-actions">
                <button type="button" class="btn btn-secondary" (click)="closeCreateModal()">
                  Cancelar
                </button>
                <button type="submit" class="btn btn-primary">
                  Enviar Reporte
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }

    <!-- TICKET DETAIL VIEW MODAL -->
    @if (selectedTicket) {
      <div class="modal-overlay" (click)="closeDetailModal()">
        <div class="modal-content detail-modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Detalle de Requerimiento #{{ selectedTicket.id }}</h3>
            <button class="close-btn" (click)="closeDetailModal()">&times;</button>
          </div>
          <div class="modal-body scrollable-body">
            <div class="detail-grid">
              <div class="main-info">
                <h4>{{ selectedTicket.title }}</h4>
                <p class="creation-date">Reportado el: {{ selectedTicket.createdAt | date:'dd/MM/yyyy HH:mm' }}</p>
                
                <div class="description-box">
                  <h5>Descripción</h5>
                  <p>{{ selectedTicket.description }}</p>
                </div>

                <!-- ATTACHMENTS VIEW -->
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

                <!-- COMMENTS / TIMELINE (PUBLIC ONLY) -->
                <div class="comments-section">
                  <h5>Comentarios y Notas de Soporte</h5>
                  
                  <div class="comments-list">
                    @for (comment of getPublicComments(selectedTicket); track comment.id) {
                      <div class="comment-card">
                        <div class="comment-header">
                          <span class="comment-author">{{ comment.author }} ({{ comment.role }})</span>
                          <span class="comment-date">{{ comment.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                        </div>
                        <p class="comment-text">{{ comment.content }}</p>
                      </div>
                    } @empty {
                      <p class="no-comments">No hay comentarios en este ticket todavía.</p>
                    }
                  </div>

                  <!-- ADD PUBLIC COMMENT -->
                  <div class="add-comment-box">
                    <textarea 
                      [(ngModel)]="newCommentText" 
                      placeholder="Escriba una respuesta o agregue información adicional..." 
                      rows="2"></textarea>
                    <button 
                      class="btn btn-primary btn-sm mt-2" 
                      [disabled]="!newCommentText.trim()" 
                      (click)="submitComment()">
                      Enviar Comentario
                    </button>
                  </div>
                </div>
              </div>

              <!-- SIDEBAR STATE -->
              <div class="detail-sidebar">
                <div class="sidebar-item">
                  <span class="label">Estado</span>
                  <span class="badge" [ngClass]="'badge-' + getStatusClass(selectedTicket.status)">
                    {{ selectedTicket.status }}
                  </span>
                </div>
                <div class="sidebar-item">
                  <span class="label">Prioridad</span>
                  <span class="badge" [ngClass]="'badge-' + selectedTicket.priority.toLowerCase()">
                    {{ selectedTicket.priority }}
                  </span>
                </div>
                <div class="sidebar-item">
                  <span class="label">Categoría asignada</span>
                  <span class="category-indicator">{{ selectedTicket.category || 'Sin Clasificar' }}</span>
                </div>
                <div class="sidebar-item">
                  <span class="label">Técnico Asignado</span>
                  <span class="technician-name">{{ selectedTicket.assigneeName || 'Esperando Asignación' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .dashboard-container {
      padding: 30px;
      display: flex;
      flex-direction: column;
      gap: 30px;
    }
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px 30px;
    }
    .subtitle {
      color: var(--text-secondary);
      font-size: 14px;
      margin-top: 4px;
    }
    .main-panel {
      padding: 30px;
    }
    .panel-header {
      margin-bottom: 20px;
    }
    .panel-desc {
      color: var(--text-muted);
      font-size: 13px;
      margin-top: 2px;
    }
    .empty-state {
      padding: 40px 0;
      text-align: center;
      color: var(--text-secondary);
    }
    .row-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    .required {
      color: var(--color-danger);
    }
    .modal-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .priority-preview {
      background: rgba(255, 255, 255, 0.03);
      border: 1px dashed var(--border-color);
      padding: 12px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
    }
    .file-upload-zone {
      border: 2px dashed var(--border-color);
      padding: 20px;
      border-radius: 8px;
      text-align: center;
      cursor: pointer;
      position: relative;
      transition: var(--transition-smooth);
    }
    .file-upload-zone:hover {
      border-color: var(--color-primary);
      background: rgba(99, 102, 241, 0.02);
    }
    .file-upload-zone input {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      cursor: pointer;
    }
    .file-desc {
      color: var(--text-secondary);
      font-size: 14px;
    }
    .attachment-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }
    .attachment-pill {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      padding: 6px 12px;
      border-radius: 20px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
    }
    .remove-file-btn {
      background: none;
      border: none;
      color: var(--color-danger);
      font-size: 16px;
      cursor: pointer;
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
      font-size: 14px;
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
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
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
    .comment-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
      font-size: 12px;
    }
    .comment-author {
      font-weight: 600;
      color: var(--color-primary);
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
    .sidebar-item .label {
      font-size: 12px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .category-indicator, .technician-name {
      font-size: 15px;
      font-weight: 500;
    }
    .mb-4 {
      margin-bottom: 16px;
    }
    .mt-2 {
      margin-top: 8px;
    }
    .btn-sm {
      padding: 6px 12px;
      font-size: 13px;
    }
    .btn-secondary.btn-sm {
      padding: 6px 12px;
    }
  `]
})
export class CollaboratorDashboardComponent implements OnInit {
  myTickets: Ticket[] = [];
  showCreateModal = false;
  selectedTicket: Ticket | null = null;

  // New Ticket Form State
  newTicket = {
    title: '',
    description: '',
    impact: 'Bajo' as ImpactLevel,
    urgency: 'Baja' as UrgencyLevel
  };
  priorityPreview: string = 'Baja';
  selectedFiles: Attachment[] = [];
  validationError = '';

  // Comments State
  newCommentText = '';

  constructor(
    private ticketService: TicketService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.ticketService.tickets$.subscribe(tickets => {
      const user = this.authService.currentUserValue;
      if (user) {
        // Filter collaborator's own tickets
        this.myTickets = tickets.filter(t => t.creator === user.username);
      }
    });
  }

  getStatusClass(status: string): string {
    if (status === 'En Progreso') return 'progreso';
    return status.toLowerCase();
  }

  updatePriorityPreview(): void {
    this.priorityPreview = this.ticketService.calculatePriority(
      this.newTicket.impact,
      this.newTicket.urgency
    );
  }

  openCreateModal(): void {
    this.showCreateModal = true;
    this.newTicket = {
      title: '',
      description: '',
      impact: 'Bajo',
      urgency: 'Baja'
    };
    this.priorityPreview = 'Baja';
    this.selectedFiles = [];
    this.validationError = '';
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
  }

  onFileSelected(event: any): void {
    const filesList: FileList = event.target.files;
    if (!filesList) return;

    for (let i = 0; i < filesList.length; i++) {
      const file = filesList[i];
      // Size check (< 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert(`El archivo ${file.name} supera el límite de 5MB.`);
        continue;
      }

      const reader = new FileReader();
      reader.onload = (e: any) => {
        const attachment: Attachment = {
          id: 'att-' + Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl: e.target.result
        };
        this.selectedFiles.push(attachment);
      };
      reader.readAsDataURL(file);
    }
  }

  removeFile(index: number): void {
    this.selectedFiles.splice(index, 1);
  }

  onCreateSubmit(): void {
    if (!this.newTicket.title.trim() || !this.newTicket.description.trim()) {
      this.validationError = 'Por favor, complete los campos obligatorios: Título y Descripción.';
      return;
    }

    try {
      const ticketCreated = this.ticketService.createTicket(
        this.newTicket.title.trim(),
        this.newTicket.description.trim(),
        this.newTicket.impact,
        this.newTicket.urgency,
        this.selectedFiles
      );
      
      alert(`Ticket creado con éxito. ID Asignado: ${ticketCreated.id}`);
      this.closeCreateModal();
    } catch (e: any) {
      this.validationError = e.message || 'Error al guardar el ticket';
    }
  }

  viewTicket(ticket: Ticket): void {
    this.selectedTicket = ticket;
    this.newCommentText = '';
  }

  closeDetailModal(): void {
    this.selectedTicket = null;
  }

  getPublicComments(ticket: Ticket) {
    return ticket.comments.filter(c => !c.isPrivate);
  }

  submitComment(): void {
    if (!this.selectedTicket || !this.newCommentText.trim()) return;

    this.ticketService.addComment(
      this.selectedTicket.id,
      this.newCommentText.trim(),
      false // Collaborators can only make public comments
    );

    // Refresh modal reference from master list
    const updated = this.myTickets.find(t => t.id === this.selectedTicket?.id);
    if (updated) {
      this.selectedTicket = updated;
    }
    this.newCommentText = '';
  }
}
