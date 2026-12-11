using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.DTOs.Common;
using QuanlyPhongtapGymFitnessClub.Models;
using QuanlyPhongtapGymFitnessClub.Repositories;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepo;
        private readonly AppDbContext _db;

        public UserService(IUserRepository userRepo, AppDbContext db)
        {
            _userRepo = userRepo;
            _db = db;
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
            var trimmedUsername = request.Username.Trim();
            var trimmedEmail = request.Email.Trim();

            var existingUser = await _userRepo.GetByUsernameOrEmailAsync(trimmedUsername, trimmedEmail);
            if (existingUser != null)
            {
                return (false, "Username hoặc Email đã được sử dụng.", null);
            }

            var uLower = trimmedUsername.ToLowerInvariant();
            var eLower = trimmedEmail.ToLowerInvariant();
            if (uLower == "admin"
                || await _db.Staffs.AnyAsync(s => s.Username.ToLower() == uLower || s.Email.ToLower() == eLower)
                || await _db.Trainers.AnyAsync(t => t.Username.ToLower() == uLower || t.Email.ToLower() == eLower))
            {
                return (false, "Username hoặc Email đã được sử dụng trong hệ thống.", null);
            }

            if (request.DateOfBirth.HasValue)
            {
                var today = DateTime.UtcNow.Date;
                var dob = request.DateOfBirth.Value.Date;
                if (dob > today || dob < today.AddYears(-110))
                {
                    return (false, "Ngày sinh không hợp lệ.", null);
                }
            }

            CreatePasswordHash(request.Password, out byte[] passwordHash, out byte[] passwordSalt);

            var packageCode = string.IsNullOrWhiteSpace(request.MembershipPackage) ? "Basic" : request.MembershipPackage.Trim();
            var pkg = await _userRepo.GetPackageByCodeAsync(packageCode);
            int durationMonths = pkg?.DurationMonths ?? GetDefaultDurationMonths(packageCode);
            int includedPt = pkg?.IncludedPtSessions ?? GetDefaultPtSessions(packageCode);

            var newUser = new User
            {
                Username            = trimmedUsername,
                Email               = trimmedEmail,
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

            // Gán mã thẻ hội viên QR duy nhất
            newUser.MemberCardCode = $"GYM-{newUser.Id:D5}";
            _userRepo.Update(newUser);

            // Nếu có chỉ số chiều cao & cân nặng ban đầu -> ghi nhận mốc BodyMetric đầu tiên
            if (newUser.HeightCm.HasValue && newUser.WeightKg.HasValue && newUser.HeightCm > 0 && newUser.WeightKg > 0)
            {
                double hM = newUser.HeightCm.Value / 100.0;
                double bmi = Math.Round(newUser.WeightKg.Value / (hM * hM), 1);
                _db.BodyMetrics.Add(new BodyMetric
                {
                    UserId     = newUser.Id,
                    RecordedAt = DateTime.UtcNow,
                    HeightCm   = newUser.HeightCm.Value,
                    WeightKg   = newUser.WeightKg.Value,
                    Bmi        = bmi,
                    Notes      = "Chỉ số ban đầu khi đăng ký hội viên"
                });
            }

            await _db.SaveChangesAsync();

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
            if (pkg == null)
            {
                return (false, $"Gói tập '{packageCode}' không tồn tại hoặc đã ngừng cung cấp.", null);
            }

            int durationMonths = pkg.DurationMonths;
            int includedPt = pkg.IncludedPtSessions;
            string resolvedCode = pkg.Code;
            decimal pkgPrice = pkg.Price;

            // Xác thực mã khuyến mãi trước khi thay đổi dữ liệu
            decimal discount = 0;
            PromoCode? appliedPromo = null;
            if (request.CreateInvoice && !string.IsNullOrWhiteSpace(request.PromoCode))
            {
                var codeUpper = request.PromoCode.Trim().ToUpperInvariant();
                appliedPromo = await _db.PromoCodes.FirstOrDefaultAsync(p => p.Code.ToUpper() == codeUpper);
                var now = DateTime.UtcNow;

                if (appliedPromo == null || !appliedPromo.IsActive || now < appliedPromo.ValidFrom || now > appliedPromo.ValidTo)
                {
                    return (false, $"Mã khuyến mãi '{codeUpper}' không hợp lệ hoặc đã hết hạn.", null);
                }
                if (appliedPromo.UsedCount >= appliedPromo.MaxUsage)
                {
                    return (false, $"Mã khuyến mãi '{codeUpper}' đã hết lượt sử dụng.", null);
                }
                if (pkgPrice < appliedPromo.MinOrderAmount)
                {
                    return (false, $"Đơn hàng tối thiểu {appliedPromo.MinOrderAmount:N0} VNĐ mới được dùng mã '{codeUpper}'.", null);
                }

                discount = appliedPromo.DiscountType == "Percent"
                    ? Math.Round(pkgPrice * appliedPromo.DiscountValue / 100m, 0)
                    : Math.Min(pkgPrice, appliedPromo.DiscountValue);
                appliedPromo.UsedCount += 1;
            }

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
            if (string.IsNullOrWhiteSpace(user.MemberCardCode))
                user.MemberCardCode = $"GYM-{user.Id:D5}";
            user.UpdatedAt           = DateTime.UtcNow;

            _userRepo.Update(user);

            // Tự động ghi nhận hóa đơn doanh thu gói tập
            if (request.CreateInvoice)
            {
                var finalTotal = Math.Max(0, pkgPrice - discount);
                var invCode = $"INV-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";

                _db.Invoices.Add(new Invoice
                {
                    InvoiceCode         = invCode,
                    InvoiceType         = "Renewal",
                    UserId              = user.Id,
                    StaffId             = request.StaffId,
                    MembershipPackageId = pkg.Id,
                    PromoCodeId         = appliedPromo?.Id,
                    SubTotalAmount      = pkgPrice,
                    DiscountAmount      = discount,
                    TotalAmount         = finalTotal,
                    PaymentMethod       = string.IsNullOrWhiteSpace(request.PaymentMethod) ? "Transfer" : request.PaymentMethod,
                    Status              = "Paid",
                    Notes               = $"Gia hạn / nâng cấp gói {resolvedCode} (+{durationMonths} tháng, +{includedPt} buổi PT)",
                    CreatedAt           = DateTime.UtcNow
                });
            }

            await _db.SaveChangesAsync();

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
                MemberCardCode      = string.IsNullOrWhiteSpace(user.MemberCardCode) ? $"GYM-{user.Id:D5}" : user.MemberCardCode,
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
