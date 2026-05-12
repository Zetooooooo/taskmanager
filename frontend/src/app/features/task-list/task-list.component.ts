import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskStateService } from '../../core/services/task-state.service';
import { TaskStatus, TaskPriority } from '../../core/models/task.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, StatusBadgeComponent, PriorityBadgeComponent],
  template: `
    <div class="page">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Feladatok</h1>
          <p class="page-sub">{{ state.totalCount() }} feladat összesen</p>
        </div>
        <a routerLink="/tasks/new" class="btn-primary">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          Új feladat
        </a>
      </div>

      <!-- Filters -->
      <div class="filters">
        <div class="filter-group">
          <span class="filter-label">Státusz</span>
          <div class="filter-pills">
            <button class="pill" [class.active]="!activeStatus()" (click)="setStatus(undefined)">Összes</button>
            <button class="pill" [class.active]="activeStatus() === 'Todo'" (click)="setStatus('Todo')">Teendő</button>
            <button class="pill" [class.active]="activeStatus() === 'InProgress'" (click)="setStatus('InProgress')">Folyamatban</button>
            <button class="pill" [class.active]="activeStatus() === 'Done'" (click)="setStatus('Done')">Kész</button>
          </div>
        </div>
        <div class="filter-group">
          <span class="filter-label">Prioritás</span>
          <div class="filter-pills">
            <button class="pill" [class.active]="!activePriority()" (click)="setPriority(undefined)">Összes</button>
            <button class="pill priority-high" [class.active]="activePriority() === 'High'" (click)="setPriority('High')">Magas</button>
            <button class="pill priority-med" [class.active]="activePriority() === 'Medium'" (click)="setPriority('Medium')">Közepes</button>
            <button class="pill priority-low" [class.active]="activePriority() === 'Low'" (click)="setPriority('Low')">Alacsony</button>
          </div>
        </div>
      </div>

      <!-- Error -->
      @if (state.error()) {
        <div class="error-bar">
          <span>{{ state.error() }}</span>
          <button (click)="state.clearError()">✕</button>
        </div>
      }

      <!-- Loading skeleton -->
      @if (state.loading()) {
        <div class="task-grid">
          @for (i of [1,2,3,4,5,6]; track i) {
            <div class="task-card skeleton"></div>
          }
        </div>
      }

      <!-- Empty state -->
      @else if (state.isEmpty()) {
        <div class="empty-state">
          <div class="empty-icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect x="6" y="4" width="20" height="24" rx="3" stroke="currentColor" stroke-width="1.5"/>
              <path d="M11 11h10M11 16h7M11 21h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <p class="empty-title">Nincsenek feladatok</p>
          <p class="empty-sub">Hozz létre egy újat a kezdéshez.</p>
          <a routerLink="/tasks/new" class="btn-primary" style="margin-top:16px">Első feladat létrehozása</a>
        </div>
      }

      <!-- Task grid -->
      @else {
        <div class="task-grid">
          @for (task of state.tasks(); track task.id) {
            <a [routerLink]="['/tasks', task.id]" class="task-card">
              <div class="task-card-header">
                <app-priority-badge [priority]="task.priority" />
                <app-status-badge [status]="task.status" />
              </div>
              <h3 class="task-title">{{ task.title }}</h3>
              <p class="task-desc">{{ task.description }}</p>
              <div class="task-card-footer">
                @if (task.dueDate) {
                  <span class="task-due" [class.overdue]="isOverdue(task.dueDate)">
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                      <circle cx="6" cy="6" r="5" stroke="currentColor" stroke-width="1.2"/>
                      <path d="M6 3.5V6l1.5 1.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
                    </svg>
                    {{ task.dueDate | date:'MMM d' }}
                  </span>
                }
                <span class="task-date">{{ task.createdAt | date:'MMM d, y' }}</span>
              </div>
            </a>
          }
        </div>

        <!-- Pagination -->
        @if (state.totalPages() > 1) {
          <div class="pagination">
            <button class="page-btn" [disabled]="state.currentPage() === 1" (click)="prevPage()">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9 11L5 7l4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            @for (p of pages(); track p) {
              <button class="page-btn" [class.current]="p === state.currentPage()" (click)="goToPage(p)">{{ p }}</button>
            }
            <button class="page-btn" [disabled]="state.currentPage() === state.totalPages()" (click)="nextPage()">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M5 11l4-4-4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <span class="page-info">{{ state.currentPage() }} / {{ state.totalPages() }}</span>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .page { max-width: 1100px; margin: 0 auto; padding: 40px 32px; }

    .page-header {
      display: flex; align-items: flex-start; justify-content: space-between;
      margin-bottom: 32px;
    }
    .page-title { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 800; letter-spacing: -0.03em; }
    .page-sub { color: var(--text-muted); font-size: 13px; margin-top: 4px; }

    .btn-primary {
      display: inline-flex; align-items: center; gap: 6px;
      background: var(--accent); color: var(--bg);
      font-size: 13px; font-weight: 500;
      padding: 9px 16px; border-radius: var(--radius-sm);
      transition: opacity var(--transition);
      white-space: nowrap;
      &:hover { opacity: 0.88; }
    }

    .filters {
      display: flex; gap: 24px; flex-wrap: wrap;
      margin-bottom: 28px; padding-bottom: 24px;
      border-bottom: 1px solid var(--border);
    }
    .filter-group { display: flex; align-items: center; gap: 10px; }
    .filter-label { font-size: 12px; color: var(--text-dim); font-family: 'DM Mono', monospace; text-transform: uppercase; letter-spacing: 0.06em; }
    .filter-pills { display: flex; gap: 4px; }
    .pill {
      font-size: 12px; font-weight: 400; color: var(--text-muted);
      padding: 5px 10px; border-radius: 20px;
      border: 1px solid transparent;
      transition: all var(--transition); cursor: pointer; background: none;
      &:hover { color: var(--text); border-color: var(--border-hover); }
      &.active { color: var(--text); border-color: var(--border-hover); background: var(--bg-3); }
    }
    .pill.priority-high.active { color: var(--red); border-color: var(--red); background: var(--red-dim); }
    .pill.priority-med.active  { color: var(--orange); border-color: var(--orange); background: var(--orange-dim); }
    .pill.priority-low.active  { color: var(--text-muted); border-color: var(--border-hover); }

    .error-bar {
      display: flex; align-items: center; justify-content: space-between;
      background: var(--red-dim); border: 1px solid var(--red);
      color: var(--red); padding: 10px 16px; border-radius: var(--radius-sm);
      font-size: 13px; margin-bottom: 24px;
      button { color: var(--red); font-size: 16px; cursor: pointer; background: none; border: none; }
    }

    .task-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px;
    }

    .task-card {
      display: flex; flex-direction: column; gap: 10px;
      background: var(--bg-2); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 18px;
      transition: border-color var(--transition), transform var(--transition);
      cursor: pointer;
      &:hover { border-color: var(--border-hover); transform: translateY(-1px); }
    }
    .skeleton {
      height: 148px; cursor: default;
      background: linear-gradient(90deg, var(--bg-2) 25%, var(--bg-3) 50%, var(--bg-2) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
      &:hover { transform: none; border-color: var(--border); }
    }
    @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

    .task-card-header { display: flex; align-items: center; justify-content: space-between; }
    .task-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 600; line-height: 1.3; }
    .task-desc {
      font-size: 13px; color: var(--text-muted); line-height: 1.5;
      overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
    }
    .task-card-footer { display: flex; align-items: center; justify-content: space-between; margin-top: auto; }
    .task-date { font-size: 11px; color: var(--text-dim); font-family: 'DM Mono', monospace; }
    .task-due {
      display: flex; align-items: center; gap: 4px;
      font-size: 11px; color: var(--text-muted); font-family: 'DM Mono', monospace;
      &.overdue { color: var(--red); }
    }

    .empty-state {
      display: flex; flex-direction: column; align-items: center;
      padding: 80px 24px; color: var(--text-muted); text-align: center;
    }
    .empty-icon { color: var(--text-dim); margin-bottom: 16px; }
    .empty-title { font-family: 'Syne', sans-serif; font-size: 17px; font-weight: 700; color: var(--text); }
    .empty-sub { font-size: 13px; margin-top: 6px; }

    .pagination {
      display: flex; align-items: center; justify-content: center; gap: 4px;
      margin-top: 32px;
    }
    .page-btn {
      width: 34px; height: 34px; border-radius: var(--radius-sm);
      border: 1px solid var(--border); background: none; color: var(--text-muted);
      font-size: 13px; display: flex; align-items: center; justify-content: center;
      transition: all var(--transition); cursor: pointer;
      &:hover:not(:disabled) { border-color: var(--border-hover); color: var(--text); background: var(--bg-3); }
      &.current { background: var(--accent); color: var(--bg); border-color: var(--accent); font-weight: 500; }
      &:disabled { opacity: 0.3; cursor: not-allowed; }
    }
    .page-info { font-size: 12px; color: var(--text-dim); font-family: 'DM Mono', monospace; margin-left: 8px; }
  `]
})
export class TaskListComponent implements OnInit {
  readonly state = inject(TaskStateService);
  readonly activeStatus = signal<TaskStatus | undefined>(undefined);
  readonly activePriority = signal<TaskPriority | undefined>(undefined);

  ngOnInit(): void { this.state.loadTasks(); }

  setStatus(s?: TaskStatus): void {
    this.activeStatus.set(s);
    this.state.setFilter(s, this.activePriority());
  }

  setPriority(p?: TaskPriority): void {
    this.activePriority.set(p);
    this.state.setFilter(this.activeStatus(), p);
  }

  isOverdue(dueDate: string): boolean {
    return new Date(dueDate) < new Date();
  }

  pages(): number[] {
    return Array.from({ length: this.state.totalPages() }, (_, i) => i + 1);
  }

  prevPage(): void { this.state.setPage(this.state.currentPage() - 1); }
  nextPage(): void { this.state.setPage(this.state.currentPage() + 1); }
  goToPage(p: number): void { this.state.setPage(p); }
}
