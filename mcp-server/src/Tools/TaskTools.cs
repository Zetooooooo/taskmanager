using System.ComponentModel;
using System.Text.Json;
using ModelContextProtocol.Server;
using McpServer.Services;

namespace McpServer.Tools;

[McpServerToolType]
public class TaskTools
{
    private readonly TaskServiceClient _client;

    public TaskTools(TaskServiceClient client)
    {
        _client = client;
    }

    [McpServerTool, Description("List tasks with optional filtering by status or priority. Returns paginated results.")]
    public async Task<string> ListTasks(
        [Description("Filter by status: Todo, InProgress, or Done")] string? status = null,
        [Description("Filter by priority: Low, Medium, or High")] string? priority = null,
        [Description("Page number (default: 1)")] int page = 1,
        [Description("Items per page (default: 10, max: 50)")] int pageSize = 10)
    {
        var result = await _client.GetTasksAsync(status, priority, page, Math.Min(pageSize, 50));
        var summary = result.Items.Select(t => new
        {
            t.Id,
            t.Title,
            t.Status,
            t.Priority,
            DueDate = t.DueDate?.ToString("yyyy-MM-dd"),
            t.AssignedUserId
        });
        return JsonSerializer.Serialize(new
        {
            tasks = summary,
            result.TotalCount,
            result.Page,
            result.TotalPages
        }, new JsonSerializerOptions { WriteIndented = true });
    }

    [McpServerTool, Description("Get full details of a specific task by its ID.")]
    public async Task<string> GetTask(
        [Description("The MongoDB ObjectId of the task")] string taskId)
    {
        var task = await _client.GetTaskByIdAsync(taskId);
        if (task is null) return $"Task with ID '{taskId}' not found.";
        return JsonSerializer.Serialize(task, new JsonSerializerOptions { WriteIndented = true });
    }

    [McpServerTool, Description("Create a new task in the task manager.")]
    public async Task<string> CreateTask(
        [Description("Short, descriptive title for the task")] string title,
        [Description("Detailed description of what needs to be done")] string description,
        [Description("Priority level: Low, Medium, or High")] string priority = "Medium",
        [Description("Optional due date in ISO format (e.g. 2025-06-01)")] string? dueDate = null)
    {
        DateTime? due = null;
        if (dueDate is not null && DateTime.TryParse(dueDate, out var parsed))
            due = parsed.ToUniversalTime();

        var task = await _client.CreateTaskAsync(title, description, priority, due);
        return $"Task created successfully!\nID: {task.Id}\nTitle: {task.Title}\nPriority: {task.Priority}";
    }

    [McpServerTool, Description("Update the status of a task. Use this to mark tasks as in-progress or done.")]
    public async Task<string> UpdateTaskStatus(
        [Description("The MongoDB ObjectId of the task to update")] string taskId,
        [Description("New status: Todo, InProgress, or Done")] string status)
    {
        var validStatuses = new[] { "Todo", "InProgress", "Done" };
        if (!validStatuses.Contains(status))
            return $"Invalid status '{status}'. Must be one of: {string.Join(", ", validStatuses)}";

        var task = await _client.UpdateTaskStatusAsync(taskId, status);
        if (task is null) return $"Task '{taskId}' not found or update failed.";
        return $"Task '{task.Title}' status updated to '{task.Status}'.";
    }

    [McpServerTool, Description("Get a summary of all tasks grouped by status. Useful for project overview.")]
    public async Task<string> GetTaskSummary()
    {
        var all = await _client.GetTasksAsync(pageSize: 200);
        var tasks = all.Items.ToList();

        var todo       = tasks.Count(t => t.Status == "Todo");
        var inProgress = tasks.Count(t => t.Status == "InProgress");
        var done       = tasks.Count(t => t.Status == "Done");
        var highPrio   = tasks.Count(t => t.Priority == "High");
        var overdue    = tasks.Count(t => t.DueDate.HasValue && t.DueDate < DateTime.UtcNow && t.Status != "Done");

        return $"""
            Task Manager Summary
            ====================
            Total tasks   : {all.TotalCount}
            
            By status:
              Todo         : {todo}
              In Progress  : {inProgress}
              Done         : {done}
            
            By priority:
              High priority: {highPrio}
            
            Alerts:
              Overdue tasks: {overdue}
            """;
    }
}
