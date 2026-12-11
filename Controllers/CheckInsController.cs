using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Models;
using QuanlyPhongtapGymFitnessClub.Services;
using System.Security.Claims;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Kiểm soát ra vào phòng tập bằng QR Code / Mã thẻ hội viên (Check-in / Check-out)
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin,Staff")]
    public class CheckInsController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IAuditService _audit;

        public CheckInsController(AppDbContext db, IAuditService audit)
        {
            _db = db;
            _audit = audit;
        }

        [HttpGet]
        public async Task<IActionResult> GetHistory([FromQuery] int? userId, [FromQuery] int limit = 50)
        {
            var query = _db.CheckInLogs
                .Include(c => c.User)
                .Include(c => c.Staff)
                .AsNoTracking()
                .AsQueryable();

            if (userId.HasValue)
                query = query.Where(c => c.UserId == userId.Value);

            var logs = await query
                .OrderByDescending(c => c.CheckInTime)
                .Take(Math.Clamp(limit, 1, 200))
                .Select(c => new
                {
                    id = c.Id,
                    userId = c.UserId,
                    userFullName = c.User != null ? c.User.FullName : "Không xác định",
                    username = c.User != null ? c.User.Username : null,
                    membershipPackage = c.User != null ? c.User.MembershipPackage : null,
                    memberCardCode = c.MemberCardCode,
                    staffId = c.StaffId,
                    staffName = c.Staff != null ? c.Staff.FullName : null,
                    checkInTime = c.CheckInTime,
                    checkOutTime = c.CheckOutTime,
                    checkInType = c.CheckInType,
                    status = c.Status,
                    note = c.Note
                })
                .ToListAsync();

            return Ok(logs);
        }

        [HttpGet("live")]
        public async Task<IActionResult> GetLiveStatus()
        {
            var todayStart = DateTime.UtcNow.Date;
            var todayLogs = await _db.CheckInLogs
                .Include(c => c.User)
                .AsNoTracking()
                .Where(c => c.CheckInTime >= todayStart)
                .OrderByDescending(c => c.CheckInTime)
                .ToListAsync();

            var currentlyInside = todayLogs
                .Where(c => c.Status == "Granted" && c.CheckOutTime == null)
                .ToList();

            var peakHours = todayLogs
                .Where(c => c.Status == "Granted")
                .GroupBy(c => c.CheckInTime.ToLocalTime().Hour)
                .OrderBy(g => g.Key)
                .Select(g => new { hour = $"{g.Key:D2}:00", count = g.Count() })
                .ToList();

            return Ok(new
            {
                liveOccupancy = currentlyInside.Count,
                todayTotalGranted = todayLogs.Count(c => c.Status == "Granted"),
                todayTotalDenied = todayLogs.Count(c => c.Status == "Denied"),
                peakHours,
                activeCheckIns = currentlyInside.Select(c => new
                {
                    id = c.Id,
                    userId = c.UserId,
                    userFullName = c.User?.FullName ?? "Khách",
                    memberCardCode = c.MemberCardCode,
                    membershipPackage = c.User?.MembershipPackage,
                    checkInTime = c.CheckInTime,
                    checkInType = c.CheckInType
                })
            });
        }

        [HttpPost("scan")]
        public async Task<IActionResult> Scan([FromBody] CheckInScanDto dto)
        {
            var term = dto.Identifier.Trim();
            var termLower = term.ToLower();
            int? parsedCardId = null;
            if (termLower.StartsWith("gym-") && int.TryParse(termLower.Substring(4), out int idVal))
            {
                parsedCardId = idVal;
            }

            var user = await _db.Users
                .Include(u => u.AssignedTrainer)
                .FirstOrDefaultAsync(u => !u.IsDeleted && (
                    (u.MemberCardCode != null && u.MemberCardCode.ToLower() == termLower)
                    || u.Username.ToLower() == termLower
                    || u.Phone == term
                    || u.Email.ToLower() == termLower
                    || (parsedCardId.HasValue && u.Id == parsedCardId.Value)
                ));

            if (user == null)
            {
                return NotFound(new
                {
                    granted = false,
                    message = $"Không tìm thấy hội viên với mã/tài khoản '{term}'."
                });
            }

            if (string.IsNullOrWhiteSpace(user.MemberCardCode))
            {
                user.MemberCardCode = $"GYM-{user.Id:D5}";
            }

            var now = DateTime.UtcNow;
            var todayStart = now.Date;
            bool isExpired = user.MembershipEndDate.HasValue && user.MembershipEndDate.Value < now;
            if (isExpired && user.MembershipStatus == "Active")
            {
                user.MembershipStatus = "Expired";
                user.UpdatedAt = now;
            }

            bool granted = user.IsActive && user.MembershipStatus == "Active" && !isExpired;
            int daysRemaining = user.MembershipEndDate.HasValue
                ? Math.Max(0, (int)Math.Ceiling((user.MembershipEndDate.Value - now).TotalDays))
                : 0;

            // Chống Double Check-in trong ngày khi hội viên vẫn đang tập (chưa check-out)
            var existingActive = await _db.CheckInLogs.FirstOrDefaultAsync(
                c => c.UserId == user.Id
                  && c.CheckInTime >= todayStart
                  && c.Status == "Granted"
                  && c.CheckOutTime == null);

            if (granted && existingActive != null)
            {
                var localCheckInTime = DateTime.SpecifyKind(existingActive.CheckInTime, DateTimeKind.Utc).ToLocalTime();
                return Ok(new
                {
                    id = existingActive.Id,
                    granted = true,
                    alreadyCheckedIn = true,
                    status = "Granted",
                    message = $"Hội viên {user.FullName} hiện đang có mặt trong phòng tập (vào lúc {localCheckInTime:HH:mm}).",
                    daysRemaining,
                    expiringSoon = daysRemaining <= 7,
                    member = new
                    {
                        id = user.Id,
                        fullName = user.FullName,
                        username = user.Username,
                        memberCardCode = user.MemberCardCode,
                        membershipPackage = user.MembershipPackage,
                        membershipStatus = user.MembershipStatus,
                        membershipEndDate = user.MembershipEndDate,
                        remainingPtSessions = user.RemainingPtSessions,
                        assignedTrainerName = user.AssignedTrainer?.FullName
                    },
                    checkInTime = existingActive.CheckInTime
                });
            }

            string reason = granted
                ? "Chào mừng hội viên! Cửa kiểm soát đã mở."
                : !user.IsActive
                    ? "Tài khoản hội viên đang bị khóa."
                    : isExpired
                        ? "Thẻ hội viên đã hết hạn. Vui lòng gia hạn tại quầy lễ tân."
                        : $"Thẻ hội viên đang ở trạng thái '{user.MembershipStatus}'.";

            var actor = User.FindFirstValue("name") ?? "reception";
            var actorRole = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? "Staff";
            int? resolvedStaffId = dto.StaffId;
            if (!resolvedStaffId.HasValue && actorRole == "Staff")
            {
                var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
                if (int.TryParse(sub, out int staffUid) && staffUid > 0)
                {
                    resolvedStaffId = staffUid;
                }
            }

            var log = new CheckInLog
            {
                UserId         = user.Id,
                StaffId        = resolvedStaffId,
                MemberCardCode = user.MemberCardCode,
                CheckInTime    = now,
                CheckInType    = string.IsNullOrWhiteSpace(dto.CheckInType) ? "GymFloor" : dto.CheckInType,
                Status         = granted ? "Granted" : "Denied",
                Note           = reason
            };

            _db.CheckInLogs.Add(log);
            await _db.SaveChangesAsync();

            await _audit.LogAsync(actor, actorRole, "CHECKIN", "User", user.Id.ToString(), $"{log.Status}: {user.FullName} ({user.MemberCardCode})");

            return Ok(new
            {
                id = log.Id,
                granted,
                alreadyCheckedIn = false,
                status = log.Status,
                message = reason,
                daysRemaining,
                expiringSoon = granted && daysRemaining <= 7,
                member = new
                {
                    id = user.Id,
                    fullName = user.FullName,
                    username = user.Username,
                    memberCardCode = user.MemberCardCode,
                    membershipPackage = user.MembershipPackage,
                    membershipStatus = user.MembershipStatus,
                    membershipEndDate = user.MembershipEndDate,
                    remainingPtSessions = user.RemainingPtSessions,
                    assignedTrainerName = user.AssignedTrainer?.FullName
                },
                checkInTime = log.CheckInTime
            });
        }

        [HttpPost("{id:int}/checkout")]
        public async Task<IActionResult> CheckOut(int id)
        {
            var log = await _db.CheckInLogs.FirstOrDefaultAsync(c => c.Id == id);
            if (log == null)
                return NotFound(new { message = $"Không tìm thấy lượt check-in Id = {id}" });

            if (log.CheckOutTime.HasValue)
                return BadRequest(new { message = "Lượt tập này đã check-out trước đó." });

            log.CheckOutTime = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return Ok(new { message = "Check-out thành công!", checkOutTime = log.CheckOutTime });
        }
    }
}
