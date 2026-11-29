import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  template: `
    <div class="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <div class="flex items-center gap-2">
        <ion-icon *ngIf="icon" [name]="icon" [style.color]="iconColor" class="text-xl"></ion-icon>
        <p class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{{ label }}</p>
      </div>
      <p class="mt-2 truncate text-xl font-bold" [ngClass]="amountClass">{{ amount | currency }}</p>
    </div>
  `,
})
export class StatCardComponent {
  @Input() label = '';
  @Input() amount: number | null | undefined = 0;
  @Input() tone: 'income' | 'expense' | 'neutral' = 'neutral';
  @Input() icon?: string;
  @Input() iconColor?: string;

  get amountClass(): string {
    switch (this.tone) {
      case 'income':
        return 'text-income';
      case 'expense':
        return 'text-expense';
      default:
        return 'text-slate-800 dark:text-slate-100';
    }
  }
}
