export interface User {
  id: string;
  full_name: string;
  email: string;
  currency: string;
  status: 'pending' | 'active' | 'disabled';
  role: 'user' | 'superadmin';
  avatar_url?: string | null;
  created_at?: string;
  updated_at?: string;
}
