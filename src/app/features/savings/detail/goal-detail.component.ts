import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SavingsService } from '../../../core/services/savings.service';
import { SavingsGoal } from '../../../core/models/savings-goal.model';
import { CurrencyRsPipe } from '../../../shared/pipes/currency-rs.pipe';
import { TransactionDatePipe } from '../../../shared/pipes/transaction-date.pipe';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-goal-detail',
  standalone: true,
  imports: [
    RouterLink,
    MatIconModule,
    CurrencyRsPipe,
    TransactionDatePipe,
    MobileHeaderComponent,
    PageHeaderComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header title="Savings goal" [showBack]="true" />

    <div class="ww-page-narrow space-y-5 py-4 md:py-6 lg:py-8">
      @if (loading()) {
        <p class="ww-muted text-center py-12">Loading…</p>
      } @else if (goal(); as g) {
        <app-page-header [title]="g.name" subtitle="Savings goal" class="hidden lg:contents">
          <a
            [routerLink]="['/savings', g.id, 'edit']"
            class="rounded-lg p-2 text-on-surface-variant transition hover:bg-surface-container-low"
            aria-label="Edit goal"
          >
            <mat-icon>edit</mat-icon>
          </a>
        </app-page-header>

        <div class="flex items-start justify-between gap-3 lg:hidden">
          <div class="min-w-0">
            <h1 class="ww-display-title truncate">{{ g.name }}</h1>
            <p class="ww-muted mt-1">Savings goal</p>
          </div>
          <a
            [routerLink]="['/savings', g.id, 'edit']"
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[0.5px] border-outline-variant text-on-surface-variant"
            aria-label="Edit goal"
          >
            <mat-icon>edit</mat-icon>
          </a>
        </div>

        <div class="ww-card-padded space-y-4">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm text-on-surface-variant">Progress</span>
            <span class="text-sm font-semibold tabular-nums text-on-surface">{{ pct() }}%</span>
          </div>
          <div class="ww-progress-track">
            <div class="ww-progress-fill" [style.width.%]="pct()"></div>
          </div>
          <p class="text-2xl font-semibold tabular-nums text-on-surface">
            {{ g.saved_amount | currencyRs }}
            <span class="text-base font-normal text-on-surface-variant"> / {{ g.target_amount | currencyRs }}</span>
          </p>
          @if (g.completed) {
            <span class="inline-block rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-custom-teal">
              Completed
            </span>
          }
        </div>

        <dl class="ww-detail-list ww-card-padded space-y-0">
          <div class="ww-detail-row">
            <dt>Target amount</dt>
            <dd class="ml-auto text-right tabular-nums">{{ g.target_amount | currencyRs }}</dd>
          </div>
          <div class="ww-detail-row">
            <dt>Saved so far</dt>
            <dd class="ml-auto text-right tabular-nums">{{ g.saved_amount | currencyRs }}</dd>
          </div>
          <div class="ww-detail-row">
            <dt>Remaining</dt>
            <dd class="ml-auto text-right tabular-nums">{{ remaining() | currencyRs }}</dd>
          </div>
          @if (g.deadline) {
            <div class="ww-detail-row">
              <dt>Target date</dt>
              <dd class="ml-auto text-right">{{ g.deadline | transactionDate }}</dd>
            </div>
          }
        </dl>

      }
    </div>
  `
})
export class GoalDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private savingsService = inject(SavingsService);

  goal = signal<SavingsGoal | null>(null);
  loading = signal(true);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    void this.savingsService.getById(id).then((g) => {
      this.goal.set(g);
      this.loading.set(false);
    });
  }

  pct() {
    const g = this.goal();
    if (!g) return 0;
    const t = Number(g.target_amount);
    return t > 0 ? Math.min(100, (Number(g.saved_amount) / t) * 100) : 0;
  }

  remaining() {
    const g = this.goal();
    if (!g) return 0;
    return Math.max(0, Number(g.target_amount) - Number(g.saved_amount));
  }
}
