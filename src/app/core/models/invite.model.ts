export type InviteStatus = 'active' | 'used' | 'expired' | 'revoked';

export interface InviteToken {
  id: string;
  token: string;
  label?: string | null;
  max_uses: number;
  used_count: number;
  expires_at?: string | null;
  status: InviteStatus;
  created_at?: string;
  inviteUrl?: string;
  url?: string;
}

export interface InviteValidation {
  valid: boolean;
  message: string;
}
