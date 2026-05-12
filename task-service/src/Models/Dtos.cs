namespace TaskService.Models;

public record CreateTaskDto(
    string Title,
    string Description,
    TaskPriority Priority,
    string? AssignedUserId,
    DateTime? DueDate
);

public record UpdateTaskDto(
    string? Title,
    string? Description,
    TaskStatus? Status,
    TaskPriority? Priority,
    string? AssignedUserId,
    DateTime? DueDate
);

public record TaskQueryDto(
    TaskStatus? Status,
    TaskPriority? Priority,
    string? AssignedUserId,
    int Page = 1,
    int PageSize = 10
);

public record PagedResult<T>(
    IEnumerable<T> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages
);
