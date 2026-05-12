export type TaskStatus = 'Todo' | 'InProgress' | 'Done';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedUserId: string | null;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
}

export interface CreateTaskDto {
  title: string;
  description: string;
  priority: TaskPriority;
  assignedUserId: string | null;
  dueDate: string | null;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedUserId?: string | null;
  dueDate?: string | null;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TaskQueryParams {
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedUserId?: string;
  page?: number;
  pageSize?: number;
}
