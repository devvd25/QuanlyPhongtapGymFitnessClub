using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Models;
using System.Security.Claims;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Quản lý Lịch Lớp học nhóm (Yoga, HIIT, Boxing, Zumba...) và Đặt chỗ chống quá tải
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class ClassesController : ControllerBase
    {
        private readonly AppDbContext _db;

        public ClassesController(AppDbContext db)
        {
            _db = db;
        }

        [AllowAnonymous]
        [HttpGet("public")]
        public async Task<IActionResult> GetPublicUpcoming()
        {
            var classes = await _db.GymClasses
                .Include(c => c.Trainer)
                .Include(c => c.Bookings)
                .AsNoTracking()
                .Where(c => c.Status == "Scheduled" && c.EndTime >= DateTime.UtcNow.AddHours(-2))
                .OrderBy(c => c.StartTime)
                .Take(6)
                .ToListAsync();

            var result = classes.Select(c =>
            {
                int enrolled = c.Bookings.Count(b => b.Status != "Cancelled");
                return new
                {
                    id = c.Id,
                    title = c.Title,
                    category = c.Category,
                    trainerName = c.Trainer?.FullName,
                    roomName = c.RoomName,
                    startTime = c.StartTime,
                    endTime = c.EndTime,
                    maxCapacity = c.MaxCapacity,
                    enrolledCount = enrolled,
                    availableSlots = Math.Max(0, c.MaxCapacity - enrolled),
                    description = c.Description,
                    status = c.Status
                };
            });

            return Ok(result);
        }

        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? category, [FromQuery] bool? upcomingOnly)
        {
            var query = _db.GymClasses
                .Include(c => c.Trainer)
                .Include(c => c.Bookings)
                    .ThenInclude(b => b.User)
                .AsNoTracking()
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(category))
                query = query.Where(c => c.Category == category);

            if (upcomingOnly == true)
                query = query.Where(c => c.EndTime >= DateTime.UtcNow.AddHours(-2) && c.Status == "Scheduled");

            var classes = await query.OrderBy(c => c.StartTime).ToListAsync();

            var result = classes.Select(c =>
            {
                var activeBookings = c.Bookings.Where(b => b.Status != "Cancelled").ToList();
                return new
                {
                    id = c.Id,
                    title = c.Title,
                    category = c.Category,
                    trainerId = c.TrainerId,
                    trainerName = c.Trainer?.FullName,
                    roomName = c.RoomName,
                    startTime = c.StartTime,
                    endTime = c.EndTime,
                    maxCapacity = c.MaxCapacity,
                    enrolledCount = activeBookings.Count,
                    availableSlots = Math.Max(0, c.MaxCapacity - activeBookings.Count),
                    description = c.Description,
                    status = c.Status,
                    bookings = activeBookings.Select(b => new
                    {
                        id = b.Id,
                        userId = b.UserId,
                        userFullName = b.User?.FullName,
                        username = b.User?.Username,
                        status = b.Status,
                        bookedAt = b.BookedAt
                    })
                };
            });

            return Ok(result);
        }

        [Authorize(Roles = "Admin,Staff,Trainer")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] GymClassCreateDto dto)
        {
            if (dto.EndTime <= dto.StartTime)
                return BadRequest(new { message = "Thời gian kết thúc lớp phải lớn hơn thời gian bắt đầu." });

            var gymClass = new GymClass
            {
                Title       = dto.Title.Trim(),
                Category    = dto.Category,
                TrainerId   = dto.TrainerId,
                RoomName    = dto.RoomName.Trim(),
                StartTime   = dto.StartTime,
                EndTime     = dto.EndTime,
                MaxCapacity = dto.MaxCapacity,
                Description = dto.Description,
                Status      = "Scheduled",
                CreatedAt   = DateTime.UtcNow
            };

            _db.GymClasses.Add(gymClass);
            await _db.SaveChangesAsync();

            return Ok(new { id = gymClass.Id, message = $"Đã tạo lớp học '{gymClass.Title}' thành công." });
        }

        [Authorize]
        [HttpPost("{id:int}/book")]
        public async Task<IActionResult> Book(int id, [FromBody] ClassBookRequestDto? dto)
        {
            var gymClass = await _db.GymClasses
                .Include(c => c.Bookings)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (gymClass == null)
                return NotFound(new { message = $"Không tìm thấy lớp học Id = {id}" });

            if (gymClass.Status != "Scheduled")
                return BadRequest(new { message = "Lớp học này không còn mở đăng ký." });

            var callerRole = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? string.Empty;
            var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
            int? targetUserId = dto?.UserId;
            if (callerRole == "Member")
            {
                if (!int.TryParse(sub, out int selfId) || selfId <= 0)
                    return Forbid();
                targetUserId = selfId;
            }
            else if (!targetUserId.HasValue && int.TryParse(sub, out int parsed) && parsed > 0)
            {
                targetUserId = parsed;
            }

            if (!targetUserId.HasValue)
                return BadRequest(new { message = "Vui lòng chọn hội viên cần đặt chỗ." });

            var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == targetUserId.Value && !u.IsDeleted);
            if (user == null)
                return NotFound(new { message = "Không tìm thấy hội viên." });

            var activeBookings = gymClass.Bookings.Where(b => b.Status != "Cancelled").ToList();
            if (activeBookings.Any(b => b.UserId == user.Id))
                return BadRequest(new { message = "Hội viên đã đăng ký lớp học này rồi." });

            if (activeBookings.Count >= gymClass.MaxCapacity)
                return BadRequest(new { message = $"Lớp '{gymClass.Title}' đã đầy ({gymClass.MaxCapacity}/{gymClass.MaxCapacity} học viên)." });

            var booking = new ClassBooking
            {
                GymClassId = gymClass.Id,
                UserId     = user.Id,
                Status     = "Booked",
                BookedAt   = DateTime.UtcNow
            };

            _db.ClassBookings.Add(booking);
            await _db.SaveChangesAsync();

            return Ok(new { id = booking.Id, message = $"Đặt chỗ lớp '{gymClass.Title}' thành công cho {user.FullName}!" });
        }

        [Authorize]
        [HttpDelete("{id:int}/book")]
        public async Task<IActionResult> CancelBooking(int id, [FromQuery] int? userId)
        {
            var callerRole = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? string.Empty;
            var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
            int? targetUserId = userId;
            if (callerRole == "Member")
            {
                if (!int.TryParse(sub, out int selfId) || selfId <= 0)
                    return Forbid();
                targetUserId = selfId;
            }
            else if (!targetUserId.HasValue && int.TryParse(sub, out int parsed) && parsed > 0)
            {
                targetUserId = parsed;
            }

            if (!targetUserId.HasValue)
                return BadRequest(new { message = "Thiếu mã hội viên cần hủy đặt chỗ." });

            var booking = await _db.ClassBookings.FirstOrDefaultAsync(
                b => b.GymClassId == id && b.UserId == targetUserId.Value && b.Status != "Cancelled");

            if (booking == null)
                return NotFound(new { message = "Không tìm thấy lượt đặt chỗ hợp lệ." });

            booking.Status = "Cancelled";
            await _db.SaveChangesAsync();

            return Ok(new { message = "Đã hủy đặt chỗ lớp học." });
        }

        [Authorize(Roles = "Admin,Staff,Trainer")]
        [HttpPatch("{id:int}/bookings/{bookingId:int}/attendance")]
        public async Task<IActionResult> MarkAttendance(int id, int bookingId, [FromBody] ClassAttendanceDto dto)
        {
            var booking = await _db.ClassBookings.FirstOrDefaultAsync(b => b.Id == bookingId && b.GymClassId == id);
            if (booking == null)
                return NotFound(new { message = "Không tìm thấy lượt đăng ký lớp học." });

            booking.Status = dto.Status;
            await _db.SaveChangesAsync();

            return Ok(new { message = $"Đã cập nhật trạng thái điểm danh sang '{dto.Status}'." });
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var gymClass = await _db.GymClasses.FirstOrDefaultAsync(c => c.Id == id);
            if (gymClass == null)
                return NotFound(new { message = $"Không tìm thấy lớp học Id = {id}" });

            _db.GymClasses.Remove(gymClass);
            await _db.SaveChangesAsync();

            return Ok(new { message = $"Đã xóa lớp học Id = {id}." });
        }
    }
}
