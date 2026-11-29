import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-button',
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss'],
})
export class ButtonComponent {
  @Input() label!: string;
  @Output() clicked = new EventEmitter<string>();
  @Input() disabled?: boolean;
  @Input() outline?: boolean;
  @Input() size?: 'small' | 'large' = 'small';
  @Input() icon?: string;
  @Input() type: 'button' | 'submit' = 'button';
  @Input() loading?: boolean;

  click() {
    if (!this.disabled && !this.loading) {
      this.clicked.emit(this.label);
    }
  }
}
