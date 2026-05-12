using McpServer.Services;
using McpServer.Tools;

var builder = WebApplication.CreateBuilder(args);

var taskServiceUrl = builder.Configuration["TaskServiceUrl"]
    ?? "http://task-service:8080";

// Register HTTP client for Task Service
builder.Services.AddHttpClient<TaskServiceClient>(client =>
{
    client.BaseAddress = new Uri(taskServiceUrl);
    client.Timeout = TimeSpan.FromSeconds(30);
});

// Register MCP server with SSE transport
builder.Services
    .AddMcpServer()
    .WithHttpTransport()
    .WithToolsFromAssembly();

var app = builder.Build();

app.MapMcp("/mcp");

app.MapGet("/health", () => Results.Ok(new
{
    status = "healthy",
    service = "mcp-server",
    timestamp = DateTime.UtcNow
}));

app.Run();
