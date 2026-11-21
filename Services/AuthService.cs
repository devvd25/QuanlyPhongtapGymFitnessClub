using Microsoft.IdentityModel.Tokens;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Repositories;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    public class AuthService : IAuthService
    {
        private readonly IAuthRepository _authRepository;
        private readonly IConfiguration _configuration;

        public AuthService(IAuthRepository authRepository, IConfiguration configuration)
        {
            _authRepository = authRepository;
            _configuration = configuration;
        }

        public async Task<string?> LoginAsync(UserLoginDto dto)
        {
            var adminUsername = _configuration["AdminAccount:Username"] ?? "admin";
            var adminPassword = _configuration["AdminAccount:Password"] ?? "Admin@123";

            // 1. Kiểm tra tài khoản Admin quản trị viên
            if (dto.Username == adminUsername && dto.Password == adminPassword)
            {
                return GenerateJwtToken(0, adminUsername, "Admin");
            }

            // 2. Tìm kiếm người dùng trong Database thông qua AuthRepository
            var user = await _authRepository.GetByUsernameAsync(dto.Username);

            if (user == null || !user.IsActive)
            {
                return null; // Không tìm thấy user hoặc tài khoản đã bị khóa
            }

            // 3. Băm lại mật khẩu với PasswordSalt của user và đối chiếu
            using var hmac = new HMACSHA512(user.PasswordSalt);
            var computedHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(dto.Password));

            if (!computedHash.SequenceEqual(user.PasswordHash))
            {
                return null;
            }

            // 4. Cập nhật thời điểm đăng nhập gần nhất
            await _authRepository.UpdateLastLoginAsync(user);

            // 5. Tạo JWT Token cho Hội viên (Member)
            return GenerateJwtToken(user.Id, user.Username, "Member");
        }

        private string GenerateJwtToken(int userId, string username, string role)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var secretKey = Encoding.UTF8.GetBytes(jwtSettings["SecretKey"] ?? "Scretkey123456789123456789123456789123456789");

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
                new Claim(JwtRegisteredClaimNames.Name, username),
                new Claim("role", role)
            };

            var key = new SymmetricSecurityKey(secretKey);
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var expiryMinutes = double.TryParse(jwtSettings["ExpiryMinutes"], out double exp) ? exp : 60;

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"] ?? "https://localhost:7003",
                audience: jwtSettings["Audience"] ?? "https://localhost:7003",
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
