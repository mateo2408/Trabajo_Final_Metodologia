import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';
import { User } from './models/types';
import { LoginComponent } from './components/login/login.component';
import { CollaboratorDashboardComponent } from './components/collaborator-dashboard/collaborator-dashboard.component';
import { KanbanBoardComponent } from './components/kanban-board/kanban-board.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    LoginComponent,
    CollaboratorDashboardComponent,
    KanbanBoardComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  currentUser: User | null = null;
  activeView: 'collaborator' | 'kanban' = 'collaborator';

  constructor(public authService: AuthService) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      // Adjust view based on role automatically when logged in
      if (user) {
        if (user.role === 'Colaborador') {
          this.activeView = 'collaborator';
        } else {
          this.activeView = 'kanban';
        }
      }
    });
  }

  isStaff(): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.role !== 'Colaborador';
  }

  changeView(view: 'collaborator' | 'kanban'): void {
    this.activeView = view;
  }

  logout(): void {
    this.authService.logout();
  }

  getInitials(fullName: string): string {
    const parts = fullName.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  }
}
