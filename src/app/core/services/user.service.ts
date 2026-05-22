import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = inject(ApiService);

  getProfile() {
    return this.api.get<User>('/users/profile');
  }

  updateProfile(body: { fullName?: string; currency?: string }) {
    return this.api.patch<User>('/users/profile', {
      fullName: body.fullName,
      currency: body.currency
    });
  }

  uploadAvatar(file: File) {
    return this.api.upload<User>('/users/profile/avatar', file);
  }

  listUsers(status?: string) {
    return this.api.get<{ users: User[]; total: number }>('/admin/users', status ? { status } : undefined);
  }

  getUserStats() {
    return this.api.get<Record<string, number>>('/admin/users/stats');
  }

  updateUserStatus(id: string, status: 'active' | 'disabled') {
    return this.api.patch<User>(`/admin/users/${id}/status`, { status });
  }
}
