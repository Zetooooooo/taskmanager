using UserService.Configuration;
using UserService.Repositories;
using UserService.Services;

var builder = WebApplication.CreateBuilder(args);

var mongoSettings = builder.Configuration
    .GetSection("MongoDb")
    .Get<MongoDbSettings>() ?? throw new InvalidOperationException("MongoDb configuration is missing.");

builder.Services.AddSingleton(mongoSettings);
builder.Services.AddSingleton<IUserRepository, UserRepository>();
builder.Services.AddScoped<IUserService, UserManagementService>();

builder.Services.AddControllers()
    .AddJsonOptions(opts =>
        opts.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter()));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
    c.SwaggerDoc("v1", new() { Title = "User Service API", Version = "v1" }));

builder.Services.AddCors(options =>
    options.AddPolicy("AllowAll", p => p
        .WithOrigins(builder.Configuration["AllowedOrigins"] ?? "http://localhost:4200")
        .AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "User Service v1"));
app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();
app.Run();
