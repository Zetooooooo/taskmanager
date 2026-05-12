import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TaskStateService } from '../../core/services/task-state.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge.component';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent, PriorityBadgeComponent],
  template: `
    <div class="page">
      <a routerLink="/tasks" class="back-link">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M9 11L5 7l4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Vissza
      </a>

      @if (state.loading()) {
        <div class="loading-block"></div>
      } @else if (state.error()) {
        <div class="error-bar">{{ state.error() }}</div>
      } @else if (state.selectedTask(); as task) {
        <div class="detail-card">
          <div class="detail-header">
            <div class="badges">
              <app-priority-badge [priority]="task.priority" />
              <app-status-badge [status]="task.status" />
            </div>
            <div class="actions">
              <a [routerLink]="['/tasks', task.id, 'edit']" class="btn-secondary">Szerkesztés</a>
              <button class="btn-danger" (click)="confirmDelete(task.id)">Törlés</button>
            </div>
          </div>

          <h1 class="detail-title">{{ task.title }}</h1>
          <p class="detail-desc">{{ task.description }}</p>

          <div class="meta-grid">
            <div class="meta-item">
              <span class="meta-label">Létrehozva</span>
              <span class="meta-value">{{ task.createdAt | date:'yyyy. MM. dd. HH:mm' }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Módosítva</span>
              <span class="meta-value">{{ task.updatedAt | date:'yyyy. MM. dd. HH:mm' }}</span>
            </div>
            @if (task.dueDate) {
              <div class="meta-item">
                <span class="meta-label">Határidő</span>
                <span class="meta-value" [class.overdue]="isOverdue(task.dueDate)">
                  {{ task.dueDate | date:'yyyy. MM. dd.' }}
                </span>
              </div>
            }
            @if (task.assignedUserId) {
              <div class="meta-item">
                <span class="meta-label">Hozzárendelve</span>
                <span class="meta-value mono">{{ task.assignedUserId }}</span>
              </div>
            }
          </div>

          <!-- Quick status change -->
          <div class="status-actions">
            <span class="meta-label">Státusz módosítása</span>
            <div class="status-btns">
              @for (s of statuses; track s.value) {
                <button
                  class="status-btn"
                  [class.active]="task.status === s.value"
                  (click)="changeStatus(task.id, s.value)">
                  {{ s.label }}
                </button>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .page { max-width: 720px; margin: 0 auto; padding: 40px 32px; }

    .back-link {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 13px; color: var(--text-muted);
      margin-bottom: 28px; transition: color var(--transition);
      &:hover { color: var(--text); }
    }

    .loading-block {
      height: 300px; border-radius: var(--radius);
      background: linear-gradient(90deg, var(--bg-2) 25%, var(--bg-3) 50%, var(--bg-2) 75%);
      background-size: 200% 100%; animation: shimmer 1.4s infinite;
    }
    @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

    .error-bar {
      background: var(--red-dim); border: 1px solid var(--red);
      color: var(--red); padding: 12px 16px; border-radius: var(--radius-sm); font-size: 13px;
    }

    .detail-card {
      background: var(--bg-2); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 28px;
      display: flex; flex-direction: column; gap: 20px;
    }

    .detail-header { display: flex; align-items: center; justify-content: space-between; }
    .badges { display: flex; gap: 8px; }
    .actions { display: flex; gap: 8px; }

    .btn-secondary {
      font-size: 13px; padding: 7px 14px; border-radius: var(--radius-sm);
      border: 1px solid var(--border-hover); color: var(--text-muted);
      transition: all var(--transition); background: none;
      &:hover { color: var(--text); border-color: var(--text-muted); }
    }
    .btn-danger {
      font-size: 13px; padding: 7px 14px; border-radius: var(--radius-sm);
      border: 1px solid transparent; color: var(--red);
      transition: all var(--transition); background: none; cursor: pointer;
      &:hover { background: var(--red-dim); border-color: var(--red); }
    }

    .detail-title {
      font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 800;
      letter-spacing: -0.03em; line-height: 1.2;
    }
    .detail-desc { font-size: 14px; color: var(--text-muted); line-height: 1.7; }

    .meta-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
    .meta-item { display: flex; flex-direction: column; gap: 4px; }
    .meta-label { font-size: 11px; color: var(--text-dim); font-family: 'DM Mono', monospace; text-transform: uppercase; letter-spacing: 0.06em; }
    .meta-value { font-size: 13px; color: var(--text); &.overdue { color: var(--red); } }
    .mono { font-family: 'DM Mono', monospace; font-size: 12px; }

    .status-actions { display: flex; flex-direction: column; gap: 10px; padding-top: 8px; border-top: 1px solid var(--border); }
    .status-btns { display: flex; gap: 6px; }
    .status-btn {
      font-size: 12px; padding: 6px 12px; border-radius: 20px;
      border: 1px solid var(--border); color: var(--text-muted); background: none; cursor: pointer;
      transition: all var(--transition);
      &:hover { border-color: var(--border-hover); color: var(--text); }
      &.active { background: var(--accent-dim); border-color: var(--accent); color: var(--accent); }
    }
  `]
})
export class TaskDetailComponent implements OnInit {
  readonly state = inject(TaskStateService);
  private readonly route = inject(ActivatedRoute);

  readonly statuses = [
    { value: 'Todo' as const, label: 'Teendő' },
    { value: 'InProgress' as const, label: 'Folyamatban' },
    { value: 'Done' as const, label: 'Kész' }
  ];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.state.loadTaskById(id);
  }

  changeStatus(id: string, status: 'Todo' | 'InProgress' | 'Done'): void {
    this.state.updateTask(id, { status });
  }

  confirmDelete(id: string): void {
    if (confirm('Biztosan törölni szeretnéd ezt a feladatot?')) {
      this.state.deleteTask(id);
    }
  }

  isOverdue(dueDate: string): boolean {
    return new Date(dueDate) < new Date();
  }
}
