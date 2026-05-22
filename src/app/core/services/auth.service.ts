import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { AuthStore } from '../../store/auth.store';
import { WalletStore } from '../../store/wallet.store';
import { User } from '../models/user.model';

export interface LoginDto {
  email: string;
  password: string;
}

export interface SignupDto {
  fullName: string;
  email: string;
  password: string;
  inviteCode?: string;
}

interface LoginResponse {
  accessToken: string;
  user: User;
}

interface MeResponse {
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);
  private authStore = inject(AuthStore);
  private walletStore = inject(WalletStore);

  async login(dto: LoginDto) {
    const result = await this.api.post<LoginResponse>('/auth/login', dto);
    localStorage.setItem('ww-token', result.accessToken);
    this.authStore.setUser(result.user);
    return result;
  }

  async signup(dto: SignupDto) {
    return this.api.post<{ message: string; requiresApproval: boolean }>('/auth/signup', {
      email: dto.email,
      password: dto.password,
      fullName: dto.fullName,
      inviteCode: dto.inviteCode
    });
  }

  async signupWithInvite(dto: SignupDto) {
    return this.signup({ ...dto, inviteCode: dto.inviteCode });
  }

  async forgotPassword(email: string) {
    return this.api.post<{ message: string }>('/auth/forgot-password', { email });
  }

  async resetPassword(token: string, newPassword: string) {
    return this.api.post<{ message: string }>('/auth/reset-password', { token, newPassword });
  }

  async validateInvite(token: string) {
    return this.api.get<{ valid: boolean; message: string }>(`/invites/validate/${token}`);
  }

  async logout() {
    localStorage.removeItem('ww-token');
    this.authStore.clearUser();
    this.walletStore.resetAll();
    await this.router.navigate(['/login']);
  }

  async loadCurrentUser() {
    const token = localStorage.getItem('ww-token');
    if (!token) return;

    try {
      const result = await this.api.get<MeResponse>('/auth/me');
      this.authStore.setUser(result.user);
    } catch {
      localStorage.removeItem('ww-token');
      this.authStore.clearUser();
    }
  }

  navigateAfterLogin(user: User) {
    if (user.status === 'pending') {
      void this.router.navigate(['/pending']);
    } else if (user.status === 'active') {
      void this.router.navigate(['/dashboard']);
    }
  }
}
