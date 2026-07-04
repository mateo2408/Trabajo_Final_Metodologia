import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/types';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-wrapper">
      <div class="glass-panel login-card">
        <div class="logo-area">
          <div class="pulse-indicator"></div>
          <h2>Mesa de Servicios TI</h2>
          <p>Kanban Flow Board</p>
        </div>

        <div class="tabs">
          <button 
            type="button" 
            [class.active]="activeTab === 'select'" 
            (click)="activeTab = 'select'"
            class="tab-btn">
            Acceso Rápido
          </button>
          <button 
            type="button" 
            [class.active]="activeTab === 'credentials'" 
            (click)="activeTab = 'credentials'"
            class="tab-btn">
            Credenciales
          </button>
        </div>

        <!-- FAST ACCESS LIST -->
        @if (activeTab === 'select') {
          <div class="fast-access">
            <p class="section-desc">Seleccione una cuenta de demostración para ingresar:</p>
            <div class="user-grid">
              @for (user of authService.users; track user.username) {
                <div class="user-select-card" (click)="selectUser(user)">
                  <div class="user-avatar" [style.background-color]="user.avatarColor">
                    {{ getInitials(user.fullName) }}
                  </div>
                  <div class="user-info">
                    <span class="user-name">{{ user.fullName }}</span>
                    <span class="user-role">{{ user.role }}</span>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- CREDENTIALS LOGIN -->
        @if (activeTab === 'credentials') {
          <form (submit)="onLoginSubmit()" class="login-form">
            <div class="form-group">
              <label for="username">Usuario</label>
              <input 
                type="text" 
                id="username" 
                name="username" 
                [(ngModel)]="loginUsername" 
                placeholder="ej: mateo.cisneros" 
                required>
            </div>
            
            <div class="form-group">
              <label for="password">Contraseña</label>
              <input 
                type="password" 
                id="password" 
                name="password" 
                [(ngModel)]="loginPassword" 
                placeholder="••••••••" 
                required>
            </div>

            @if (errorMessage) {
              <div class="error-banner">
                {{ errorMessage }}
              </div>
            }

            <button type="submit" class="btn btn-primary w-full">
              Iniciar Sesión
            </button>

            <div class="form-footer">
              <a href="#" (click)="openRecoveryModal($event)" class="recovery-link">
                ¿Olvidó su contraseña?
              </a>
            </div>
          </form>
        }
      </div>
    </div>

    <!-- RECOVERY MODAL -->
    @if (showRecoveryModal) {
      <div class="modal-overlay" (click)="closeRecoveryModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Recuperación de Contraseña</h3>
            <button class="close-btn" (click)="closeRecoveryModal()">&times;</button>
          </div>
          <div class="modal-body">
            @if (!recoverySuccess) {
              <p class="modal-desc">
                Ingrese el correo electrónico registrado para recibir el enlace de recuperación.
              </p>
              <form (submit)="onRecoverySubmit()">
                <div class="form-group">
                  <label for="recovery-email">Correo Electrónico</label>
                  <input 
                    type="email" 
                    id="recovery-email" 
                    name="recoveryEmail" 
                    [(ngModel)]="recoveryEmail" 
                    placeholder="ejemplo@empresa.com" 
                    required>
                </div>
                
                @if (recoveryError) {
                  <div class="error-banner">
                    {{ recoveryError }}
                  </div>
                }

                <div class="modal-actions">
                  <button type="button" class="btn btn-secondary" (click)="closeRecoveryModal()">
                    Cancelar
                  </button>
                  <button type="submit" class="btn btn-primary">
                    Enviar Enlace
                  </button>
                </div>
              </form>
            } @else {
              <div class="success-screen">
                <div class="success-icon">✓</div>
                <h4>¡Enlace Enviado!</h4>
                <p>
                  Se ha enviado un enlace de recuperación al correo <strong>{{ recoveryEmail }}</strong>. 
                  Revise su bandeja de entrada.
                </p>
                <div class="modal-actions">
                  <button type="button" class="btn btn-primary" (click)="closeRecoveryModal()">
                    Entendido
                  </button>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .login-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 120px);
      padding: 20px;
    }
    .login-card {
      width: 100%;
      max-width: 500px;
      padding: 40px 30px;
    }
    .logo-area {
      text-align: center;
      margin-bottom: 30px;
      position: relative;
    }
    .pulse-indicator {
      width: 12px;
      height: 12px;
      background: var(--color-primary);
      border-radius: 50%;
      margin: 0 auto 12px auto;
      box-shadow: 0 0 10px var(--color-primary);
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.7); }
      70% { transform: scale(1); box-shadow: 0 0 0 10px rgba(99, 102, 241, 0); }
      100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(99, 102, 241, 0); }
    }
    .logo-area h2 {
      font-size: 24px;
      font-weight: 700;
    }
    .logo-area p {
      color: var(--text-secondary);
      font-size: 14px;
      margin-top: 4px;
    }
    .tabs {
      display: flex;
      border-bottom: 1px solid var(--border-color);
      margin-bottom: 25px;
    }
    .tab-btn {
      flex: 1;
      background: none;
      border: none;
      color: var(--text-secondary);
      padding: 12px;
      font-family: var(--font-sans);
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
      border-bottom: 2px solid transparent;
      transition: var(--transition-smooth);
    }
    .tab-btn.active {
      color: var(--color-primary);
      border-bottom-color: var(--color-primary);
    }
    .section-desc {
      color: var(--text-secondary);
      font-size: 14px;
      margin-bottom: 20px;
      text-align: center;
    }
    .user-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 320px;
      overflow-y: auto;
      padding-right: 8px;
    }
    .user-select-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 12px 16px;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      cursor: pointer;
      transition: var(--transition-smooth);
    }
    .user-select-card:hover {
      border-color: var(--color-primary);
      transform: translateY(-2px);
      background: rgba(99, 102, 241, 0.05);
    }
    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 14px;
    }
    .user-info {
      display: flex;
      flex-direction: column;
    }
    .user-name {
      font-weight: 600;
      font-size: 15px;
    }
    .user-role {
      font-size: 12px;
      color: var(--text-secondary);
    }
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .form-group {
      display: flex;
      flex-direction: column;
    }
    .error-banner {
      background: var(--color-danger-bg);
      color: var(--color-danger);
      border: 1px solid rgba(239, 68, 68, 0.2);
      padding: 12px;
      border-radius: 8px;
      font-size: 14px;
      text-align: center;
    }
    .w-full {
      width: 100%;
    }
    .form-footer {
      text-align: center;
      margin-top: 10px;
    }
    .recovery-link {
      color: var(--text-secondary);
      font-size: 14px;
      text-decoration: none;
      transition: var(--transition-smooth);
    }
    .recovery-link:hover {
      color: var(--color-primary);
    }
    .modal-header {
      padding: 20px;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .close-btn {
      background: none;
      border: none;
      color: var(--text-secondary);
      font-size: 24px;
      cursor: pointer;
    }
    .close-btn:hover {
      color: var(--text-primary);
    }
    .modal-body {
      padding: 20px;
    }
    .modal-desc {
      color: var(--text-secondary);
      font-size: 14px;
      margin-bottom: 20px;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 25px;
    }
    .success-screen {
      text-align: center;
      padding: 20px 0;
    }
    .success-icon {
      width: 60px;
      height: 60px;
      background: var(--color-success-bg);
      color: var(--color-success);
      border: 1px solid rgba(16, 185, 129, 0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      margin: 0 auto 20px auto;
    }
    .success-screen h4 {
      font-size: 18px;
      margin-bottom: 8px;
    }
    .success-screen p {
      color: var(--text-secondary);
      font-size: 14px;
      line-height: 1.5;
    }
  `]
})
export class LoginComponent {
  activeTab: 'select' | 'credentials' = 'select';
  loginUsername = '';
  loginPassword = '';
  errorMessage = '';

  // Password Recovery
  showRecoveryModal = false;
  recoveryEmail = '';
  recoverySuccess = false;
  recoveryError = '';

  constructor(public authService: AuthService) {}

  selectUser(user: User): void {
    this.authService.login(user.username);
  }

  onLoginSubmit(): void {
    if (!this.loginUsername) {
      this.errorMessage = 'El campo usuario es requerido';
      return;
    }
    const success = this.authService.login(this.loginUsername);
    if (success) {
      this.errorMessage = '';
      this.loginUsername = '';
      this.loginPassword = '';
    } else {
      this.errorMessage = 'Usuario no registrado en la base de datos de la Mesa de Servicios.';
    }
  }

  getInitials(fullName: string): string {
    const parts = fullName.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  }

  openRecoveryModal(event: MouseEvent): void {
    event.preventDefault();
    this.showRecoveryModal = true;
    this.recoveryEmail = '';
    this.recoverySuccess = false;
    this.recoveryError = '';
  }

  closeRecoveryModal(): void {
    this.showRecoveryModal = false;
  }

  onRecoverySubmit(): void {
    const ok = this.authService.recoverPassword(this.recoveryEmail);
    if (ok) {
      this.recoverySuccess = true;
      this.recoveryError = '';
    } else {
      this.recoveryError = 'Por favor ingrese un correo electrónico válido.';
    }
  }
}
