import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { WalletStore } from '../../../store/wallet.store';
import { SavingsService } from '../../../core/services/savings.service';

@Component({
  selector: 'app-add-edit-goal',
  standalone: true,
  imports: [FormsModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-lg space-y-4">
      <h1 class="text-2xl font-bold">{{ editId() ? 'Edit' : 'New' }} goal</h1>
      <input class="w-full rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-900" placeholder="Goal name" [ngModel]="name()" (ngModelChange)="name.set($event)" />
      <input class="w-full rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-900" type="number" placeholder="Target amount" [ngModel]="target()" (ngModelChange)="target.set(+$event)" />
      <input class="w-full rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-900" type="date" [ngModel]="deadline()" (ngModelChange)="deadline.set($event)" />
      @if (editId()) {
        <div class="flex gap-2">
          <input class="flex-1 rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-900" type="number" placeholder="Add funds" [ngModel]="fundAmount()" (ngModelChange)="fundAmount.set(+$event)" />
          <button mat-flat-button class="!bg-[#1D9E75]" (click)="addFunds()">Add</button>
        </div>
      }
      <button mat-flat-button class="!bg-[#1D9E75] w-full" (click)="save()">Save</button>
    </div>
  `
})
export class AddEditGoalComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private savingsService = inject(SavingsService);
  private walletStore = inject(WalletStore);

  editId = signal<string | null>(null);
  name = signal('');
  target = signal(0);
  deadline = signal('');
  fundAmount = signal(0);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'add') {
      this.editId.set(id);
      void this.savingsService.getById(id).then((g) => {
        this.name.set(g.name);
        this.target.set(Number(g.target_amount));
        this.deadline.set(g.deadline ?? '');
      });
    }
  }

  async save() {
    const body = { name: this.name(), targetAmount: this.target(), deadline: this.deadline() || undefined };
    if (this.editId()) {
      await this.savingsService.update(this.editId()!, body);
    } else {
      await this.savingsService.create(body);
    }
    this.walletStore.setGoals(await this.savingsService.list());
    await this.router.navigate(['/savings']);
  }

  async addFunds() {
    if (!this.editId() || !this.fundAmount()) return;
    await this.savingsService.addFunds(this.editId()!, this.fundAmount());
    this.walletStore.setGoals(await this.savingsService.list());
  }
}
