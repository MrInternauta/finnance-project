import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="flex flex-col items-center justify-center py-10 text-center">
      <div class="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
        <ion-icon [name]="icon" class="text-3xl text-slate-400 dark:text-slate-500"></ion-icon>
      </div>
      <p class="mt-4 text-base font-semibold text-slate-700 dark:text-slate-200">{{ title }}</p>
      <p *ngIf="message" class="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">{{ message }}</p>
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() icon = 'file-tray-outline';
  @Input() title = '';
  @Input() message = '';
}
