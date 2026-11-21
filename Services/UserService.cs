using System.Security.Cryptography;
using System.Text;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.DTOs.Common;
using QuanlyPhongtapGymFitnessClub.Models;
using QuanlyPhongtapGymFitnessClub.Repositories;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    /// <summary>
    /// Lớp Service xử lý logic nghiệp vụ cho Hội viên (Users)
    /// </summary>
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepo;

        public UserService(IUserRepository userRepo)
        {
            _userRepo = userRepo;
        }

        public async Task<PagedResult<UserResponseDto>> GetAllAsync(UserQueryParameters queryParams)
        {
            var pagedUsers = await _userRepo.GetAllAsync(queryParams);
            var mappedItems = pagedUsers.Items.Select(MapToResponseDto).ToList();

            return new PagedResult<UserResponseDto>(
                mappedItems,
                pagedUsers.TotalCount,
                pagedUsers.PageNumber,
                pagedUsers.PageSize
            );
        }

        public async Task<UserResponseDto?> GetByIdAsync(int id)
        {
            var user = await _userRepo.GetByIdAsync(id);
            return user == null ? null : MapToResponseDto(user);
        }

        public async Task<(bool IsSuccess, string Message, UserResponseDto? Data)> RegisterAsync(UserRegisterDto request)
        {
            var existingUser = await _userRepo.GetByUsernameOrEmailAsync(request.Username, request.Email);
            if (existingUser != null)
            {
                return (false, "Username hoặc Email đã được sử dụng.", null);
            }

            CreatePasswordHash(request.Password, out byte[] passwordHash, out byte[] passwordSalt);

            var packageCode = string.IsNullOrWhiteSpace(request.MembershipPackage) ? "Basic" : request.MembershipPackage.Trim();
            var pkg = await _userRepo.GetPackageByCodeAsync(packageCode);
            int durationMonths = pkg?.DurationMonths ?? GetDefaultDurationMonths(packageCode);
            int includedPt = pkg?.IncludedPtSessions ?? GetDefaultPtSessions(packageCode);

            var newUser = new User
            {
                Username            = request.Username.Trim(),
                Email               = request.Email.Trim(),
                PasswordHash        = passwordHash,
                PasswordSalt        = passwordSalt,
                FullName            = request.FullName.Trim(),
                Phone               = request.Phone.Trim(),
                Gender              = request.Gender ?? "Male",
                DateOfBirth         = request.DateOfBirth,
                Address             = request.Address ?? string.Empty,
                HeightCm            = request.HeightCm,
                WeightKg            = request.WeightKg,
                HealthNotes         = request.HealthNotes,
                FitnessGoal         = request.FitnessGoal,
                MembershipPackage   = pkg?.Code ?? packageCode,
                MembershipStatus    = "Active",
                MembershipStartDate = DateTime.UtcNow,
                MembershipEndDate   = DateTime.UtcNow.AddMonths(durationMonths),
                RemainingPtSessions = includedPt,
                IsActive            = true,
                IsDeleted           = false,
                CreatedAt           = DateTime.UtcNow
            };

            await _userRepo.AddAsync(newUser);
            await _userRepo.SaveChangesAsync();

            return (true, "Đăng ký hội viên thành công!", MapToResponseDto(newUser));
        }

        public async Task<(bool IsSuccess, string Message)> UpdateAsync(int id, UserUpdateDto request)
        {
            var user = await _userRepo.GetByIdAsync(id);
            if (user == null)
            {
                return (false, $"Không tìm thấy người dùng có Id = {id}");
            }

            if (!string.IsNullOrWhiteSpace(request.Email) && request.Email != user.Email)
            {
                var existing = await _userRepo.GetByUsernameOrEmailAsync(string.Empty, request.Email);
                if (existing != null && existing.Id != id)
                {
                    return (false, "Email đã được sử dụng bởi người dùng khác.");
                }
                user.Email = request.Email.Trim();
            }

            if (!string.IsNullOrWhiteSpace(request.FullName))          user.FullName            = request.FullName.Trim();
            if (!string.IsNullOrWhiteSpace(request.Phone))             user.Phone               = request.Phone.Trim();
            if (request.Address != null)                               user.Address             = request.Address;
            if (request.HeightCm.HasValue)                             user.HeightCm            = request.HeightCm.Value;
            if (request.WeightKg.HasValue)                             user.WeightKg            = request.WeightKg.Value;
            if (request.FitnessGoal != null)                           user.FitnessGoal         = request.FitnessGoal;
            if (request.HealthNotes != null)                           user.HealthNotes         = request.HealthNotes;
            if (!string.IsNullOrWhiteSpace(request.MembershipPackage)) user.MembershipPackage   = request.MembershipPackage.Trim();
            if (!string.IsNullOrWhiteSpace(request.MembershipStatus))  user.MembershipStatus    = request.MembershipStatus.Trim();
            if (request.RemainingPtSessions.HasValue)                  user.RemainingPtSessions = request.RemainingPtSessions.Value;
            if (request.IsActive.HasValue)                             user.IsActive            = request.IsActive.Value;
            user.UpdatedAt = DateTime.UtcNow;

            _userRepo.Update(user);
            await _userRepo.SaveChangesAsync();

            return (true, $"Cập nhật thành công hội viên Id = {id}");
        }

        public async Task<(bool IsSuccess, string Message)> DeleteAsync(int id)
        {
            var user = await _userRepo.GetByIdAsync(id);
            if (user == null)
            {
                return (false, $"Không tìm thấy người dùng có Id = {id}");
            }

            _userRepo.Delete(user);
            await _userRepo.SaveChangesAsync();

            return (true, $"Đã xóa hội viên Id = {id}");
        }

        public async Task<(bool IsSuccess, string Message, UserResponseDto? Data)> RenewMembershipAsync(int id, RenewMembershipDto request)
        {
            var user = await _userRepo.GetByIdAsync(id);
            if (user == null)
            {
                return (false, $"Không tìm thấy hội viên có Id = {id}", null);
            }

            var packageCode = string.IsNullOrWhiteSpace(request.PackageCode) ? user.MembershipPackage : request.PackageCode.Trim();
            var pkg = await _userRepo.GetPackageByCodeAsync(packageCode);
            int durationMonths = pkg?.DurationMonths ?? GetDefaultDurationMonths(packageCode);
            int includedPt = pkg?.IncludedPtSessions ?? GetDefaultPtSessions(packageCode);
            string resolvedCode = pkg?.Code ?? packageCode;

            var baseDate = (user.MembershipEndDate.HasValue && user.MembershipEndDate.Value > DateTime.UtcNow)
                ? user.MembershipEndDate.Value
                : DateTime.UtcNow;

            if (!user.MembershipStartDate.HasValue || user.MembershipStatus != "Active")
            {
                user.MembershipStartDate = DateTime.UtcNow;
            }

            user.MembershipPackage   = resolvedCode;
            user.MembershipStatus    = "Active";
            user.MembershipEndDate   = baseDate.AddMonths(durationMonths);
            user.RemainingPtSessions += includedPt;
            user.UpdatedAt           = DateTime.UtcNow;

            _userRepo.Update(user);
            await _userRepo.SaveChangesAsync();

            return (true, $"Đã gia hạn gói '{resolvedCode}' (+{durationMonths} tháng, +{includedPt} buổi PT) cho hội viên {user.FullName}.", MapToResponseDto(user));
        }

        public async Task<(bool IsSuccess, string Message, UserResponseDto? Data)> UsePtSessionAsync(int id)
        {
            var user = await _userRepo.GetByIdAsync(id);
            if (user == null)
            {
                return (false, $"Không tìm thấy hội viên có Id = {id}", null);
            }

            if (user.MembershipEndDate.HasValue && user.MembershipEndDate.Value < DateTime.UtcNow)
            {
                user.MembershipStatus = "Expired";
                user.UpdatedAt = DateTime.UtcNow;
                _userRepo.Update(user);
                await _userRepo.SaveChangesAsync();
                return (false, "Thẻ hội viên đã hết hạn. Vui lòng gia hạn gói tập trước khi sử dụng buổi PT.", null);
            }

            if (!string.Equals(user.MembershipStatus, "Active", StringComparison.OrdinalIgnoreCase))
            {
                return (false, $"Thẻ hội viên đang ở trạng thái '{user.MembershipStatus}', không thể điểm danh PT.", null);
            }

            if (user.RemainingPtSessions <= 0)
            {
                return (false, "Hội viên đã hết số buổi tập PT. Vui lòng gia hạn hoặc nâng cấp gói tập.", null);
            }

            user.RemainingPtSessions -= 1;
            user.UpdatedAt = DateTime.UtcNow;

            _userRepo.Update(user);
            await _userRepo.SaveChangesAsync();

            return (true, $"Điểm danh PT thành công! Hội viên {user.FullName} còn {user.RemainingPtSessions} buổi PT.", MapToResponseDto(user));
        }

        // ================= HELPER METHODS =================
        private static int GetDefaultDurationMonths(string code) => code.ToUpperInvariant() switch
        {
            "DIAMOND" => 12,
            "VIP" => 3,
            _ => 1
        };

        private static int GetDefaultPtSessions(string code) => code.ToUpperInvariant() switch
        {
            "DIAMOND" => 24,
            "VIP" => 6,
            _ => 0
        };

        private static UserResponseDto MapToResponseDto(User user)
        {
            var effectiveStatus = user.MembershipStatus;
            if (string.Equals(effectiveStatus, "Active", StringComparison.OrdinalIgnoreCase)
                && user.MembershipEndDate.HasValue
                && user.MembershipEndDate.Value < DateTime.UtcNow)
            {
                effectiveStatus = "Expired";
            }

            return new UserResponseDto
            {
                Id                  = user.Id,
                Username            = user.Username,
                Email               = user.Email,
                FullName            = user.FullName,
                Phone               = user.Phone,
                Gender              = user.Gender,
                DateOfBirth         = user.DateOfBirth,
                Address             = user.Address,
                HeightCm            = user.HeightCm,
                WeightKg            = user.WeightKg,
                HealthNotes         = user.HealthNotes,
                FitnessGoal         = user.FitnessGoal,
                MembershipPackage   = user.MembershipPackage,
                MembershipStatus    = effectiveStatus,
                MembershipStartDate = user.MembershipStartDate,
                MembershipEndDate   = user.MembershipEndDate,
                RemainingPtSessions = user.RemainingPtSessions,
                AssignedTrainerId   = user.AssignedTrainerId,
                AssignedTrainerName = user.AssignedTrainer?.FullName,
                IsActive            = user.IsActive,
                CreatedAt           = user.CreatedAt,
                LastLoginAt         = user.LastLoginAt
            };
        }

        private static void CreatePasswordHash(string password, out byte[] passwordHash, out byte[] passwordSalt)
        {
            using var hmac = new HMACSHA512();
            passwordSalt = hmac.Key;
            passwordHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
        }
    }
}
