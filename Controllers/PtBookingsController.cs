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
    /// API Đặt lịch tập 1-kèm-1 với Huấn luyện viên (PT Bookings) - Chống trùng lịch và tự động trừ buổi PT khi hoàn thành
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PtBookingsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public PtBookingsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] int? trainerId, [FromQuery] int? userId, [FromQuery] string? status)
        {
            var query = _db.PtBookings
                .Include(p => p.Trainer)
                .Include(p => p.User)
                .AsNoTracking()
                .AsQueryable();

            var callerRole = User?.FindFirstValue(ClaimTypes.Role) ?? User?.FindFirstValue("role") ?? string.Empty;
            var sub = User?.FindFirstValue(ClaimTypes.NameIdentifier) ?? User?.FindFirstValue("sub") ?? string.Empty;
            if (callerRole == "Member")
            {
                if (!int.TryParse(sub, out int selfId)) return Forbid();
                userId = selfId;
            }

            if (trainerId.HasValue) query = query.Where(p => p.TrainerId == trainerId.Value);
            if (userId.HasValue)    query = query.Where(p => p.UserId == userId.Value);
            if (!string.IsNullOrWhiteSpace(status)) query = query.Where(p => p.Status == status);

            var list = await query
                .OrderByDescending(p => p.StartTime)
                .Select(p => new
                {
                    id = p.Id,
                    trainerId = p.TrainerId,
                    trainerName = p.Trainer.FullName,
                    trainerSpecialty = p.Trainer.Specialty,
                    userId = p.UserId,
                    userFullName = p.User.FullName,
                    remainingPtSessions = p.User.RemainingPtSessions,
                    startTime = p.StartTime,
                    endTime = p.EndTime,
                    status = p.Status,
                    workoutNotes = p.WorkoutNotes,
                    createdAt = p.CreatedAt,
                    completedAt = p.CompletedAt
                })
                .ToListAsync();

            return Ok(list);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] PtBookingCreateDto dto)
        {
            var callerRole = User?.FindFirstValue(ClaimTypes.Role) ?? User?.FindFirstValue("role") ?? string.Empty;
            var sub = User?.FindFirstValue(ClaimTypes.NameIdentifier) ?? User?.FindFirstValue("sub") ?? string.Empty;
            if (callerRole == "Member" && (!int.TryParse(sub, out int selfId) || selfId != dto.UserId))
                return Forbid();

            if (dto.EndTime <= dto.StartTime)
                return BadRequest(new { message = "Thời gian kết thúc buổi tập phải sau thời gian bắt đầu." });

            var trainer = await _db.Trainers.FirstOrDefaultAsync(t => t.Id == dto.TrainerId && t.IsActive);
            if (trainer == null)
                return NotFound(new { message = $"Không tìm thấy Huấn luyện viên Id = {dto.TrainerId}." });

            var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == dto.UserId && !u.IsDeleted);
            if (user == null)
                return NotFound(new { message = $"Không tìm thấy Hội viên Id = {dto.UserId}." });

            if (user.RemainingPtSessions <= 0)
                return BadRequest(new { message = $"Hội viên '{user.FullName}' không còn buổi PT nào. Vui lòng nâng cấp hoặc gia hạn gói tập." });

            // Kiểm tra trùng khung giờ của HLV
            bool trainerConflict = await _db.PtBookings.AnyAsync(
                b => b.TrainerId == dto.TrainerId
                  && b.Status == "Scheduled"
                  && b.StartTime < dto.EndTime
                  && b.EndTime > dto.StartTime);

            if (trainerConflict)
                return BadRequest(new { message = $"HLV '{trainer.FullName}' đã có lịch dạy khác trong khung giờ này." });

            // Kiểm tra trùng khung giờ của chính Hội viên
            bool memberConflict = await _db.PtBookings.AnyAsync(
                b => b.UserId == dto.UserId
                  && b.Status == "Scheduled"
                  && b.StartTime < dto.EndTime
                  && b.EndTime > dto.StartTime);

            if (memberConflict)
                return BadRequest(new { message = $"Hội viên '{user.FullName}' đã có lịch tập PT khác trong khung giờ này." });

            var booking = new PtBooking
            {
                TrainerId    = dto.TrainerId,
                UserId       = dto.UserId,
                StartTime    = dto.StartTime,
                EndTime      = dto.EndTime,
                Status       = "Scheduled",
                WorkoutNotes = dto.WorkoutNotes,
                CreatedAt    = DateTime.UtcNow
            };

            _db.PtBookings.Add(booking);
            await _db.SaveChangesAsync();

            return Ok(new { id = booking.Id, message = $"Đã đặt lịch tập 1-1 với HLV {trainer.FullName} thành công!" });
        }

        [Authorize(Roles = "Admin,Staff,Trainer")]
        [HttpPost("{id:int}/complete")]
        public async Task<IActionResult> Complete(int id, [FromBody] PtBookingCompleteDto? dto)
        {
            var booking = await _db.PtBookings
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (booking == null)
                return NotFound(new { message = $"Không tìm thấy lịch hẹn PT Id = {id}." });

            if (booking.Status != "Scheduled")
                return BadRequest(new { message = $"Lịch hẹn hiện ở trạng thái '{booking.Status}', không thể hoàn thành." });

            if (booking.User.RemainingPtSessions <= 0)
                return BadRequest(new { message = "Hội viên đã hết buổi PT còn lại." });

            booking.Status = "Completed";
            booking.CompletedAt = DateTime.UtcNow;
            if (!string.IsNullOrWhiteSpace(dto?.WorkoutNotes))
                booking.WorkoutNotes = dto.WorkoutNotes;

            booking.User.RemainingPtSessions -= 1;
            booking.User.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync();

            return Ok(new
            {
                message = $"Đã hoàn thành buổi tập PT và trừ 1 buổi. Hội viên {booking.User.FullName} còn {booking.User.RemainingPtSessions} buổi.",
                remainingPtSessions = booking.User.RemainingPtSessions
            });
        }

        [HttpPost("{id:int}/cancel")]
        public async Task<IActionResult> Cancel(int id)
        {
            var booking = await _db.PtBookings.FirstOrDefaultAsync(p => p.Id == id);
            if (booking == null)
                return NotFound(new { message = $"Không tìm thấy lịch hẹn PT Id = {id}." });

            var callerRole = User?.FindFirstValue(ClaimTypes.Role) ?? User?.FindFirstValue("role") ?? string.Empty;
            var sub = User?.FindFirstValue(ClaimTypes.NameIdentifier) ?? User?.FindFirstValue("sub") ?? string.Empty;
            if (callerRole == "Member" && (!int.TryParse(sub, out int selfId) || selfId != booking.UserId))
                return Forbid();

            if (booking.Status != "Scheduled")
                return BadRequest(new { message = "Chỉ có thể hủy lịch hẹn đang ở trạng thái Scheduled." });

            booking.Status = "Cancelled";
            await _db.SaveChangesAsync();

            return Ok(new { message = "Đã hủy lịch hẹn tập PT." });
        }
    }
}
