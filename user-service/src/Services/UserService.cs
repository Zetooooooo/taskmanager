using UserService.Models;
using UserService.Repositories;

namespace UserService.Services;

public interface IUserService
{
    Task<IEnumerable<User>> GetAllUsersAsync();
    Task<User?> GetUserByIdAsync(string id);
    Task<User> CreateUserAsync(CreateUserDto dto);
    Task<User?> UpdateUserAsync(string id, UpdateUserDto dto);
    Task<bool> DeleteUserAsync(string id);
}

public class UserManagementService : IUserService
{
    private readonly IUserRepository _repository;

    public UserManagementService(IUserRepository repository)
    {
        _repository = repository;
    }

    public Task<IEnumerable<User>> GetAllUsersAsync() =>
        _repository.GetAllAsync();

    public Task<User?> GetUserByIdAsync(string id) =>
        _repository.GetByIdAsync(id);

    public async Task<User> CreateUserAsync(CreateUserDto dto)
    {
        var initials = GenerateInitials(dto.Name);
        var user = new User
        {
            Name = dto.Name,
            Email = dto.Email,
            AvatarInitials = initials,
            CreatedAt = DateTime.UtcNow
        };
        return await _repository.CreateAsync(user);
    }

    public async Task<User?> UpdateUserAsync(string id, UpdateUserDto dto)
    {
        var existing = await _repository.GetByIdAsync(id);
        if (existing is null) return null;

        if (dto.Name is not null)
        {
            existing.Name = dto.Name;
            existing.AvatarInitials = GenerateInitials(dto.Name);
        }
        if (dto.Email is not null) existing.Email = dto.Email;

        return await _repository.UpdateAsync(id, existing);
    }

    public Task<bool> DeleteUserAsync(string id) =>
        _repository.DeleteAsync(id);

    private static string GenerateInitials(string name)
    {
        var parts = name.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return parts.Length >= 2
            ? $"{parts[0][0]}{parts[^1][0]}".ToUpper()
            : name[..Math.Min(2, name.Length)].ToUpper();
    }
}
