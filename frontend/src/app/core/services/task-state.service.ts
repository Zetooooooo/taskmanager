import { Injectable, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { TaskApiService } from './task-api.service';
import {
  TaskItem, CreateTaskDto, UpdateTaskDto, TaskQueryParams, TaskStatus, TaskPriority
} from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskStateService {
  private readonly api = inject(TaskApiService);
  private readonly router = inject(Router);

  // State signals
  readonly tasks = signal<TaskItem[]>([]);
  readonly selectedTask = signal<TaskItem | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly totalCount = signal(0);
  readonly totalPages = signal(0);
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);
  readonly filterStatus = signal<TaskStatus | undefined>(undefined);
  readonly filterPriority = signal<TaskPriority | undefined>(undefined);

  readonly isEmpty = computed(() => !this.loading() && this.tasks().length === 0);

  loadTasks(): void {
    this.loading.set(true);
    this.error.set(null);
    const params: TaskQueryParams = {
      page: this.currentPage(),
      pageSize: this.pageSize(),
      status: this.filterStatus(),
      priority: this.filterPriority()
    };
    this.api.getTasks(params).subscribe({
      next: result => {
        this.tasks.set(result.items);
        this.totalCount.set(result.totalCount);
        this.totalPages.set(result.totalPages);
        this.loading.set(false);
      },
      error: err => {
        this.error.set('Nem sikerült betölteni a feladatokat.');
        this.loading.set(false);
        console.error(err);
      }
    });
  }

  loadTaskById(id: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.getTaskById(id).subscribe({
      next: task => { this.selectedTask.set(task); this.loading.set(false); },
      error: () => { this.error.set('Feladat nem található.'); this.loading.set(false); }
    });
  }

  createTask(dto: CreateTaskDto): void {
    this.loading.set(true);
    this.api.createTask(dto).subscribe({
      next: task => {
        this.tasks.update(tasks => [task, ...tasks]);
        this.loading.set(false);
        this.router.navigate(['/tasks']);
      },
      error: () => { this.error.set('Nem sikerült létrehozni a feladatot.'); this.loading.set(false); }
    });
  }

  updateTask(id: string, dto: UpdateTaskDto): void {
    this.loading.set(true);
    this.api.updateTask(id, dto).subscribe({
      next: updated => {
        this.tasks.update(tasks => tasks.map(t => t.id === id ? updated : t));
        this.selectedTask.set(updated);
        this.loading.set(false);
      },
      error: () => { this.error.set('Nem sikerült frissíteni a feladatot.'); this.loading.set(false); }
    });
  }

  deleteTask(id: string): void {
    this.api.deleteTask(id).subscribe({
      next: () => {
        this.tasks.update(tasks => tasks.filter(t => t.id !== id));
        this.router.navigate(['/tasks']);
      },
      error: () => this.error.set('Nem sikerült törölni a feladatot.')
    });
  }

  setPage(page: number): void {
    this.currentPage.set(page);
    this.loadTasks();
  }

  setFilter(status?: TaskStatus, priority?: TaskPriority): void {
    this.filterStatus.set(status);
    this.filterPriority.set(priority);
    this.currentPage.set(1);
    this.loadTasks();
  }

  clearError(): void { this.error.set(null); }
}
