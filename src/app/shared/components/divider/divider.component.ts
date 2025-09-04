import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-divider',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="divider-container">
      <div class="divider-line"></div>
      @if (text) {
        <span class="divider-text">{{ text }}</span>
        <div class="divider-line"></div>
      }
    </div>
  `,
  styles: [`
    .divider-container {
      display: flex;
      align-items: center;
      margin: 24px 0;
    }
    
    .divider-line {
      flex: 1;
      height: 1px;
      background-color: var(--ion-border-color);
    }
    
    .divider-text {
      padding: 0 16px;
      color: var(--ion-text-color-secondary);
      font-size: 14px;
      font-weight: 500;
    }
  `]
})
export class DividerComponent {
  @Input() text?: string;
}