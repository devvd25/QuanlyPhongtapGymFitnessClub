using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Models;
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
        private readonly AppDbContext _db;
        private readonly IConfiguration _configuration;
        private readonly IAuditService _auditService;

        public AuthService(
            IAuthRepository authRepository,
            AppDbContext db,
            IConfiguration configuration,
            IAuditService auditService)
        {
            _authRepository = authRepository;
            _db = db;
            _configuration = configuration;
            _auditService = auditService;
        }

        public async Task<string?> LoginAsync(UserLoginDto dto)
        {
            var result = await LoginWithRefreshAsync(dto);
            return result?.Token;
        }

        public async Task<AuthResultDto?> LoginWithRefreshAsync(UserLoginDto dto, string? ipAddress = null)
        {
            var adminUsername = _configuration["AdminAccount:Username"] ?? "admin";
            var adminPassword = _configuration["AdminAccount:Password"] ?? "Admin@123";
            var adminFullName = _configuration["AdminAccount:FullName"] ?? "Nguyễn Hoàng Nam";

            // 1. Tài khoản Quản trị viên (Admin)
            if (dto.Username == adminUsername && dto.Password == adminPassword)
            {
                return await IssueTokensAsync(0, adminUsername, adminFullName, "Admin", ipAddress);
            }

            // 2. Tài khoản Nhân viên (Staff)
            var staff = await _db.Staffs.FirstOrDefaultAsync(
                s => (s.Username == dto.Username || s.Email == dto.Username) && s.IsActive);
            if (staff != null && staff.PasswordHash != null && staff.PasswordSalt != null)
            {
                if (VerifyHash(dto.Password, staff.PasswordHash, staff.PasswordSalt))
                {
                    return await IssueTokensAsync(staff.Id, staff.Username, staff.FullName, "Staff", ipAddress);
                }
            }

            // 3. Tài khoản Huấn luyện viên (Trainer)
            var trainer = await _db.Trainers.FirstOrDefaultAsync(
                t => (t.Username == dto.Username || t.Email == dto.Username) && t.IsActive);
            if (trainer != null && trainer.PasswordHash != null && trainer.PasswordSalt != null)
            {
                if (VerifyHash(dto.Password, trainer.PasswordHash, trainer.PasswordSalt))
                {
                    return await IssueTokensAsync(trainer.Id, trainer.Username, trainer.FullName, "Trainer", ipAddress);
                }
            }

            // 4. Tài khoản Hội viên (Member)
            var user = await _authRepository.GetByUsernameAsync(dto.Username);
            if (user == null || !user.IsActive)
            {
                return null;
            }

            if (!VerifyHash(dto.Password, user.PasswordHash, user.PasswordSalt))
            {
                return null;
            }

            await _authRepository.UpdateLastLoginAsync(user);
            return await IssueTokensAsync(user.Id, user.Username, user.FullName, "Member", ipAddress);
        }

        public async Task<AuthResultDto?> RefreshTokenAsync(string refreshToken, string? ipAddress = null)
        {
            if (string.IsNullOrWhiteSpace(refreshToken)) return null;

            var stored = await _db.RefreshTokens.FirstOrDefaultAsync(rt => rt.Token == refreshToken);
            if (stored == null || !stored.IsActive)
            {
                return null;
            }

            // Khôi phục đúng FullName theo vai trò khi xoay vòng Refresh Token
            var adminFullName = _configuration["AdminAccount:FullName"] ?? "Nguyễn Hoàng Nam";
            string resolvedFullName = stored.Role switch
            {
                "Admin" => adminFullName,
                "Staff" => (await _db.Staffs.AsNoTracking().FirstOrDefaultAsync(s => s.Id == stored.AccountId))?.FullName ?? stored.Username,
                "Trainer" => (await _db.Trainers.AsNoTracking().FirstOrDefaultAsync(t => t.Id == stored.AccountId))?.FullName ?? stored.Username,
                _ => (await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == stored.AccountId && !u.IsDeleted))?.FullName ?? stored.Username
            };

            // Rotate refresh token
            var nextResult = await IssueTokensAsync(stored.AccountId, stored.Username, resolvedFullName, stored.Role, ipAddress);
            stored.RevokedAt = DateTime.UtcNow;
            stored.ReplacedByToken = nextResult.RefreshToken;
            await _db.SaveChangesAsync();

            return nextResult;
        }

        public async Task<bool> RevokeRefreshTokenAsync(string refreshToken)
        {
            if (string.IsNullOrWhiteSpace(refreshToken)) return false;

            var stored = await _db.RefreshTokens.FirstOrDefaultAsync(rt => rt.Token == refreshToken);
            if (stored == null || stored.RevokedAt != null) return false;

            stored.RevokedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
            return true;
        }

        public async Task<(bool IsSuccess, string Message)> ChangePasswordAsync(string username, string role, ChangePasswordDto dto)
        {
            if (role == "Admin")
            {
                return (false, "Tài khoản Admin hệ thống được quản lý qua biến môi trường / appsettings.");
            }

            if (role == "Staff")
            {
                var staff = await _db.Staffs.FirstOrDefaultAsync(s => s.Username == username);
                if (staff == null) return (false, "Không tìm thấy tài khoản nhân viên.");
                if (staff.PasswordHash != null && staff.PasswordSalt != null &&
                    !VerifyHash(dto.CurrentPassword, staff.PasswordHash, staff.PasswordSalt))
                {
                    return (false, "Mật khẩu hiện tại không chính xác.");
                }
                CreateHash(dto.NewPassword, out var hash, out var salt);
                staff.PasswordHash = hash;
                staff.PasswordSalt = salt;
                staff.UpdatedAt = DateTime.UtcNow;
                await _db.SaveChangesAsync();
                await _auditService.LogAsync(username, role, "CHANGE_PASSWORD", "Staff", staff.Id.ToString(), "Nhân viên đổi mật khẩu.");
                return (true, "Đổi mật khẩu thành công.");
            }

            if (role == "Trainer")
            {
                var trainer = await _db.Trainers.FirstOrDefaultAsync(t => t.Username == username);
                if (trainer == null) return (false, "Không tìm thấy tài khoản huấn luyện viên.");
                if (trainer.PasswordHash != null && trainer.PasswordSalt != null &&
                    !VerifyHash(dto.CurrentPassword, trainer.PasswordHash, trainer.PasswordSalt))
                {
                    return (false, "Mật khẩu hiện tại không chính xác.");
                }
                CreateHash(dto.NewPassword, out var hash, out var salt);
                trainer.PasswordHash = hash;
                trainer.PasswordSalt = salt;
                trainer.UpdatedAt = DateTime.UtcNow;
                await _db.SaveChangesAsync();
                await _auditService.LogAsync(username, role, "CHANGE_PASSWORD", "Trainer", trainer.Id.ToString(), "HLV đổi mật khẩu.");
                return (true, "Đổi mật khẩu thành công.");
            }

            var user = await _db.Users.FirstOrDefaultAsync(u => u.Username == username && !u.IsDeleted);
            if (user == null) return (false, "Không tìm thấy tài khoản hội viên.");
            if (!VerifyHash(dto.CurrentPassword, user.PasswordHash, user.PasswordSalt))
            {
                return (false, "Mật khẩu hiện tại không chính xác.");
            }

            CreateHash(dto.NewPassword, out var newHash, out var newSalt);
            user.PasswordHash = newHash;
            user.PasswordSalt = newSalt;
            user.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
            await _auditService.LogAsync(username, role, "CHANGE_PASSWORD", "User", user.Id.ToString(), "Hội viên đổi mật khẩu.");

            return (true, "Đổi mật khẩu thành công.");
        }

        public async Task<object?> GetCurrentAccountAsync(string username, string role)
        {
            if (role == "Admin")
            {
                var adminFullName = _configuration["AdminAccount:FullName"] ?? "Nguyễn Hoàng Nam";
                return new { id = 0, username, fullName = adminFullName, email = "admin@pulsefit.vn", phone = "0905000001", role = "Admin" };
            }

            if (role == "Staff")
            {
                var st = await _db.Staffs.AsNoTracking().FirstOrDefaultAsync(s => s.Username == username);
                return st == null ? null : new
                {
                    id = st.Id, username = st.Username, fullName = st.FullName, email = st.Email,
                    phone = st.Phone, role = "Staff", department = st.Department, workShift = st.WorkShift, isOnDuty = st.IsOnDuty
                };
            }

            if (role == "Trainer")
            {
                var tr = await _db.Trainers.AsNoTracking().FirstOrDefaultAsync(t => t.Username == username);
                return tr == null ? null : new
                {
                    id = tr.Id, username = tr.Username, fullName = tr.FullName, email = tr.Email,
                    phone = tr.Phone, role = "Trainer", specialty = tr.Specialty, rating = tr.Rating
                };
            }

            var user = await _db.Users.Include(u => u.AssignedTrainer).AsNoTracking()
                .FirstOrDefaultAsync(u => u.Username == username && !u.IsDeleted);
            if (user == null) return null;

            return new
            {
                id = user.Id,
                username = user.Username,
                fullName = user.FullName,
                email = user.Email,
                phone = user.Phone,
                role = "Member",
                memberCardCode = user.MemberCardCode ?? $"GYM-{user.Id:D5}",
                membershipPackage = user.MembershipPackage,
                membershipStatus = user.MembershipStatus,
                membershipStartDate = user.MembershipStartDate,
                membershipEndDate = user.MembershipEndDate,
                remainingPtSessions = user.RemainingPtSessions,
                heightCm = user.HeightCm,
                weightKg = user.WeightKg,
                fitnessGoal = user.FitnessGoal,
                assignedTrainerId = user.AssignedTrainerId,
                assignedTrainerName = user.AssignedTrainer?.FullName,
                lastLoginAt = user.LastLoginAt
            };
        }

        private async Task<AuthResultDto> IssueTokensAsync(
            int userId,
            string username,
            string fullName,
            string role,
            string? ipAddress)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var secretKey = Encoding.UTF8.GetBytes(jwtSettings["SecretKey"] ?? "Scretkey123456789123456789123456789123456789");
            var expiryMinutes = double.TryParse(jwtSettings["ExpiryMinutes"], out double exp) ? exp : 60;
            var refreshExpiryDays = int.TryParse(jwtSettings["RefreshTokenExpiryDays"], out int rDays) ? rDays : 7;

            var expiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes);

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
                new Claim(JwtRegisteredClaimNames.Name, username),
                new Claim("role", role),
                new Claim("fullName", fullName)
            };

            var key = new SymmetricSecurityKey(secretKey);
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var tokenObj = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"] ?? "https://localhost:7003",
                audience: jwtSettings["Audience"] ?? "https://localhost:7003",
                claims: claims,
                expires: expiresAt,
                signingCredentials: creds
            );

            var accessToken = new JwtSecurityTokenHandler().WriteToken(tokenObj);
            var refreshTokenStr = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

            _db.RefreshTokens.Add(new RefreshToken
            {
                Token     = refreshTokenStr,
                Username  = username,
                Role      = role,
                AccountId = userId,
                ExpiresAt = DateTime.UtcNow.AddDays(refreshExpiryDays),
                CreatedAt = DateTime.UtcNow,
                IpAddress = ipAddress
            });
            await _db.SaveChangesAsync();

            return new AuthResultDto
            {
                Token        = accessToken,
                RefreshToken = refreshTokenStr,
                UserId       = userId,
                Username     = username,
                FullName     = fullName,
                Role         = role,
                ExpiresAt    = expiresAt
            };
        }

        public static void CreateHash(string password, out byte[] hash, out byte[] salt)
        {
            using var hmac = new HMACSHA512();
            salt = hmac.Key;
            hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
        }

        public static bool VerifyHash(string password, byte[] storedHash, byte[] storedSalt)
        {
            using var hmac = new HMACSHA512(storedSalt);
            return hmac.ComputeHash(Encoding.UTF8.GetBytes(password)).SequenceEqual(storedHash);
        }
    }
}
