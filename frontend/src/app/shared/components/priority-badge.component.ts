import { Component, Input } from '@angular/core';
import { TaskPriority } from '../../core/models/task.model';

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  template: `<span class="badge" [class]="'badge-' + priority">{{ label }}</span>`,
  styles: [`
    .badge {
      display: inline-flex; align-items: center; gap: 4px;
      font-size: 11px; font-family: 'DM Mono', monospace;
      padding: 3px 8px; border-radius: 20px; border: 1px solid;
      white-space: nowrap;
    }
    .badge-High   { color: var(--red);    border-color: var(--red);    background: var(--red-dim);    }
    .badge-Medium { color: var(--orange); border-color: var(--orange); background: var(--orange-dim); }
    .badge-Low    { color: var(--text-dim); border-color: var(--border); background: transparent;     }
  `]
})
export class PriorityBadgeComponent {
  @Input() priority: TaskPriority = 'Medium';
  get label(): string {
    return { High: '↑ Magas', Medium: '— Közepes', Low: '↓ Alacsony' }[this.priority] ?? this.priority;
  }
}
