using MongoDB.Driver;
using TaskService.Configuration;
using TaskService.Models;

namespace TaskService.Repositories;

public interface ITaskRepository
{
    Task<PagedResult<TaskItem>> GetAllAsync(TaskQueryDto query);
    Task<TaskItem?> GetByIdAsync(string id);
    Task<TaskItem> CreateAsync(TaskItem task);
    Task<TaskItem?> UpdateAsync(string id, TaskItem task);
    Task<bool> DeleteAsync(string id);
}

public class TaskRepository : ITaskRepository
{
    private readonly IMongoCollection<TaskItem> _tasks;

    public TaskRepository(MongoDbSettings settings)
    {
        var client = new MongoClient(settings.ConnectionString);
        var database = client.GetDatabase(settings.DatabaseName);
        _tasks = database.GetCollection<TaskItem>(settings.TasksCollectionName);

        // Indexes for common queries
        var indexKeys = Builders<TaskItem>.IndexKeys
            .Ascending(t => t.Status)
            .Ascending(t => t.Priority);
        _tasks.Indexes.CreateOne(new CreateIndexModel<TaskItem>(indexKeys));
    }

    public async Task<PagedResult<TaskItem>> GetAllAsync(TaskQueryDto query)
    {
        var filter = BuildFilter(query);

        var totalCount = await _tasks.CountDocumentsAsync(filter);
        var totalPages = (int)Math.Ceiling(totalCount / (double)query.PageSize);

        var items = await _tasks
            .Find(filter)
            .SortByDescending(t => t.CreatedAt)
            .Skip((query.Page - 1) * query.PageSize)
            .Limit(query.PageSize)
            .ToListAsync();

        return new PagedResult<TaskItem>(
            items,
            (int)totalCount,
            query.Page,
            query.PageSize,
            totalPages
        );
    }

    public async Task<TaskItem?> GetByIdAsync(string id) =>
        await _tasks.Find(t => t.Id == id).FirstOrDefaultAsync();

    public async Task<TaskItem> CreateAsync(TaskItem task)
    {
        await _tasks.InsertOneAsync(task);
        return task;
    }

    public async Task<TaskItem?> UpdateAsync(string id, TaskItem task)
    {
        task.UpdatedAt = DateTime.UtcNow;
        var result = await _tasks.ReplaceOneAsync(t => t.Id == id, task);
        return result.ModifiedCount > 0 ? task : null;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var result = await _tasks.DeleteOneAsync(t => t.Id == id);
        return result.DeletedCount > 0;
    }

    private static FilterDefinition<TaskItem> BuildFilter(TaskQueryDto query)
    {
        var builder = Builders<TaskItem>.Filter;
        var filters = new List<FilterDefinition<TaskItem>>();

        if (query.Status.HasValue)
            filters.Add(builder.Eq(t => t.Status, query.Status.Value));

        if (query.Priority.HasValue)
            filters.Add(builder.Eq(t => t.Priority, query.Priority.Value));

        if (!string.IsNullOrEmpty(query.AssignedUserId))
            filters.Add(builder.Eq(t => t.AssignedUserId, query.AssignedUserId));

        return filters.Count > 0 ? builder.And(filters) : builder.Empty;
    }
}
