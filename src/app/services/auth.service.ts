import { Injectable } from '@angular/core';
import { User, UserRole } from '../models/types';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'service_desk_current_user';

  // Seed Users
  public readonly users: User[] = [
    { username: 'mateo.cisneros', fullName: 'Mateo Cisneros', role: 'Service Request Manager', avatarColor: '#4f46e5' },
    { username: 'ronny.quispe', fullName: 'Ronny Quispe', role: 'Service Delivery Manager', avatarColor: '#0891b2' },
    { username: 'rodrigo.andrade', fullName: 'Rodrigo Andrade', role: 'Técnico', avatarColor: '#16a34a' },
    { username: 'josue.cevallos', fullName: 'Josue Cevallos', role: 'Técnico', avatarColor: '#ea580c' },
    { username: 'esteban.galindo', fullName: 'Esteban Galindo', role: 'Técnico', avatarColor: '#db2777' },
    { username: 'thais.rojas', fullName: 'Thais Rojas', role: 'Responsable de Calidad', avatarColor: '#7c3aed' },
    { username: 'colaborador1', fullName: 'Juan Pérez (Colaborador)', role: 'Colaborador', avatarColor: '#4b5563' },
    { username: 'colaborador2', fullName: 'María López (Colaborador)', role: 'Colaborador', avatarColor: '#3b82f6' }
  ];

  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;

  constructor() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    let initialUser: User | null = null;
    if (saved) {
      try {
        initialUser = JSON.parse(saved);
      } catch (e) {
        initialUser = null;
      }
    }
    // Default to a guest/colaborador if nothing is saved
    if (!initialUser) {
      initialUser = this.users.find(u => u.username === 'colaborador1') || null;
      if (initialUser) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(initialUser));
      }
    }
    this.currentUserSubject = new BehaviorSubject<User | null>(initialUser);
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  public login(username: string): boolean {
    const user = this.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (user) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
      this.currentUserSubject.next(user);
      return true;
    }
    return false;
  }

  public logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.currentUserSubject.next(null);
  }

  public recoverPassword(email: string): boolean {
    // Simulated recover password. Matches any email format containing a word
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
