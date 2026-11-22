using QuanlyPhongtapGymFitnessClub.DTOs;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    public class AuthResultDto
    {
        public string Token { get; set; } = string.Empty;
        public string RefreshToken { get; set; } = string.Empty;
        public int UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Role { get; set; } = "Member";
        public DateTime ExpiresAt { get; set; }
    }

    public interface IAuthService
    {
        Task<string?> LoginAsync(UserLoginDto dto);
        Task<AuthResultDto?> LoginWithRefreshAsync(UserLoginDto dto, string? ipAddress = null);
        Task<AuthResultDto?> RefreshTokenAsync(string refreshToken, string? ipAddress = null);
        Task<bool> RevokeRefreshTokenAsync(string refreshToken);
        Task<(bool IsSuccess, string Message)> ChangePasswordAsync(string username, string role, ChangePasswordDto dto);
        Task<object?> GetCurrentAccountAsync(string username, string role);
    }
}
