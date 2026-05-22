import { computed, Injectable, signal } from '@angular/core';
import { User } from '../core/models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  currentUser = signal<User | null>(null);
  isLoggedIn = computed(() => this.currentUser() !== null);
  isAdmin = computed(() => this.currentUser()?.role === 'superadmin');
  status = computed(() => this.currentUser()?.status);
  isPending = computed(() => this.status() === 'pending');

  setUser(user: User) {
    this.currentUser.set(user);
  }

  clearUser() {
    this.currentUser.set(null);
  }
}
