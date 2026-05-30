import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WalletStore } from '../../../store/wallet.store';
import { SavingsService } from '../../../core/services/savings.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { ToastService } from '../../../core/services/toast.service';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-add-edit-goal',
  standalone: true,
  imports: [FormsModule, MobileHeaderComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header [title]="editId() ? 'Edit goal' : 'New goal'" [showBack]="true" />

    <div class="ww-page-narrow space-y-5 py-4 md:py-6 lg:py-8">
      <app-page-header [title]="editId() ? 'Edit goal' : 'New savings goal'" class="hidden lg:contents" />

      <div>
        <label class="ww-label" for="name">Goal name</label>
        <input id="name" class="ww-input" placeholder="e.g. Emergency fund" [ngModel]="name()" (ngModelChange)="name.set($event)" />
      </div>

      <div>
        <label class="ww-label" for="target">Target amount (PKR)</label>
        <input
          id="target"
          class="ww-input ww-input-amount tabular-nums"
          type="number"
          min="0"
          placeholder="50000"
          [ngModel]="target()"
          (ngModelChange)="target.set(+$event)"
        />
      </div>

      <div>
        <label class="ww-label" for="deadline">Target date (optional)</label>
        <input id="deadline" class="ww-input" type="date" [ngModel]="deadline()" (ngModelChange)="deadline.set($event)" />
      </div>

      @if (editId()) {
        <div class="ww-card-padded space-y-3">
          <p class="ww-label mb-0">Add funds</p>
          <p class="text-xs text-on-surface-variant">
            This records an expense (“Sent to savings”) and reduces your total balance.
          </p>
          <div class="flex flex-col gap-2 sm:flex-row">
            <input
              class="ww-input ww-input-amount flex-1 tabular-nums"
              type="number"
              min="0"
              placeholder="Amount"
              [ngModel]="fundAmount()"
              (ngModelChange)="fundAmount.set(+$event)"
            />
            <button type="button" class="ww-btn-primary !w-full sm:!w-auto sm:min-w-[7rem]" (click)="addFunds()">Add</button>
          </div>
        </div>
      }

      <button type="button" class="ww-btn-primary" (click)="save()">Save goal</button>
    </div>
  `
})
export class AddEditGoalComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private savingsService = inject(SavingsService);
  private txService = inject(TransactionService);
  private toast = inject(ToastService);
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
    const amount = this.fundAmount();
    if (!this.editId() || !amount || amount <= 0) return;
    try {
      await this.savingsService.addFunds(this.editId()!, amount);
      this.walletStore.setGoals(await this.savingsService.list());
      const now = new Date();
      const [balance, stats] = await Promise.all([
        this.txService.getBalance(),
        this.txService.getMonthlyStats(now.getFullYear(), now.getMonth() + 1)
      ]);
      this.walletStore.setBalance(balance);
      this.walletStore.setMonthlySummary(stats);
      this.fundAmount.set(0);
      this.toast.success('Added to goal and recorded as sent to savings');
      await this.router.navigate(['/savings']);
    } catch {
      this.toast.error('Could not add funds');
    }
  }
}
