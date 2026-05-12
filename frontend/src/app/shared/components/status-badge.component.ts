import { Component, Input } from '@angular/core';
import { TaskStatus } from '../../core/models/task.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="'badge-' + status">{{ label }}</span>`,
  styles: [`
    .badge {
      display: inline-flex; align-items: center;
      font-size: 11px; font-family: 'DM Mono', monospace;
      padding: 3px 8px; border-radius: 20px; border: 1px solid;
      white-space: nowrap;
    }
    .badge-Todo       { color: var(--text-muted); border-color: var(--border-hover); background: var(--bg-3); }
    .badge-InProgress { color: var(--blue); border-color: var(--blue); background: var(--blue-dim); }
    .badge-Done       { color: var(--accent); border-color: var(--accent); background: var(--accent-dim2); }
  `]
})
export class StatusBadgeComponent {
  @Input() status: TaskStatus = 'Todo';
  get label(): string {
    return { Todo: 'Teendő', InProgress: 'Folyamatban', Done: 'Kész' }[this.status] ?? this.status;
  }
}
