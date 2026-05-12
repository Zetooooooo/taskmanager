using TaskService.Models;
using TaskService.Repositories;

namespace TaskService.Services;

public interface ITaskService
{
    Task<PagedResult<TaskItem>> GetTasksAsync(TaskQueryDto query);
    Task<TaskItem?> GetTaskByIdAsync(string id);
    Task<TaskItem> CreateTaskAsync(CreateTaskDto dto);
    Task<TaskItem?> UpdateTaskAsync(string id, UpdateTaskDto dto);
    Task<bool> DeleteTaskAsync(string id);
}

public class TaskManagementService : ITaskService
{
    private readonly ITaskRepository _repository;

    public TaskManagementService(ITaskRepository repository)
    {
        _repository = repository;
    }

    public Task<PagedResult<TaskItem>> GetTasksAsync(TaskQueryDto query) =>
        _repository.GetAllAsync(query);

    public Task<TaskItem?> GetTaskByIdAsync(string id) =>
        _repository.GetByIdAsync(id);

    public async Task<TaskItem> CreateTaskAsync(CreateTaskDto dto)
    {
        var task = new TaskItem
        {
            Title = dto.Title,
            Description = dto.Description,
            Priority = dto.Priority,
            AssignedUserId = dto.AssignedUserId,
            DueDate = dto.DueDate,
            Status = Models.TaskStatus.Todo,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        return await _repository.CreateAsync(task);
    }

    public async Task<TaskItem?> UpdateTaskAsync(string id, UpdateTaskDto dto)
    {
        var existing = await _repository.GetByIdAsync(id);
        if (existing is null) return null;

        if (dto.Title is not null) existing.Title = dto.Title;
        if (dto.Description is not null) existing.Description = dto.Description;
        if (dto.Status.HasValue) existing.Status = dto.Status.Value;
        if (dto.Priority.HasValue) existing.Priority = dto.Priority.Value;
        if (dto.AssignedUserId is not null) existing.AssignedUserId = dto.AssignedUserId;
        if (dto.DueDate.HasValue) existing.DueDate = dto.DueDate;

        return await _repository.UpdateAsync(id, existing);
    }

    public Task<bool> DeleteTaskAsync(string id) =>
        _repository.DeleteAsync(id);
}
