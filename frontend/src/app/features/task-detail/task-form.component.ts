import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TaskStateService } from '../../core/services/task-state.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page">
      <a routerLink="/tasks" class="back-link">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M9 11L5 7l4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Vissza
      </a>

      <div class="form-card">
        <h1 class="form-title">{{ isEdit ? 'Feladat szerkesztése' : 'Új feladat' }}</h1>

        @if (state.error()) {
          <div class="error-bar">{{ state.error() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form">

          <div class="field">
            <label class="label">Cím <span class="required">*</span></label>
            <input class="input" formControlName="title" placeholder="Mi a feladat neve?" [class.invalid]="isInvalid('title')"/>
            @if (isInvalid('title')) { <span class="hint error">Cím megadása kötelező.</span> }
          </div>

          <div class="field">
            <label class="label">Leírás</label>
            <textarea class="input textarea" formControlName="description" placeholder="Részletezd a feladatot..." rows="4"></textarea>
          </div>

          <div class="row">
            <div class="field">
              <label class="label">Prioritás</label>
              <select class="input select" formControlName="priority">
                <option value="Low">Alacsony</option>
                <option value="Medium">Közepes</option>
                <option value="High">Magas</option>
              </select>
            </div>

            @if (isEdit) {
              <div class="field">
                <label class="label">Státusz</label>
                <select class="input select" formControlName="status">
                  <option value="Todo">Teendő</option>
                  <option value="InProgress">Folyamatban</option>
                  <option value="Done">Kész</option>
                </select>
              </div>
            }
          </div>

          <div class="field">
            <label class="label">Határidő</label>
            <input class="input" formControlName="dueDate" type="datetime-local"/>
          </div>

          <div class="form-actions">
            <a routerLink="/tasks" class="btn-secondary">Mégse</a>
            <button type="submit" class="btn-primary" [disabled]="state.loading()">
              @if (state.loading()) { Mentés... }
              @else { {{ isEdit ? 'Mentés' : 'Létrehozás' }} }
            </button>
          </div>

        </form>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 600px; margin: 0 auto; padding: 40px 32px; }

    .back-link {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 13px; color: var(--text-muted);
      margin-bottom: 28px; transition: color var(--transition);
      &:hover { color: var(--text); }
    }

    .form-card {
      background: var(--bg-2); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 28px;
    }

    .form-title {
      font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800;
      letter-spacing: -0.03em; margin-bottom: 24px;
    }

    .error-bar {
      background: var(--red-dim); border: 1px solid var(--red);
      color: var(--red); padding: 10px 14px; border-radius: var(--radius-sm);
      font-size: 13px; margin-bottom: 20px;
    }

    .form { display: flex; flex-direction: column; gap: 18px; }
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .field { display: flex; flex-direction: column; gap: 6px; }

    .label {
      font-size: 12px; color: var(--text-muted);
      font-family: 'DM Mono', monospace; text-transform: uppercase; letter-spacing: 0.06em;
    }
    .required { color: var(--red); }

    .input {
      background: var(--bg-3); border: 1px solid var(--border);
      color: var(--text); border-radius: var(--radius-sm);
      padding: 10px 12px; font-size: 14px; width: 100%;
      transition: border-color var(--transition);
      outline: none;
      &:focus { border-color: var(--accent); }
      &.invalid { border-color: var(--red); }
      &::placeholder { color: var(--text-dim); }
    }
    .textarea { resize: vertical; min-height: 96px; }
    .select { cursor: pointer; appearance: none; background-image: url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%237a7c82' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; padding-right: 32px; }

    .hint { font-size: 11px; }
    .hint.error { color: var(--red); }

    .form-actions { display: flex; justify-content: flex-end; gap: 8px; padding-top: 8px; }

    .btn-secondary {
      font-size: 13px; padding: 9px 16px; border-radius: var(--radius-sm);
      border: 1px solid var(--border-hover); color: var(--text-muted);
      transition: all var(--transition); background: none;
      &:hover { color: var(--text); }
    }
    .btn-primary {
      font-size: 13px; font-weight: 500; padding: 9px 20px;
      border-radius: var(--radius-sm); background: var(--accent); color: var(--bg);
      transition: opacity var(--transition); border: none; cursor: pointer;
      &:hover:not(:disabled) { opacity: 0.88; }
      &:disabled { opacity: 0.5; cursor: not-allowed; }
    }
  `]
})
export class TaskFormComponent implements OnInit {
  readonly state = inject(TaskStateService);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  isEdit = false;
  private taskId = '';

  form = this.fb.group({
    title:       ['', [Validators.required, Validators.minLength(1)]],
    description: [''],
    priority:    ['Medium'],
    status:      ['Todo'],
    dueDate:     [null as string | null]
  });

  ngOnInit(): void {
    this.taskId = this.route.snapshot.paramMap.get('id') ?? '';
    this.isEdit = !!this.taskId && this.route.snapshot.url.some(s => s.path === 'edit');

    if (this.isEdit) {
      this.state.loadTaskById(this.taskId);
      const t = this.state.selectedTask();
      if (t) {
        this.form.patchValue({
          title: t.title,
          description: t.description,
          priority: t.priority,
          status: t.status,
          dueDate: t.dueDate ? t.dueDate.slice(0, 16) : null
        });
      }
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.value;
    const dueDate = v.dueDate ? new Date(v.dueDate).toISOString() : null;

    if (this.isEdit) {
      this.state.updateTask(this.taskId, {
        title: v.title ?? undefined,
        description: v.description ?? undefined,
        priority: v.priority as any,
        status: v.status as any,
        dueDate
      });
    } else {
      this.state.createTask({
        title: v.title!,
        description: v.description ?? '',
        priority: (v.priority ?? 'Medium') as any,
        assignedUserId: null,
        dueDate
      });
    }
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }
}
