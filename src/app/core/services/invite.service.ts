import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { InviteToken } from '../models/invite.model';

@Injectable({ providedIn: 'root' })
export class InviteService {
  private api = inject(ApiService);

  list() {
    return this.api.get<{ invites: InviteToken[]; total: number }>('/admin/invites');
  }

  create(body: Record<string, unknown>) {
    return this.api.post<InviteToken>('/admin/invites', body);
  }

  revoke(id: string) {
    return this.api.delete<{ message: string }>(`/admin/invites/${id}`);
  }

  getStats() {
    return this.api.get<Record<string, number>>('/admin/invites/stats');
  }
}
