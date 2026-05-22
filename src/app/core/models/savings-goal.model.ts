export interface SavingsGoal {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  target_amount: number;
  saved_amount: number;
  deadline?: string | null;
  completed: boolean;
  completed_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface SavingsSummary {
  totalSaved: number;
  activeGoals?: number;
  completedGoals?: number;
  activeCount?: number;
  completedCount?: number;
}
