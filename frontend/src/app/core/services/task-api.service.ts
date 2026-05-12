import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  TaskItem,
  CreateTaskDto,
  UpdateTaskDto,
  PagedResult,
  TaskQueryParams
} from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.taskServiceUrl}/api/tasks`;

  getTasks(params: TaskQueryParams = {}): Observable<PagedResult<TaskItem>> {
    let httpParams = new HttpParams();
    if (params.status)         httpParams = httpParams.set('status', params.status);
    if (params.priority)       httpParams = httpParams.set('priority', params.priority);
    if (params.assignedUserId) httpParams = httpParams.set('assignedUserId', params.assignedUserId);
    if (params.page)           httpParams = httpParams.set('page', params.page.toString());
    if (params.pageSize)       httpParams = httpParams.set('pageSize', params.pageSize.toString());
    return this.http.get<PagedResult<TaskItem>>(this.baseUrl, { params: httpParams });
  }

  getTaskById(id: string): Observable<TaskItem> {
    return this.http.get<TaskItem>(`${this.baseUrl}/${id}`);
  }

  createTask(dto: CreateTaskDto): Observable<TaskItem> {
    return this.http.post<TaskItem>(this.baseUrl, dto);
  }

  updateTask(id: string, dto: UpdateTaskDto): Observable<TaskItem> {
    return this.http.put<TaskItem>(`${this.baseUrl}/${id}`, dto);
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
