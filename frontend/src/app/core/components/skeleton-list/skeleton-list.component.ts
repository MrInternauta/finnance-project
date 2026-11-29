import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-skeleton-list',
  template: `
    <div class="space-y-2">
      <div
        *ngFor="let row of rows"
        class="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <ion-skeleton-text animated class="h-10 w-10 rounded-xl"></ion-skeleton-text>
        <div class="flex-1 space-y-2">
          <ion-skeleton-text animated class="w-3/5 h-3"></ion-skeleton-text>
          <ion-skeleton-text animated class="w-2/5 h-2"></ion-skeleton-text>
        </div>
        <ion-skeleton-text animated class="w-16 h-3"></ion-skeleton-text>
      </div>
    </div>
  `,
})
export class SkeletonListComponent {
  @Input() count = 5;
  get rows(): number[] {
    return Array.from({ length: this.count });
  }
}
