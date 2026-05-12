using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace McpServer.Services;

public class TaskItem
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string Priority { get; set; } = string.Empty;
    public string? AssignedUserId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? DueDate { get; set; }
}

public class PagedResult<T>
{
    public IEnumerable<T> Items { get; set; } = [];
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}

public class TaskServiceClient
{
    private readonly HttpClient _http;

    public TaskServiceClient(HttpClient http)
    {
        _http = http;
    }

    public async Task<PagedResult<TaskItem>> GetTasksAsync(
        string? status = null,
        string? priority = null,
        int page = 1,
        int pageSize = 20)
    {
        var query = new List<string>();
        if (status is not null)   query.Add($"status={status}");
        if (priority is not null) query.Add($"priority={priority}");
        query.Add($"page={page}");
        query.Add($"pageSize={pageSize}");

        var url = $"/api/tasks?{string.Join('&', query)}";
        var result = await _http.GetFromJsonAsync<PagedResult<TaskItem>>(url);
        return result ?? new PagedResult<TaskItem>();
    }

    public async Task<TaskItem?> GetTaskByIdAsync(string id) =>
        await _http.GetFromJsonAsync<TaskItem>($"/api/tasks/{id}");

    public async Task<TaskItem?> UpdateTaskStatusAsync(string id, string status)
    {
        var response = await _http.PutAsJsonAsync($"/api/tasks/{id}", new { status });
        if (!response.IsSuccessStatusCode) return null;
        return await response.Content.ReadFromJsonAsync<TaskItem>();
    }

    public async Task<TaskItem> CreateTaskAsync(
        string title, string description, string priority, DateTime? dueDate)
    {
        var dto = new { title, description, priority, assignedUserId = (string?)null, dueDate };
        var response = await _http.PostAsJsonAsync("/api/tasks", dto);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<TaskItem>())!;
    }
}
