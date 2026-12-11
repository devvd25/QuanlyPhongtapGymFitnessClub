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
    /// API Lưu trữ và theo dõi tiến độ chỉ số cơ thể InBody / BMI theo thời gian
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class BodyMetricsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public BodyMetricsController(AppDbContext db)
        {
            _db = db;
        }

        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetByUser([FromQuery] int userId)
        {
            var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? string.Empty;
            var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub") ?? string.Empty;
            if (role == "Member" && (!int.TryParse(sub, out int uid) || uid != userId))
                return Forbid();

            var items = await _db.BodyMetrics
                .AsNoTracking()
                .Where(m => m.UserId == userId)
                .OrderBy(m => m.RecordedAt)
                .ToListAsync();

            return Ok(items);
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] BodyMetricCreateDto dto)
        {
            var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? string.Empty;
            var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub") ?? string.Empty;
            if (role == "Member" && (!int.TryParse(sub, out int uid) || uid != dto.UserId))
                return Forbid();

            var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == dto.UserId && !u.IsDeleted);
            if (user == null)
                return NotFound(new { message = $"Không tìm thấy hội viên Id = {dto.UserId}." });

            double heightM = dto.HeightCm / 100.0;
            double bmi = Math.Round(dto.WeightKg / (heightM * heightM), 1);

            var metric = new BodyMetric
            {
                UserId         = dto.UserId,
                RecordedAt     = DateTime.UtcNow,
                HeightCm       = dto.HeightCm,
                WeightKg       = dto.WeightKg,
                BodyFatPercent = dto.BodyFatPercent,
                MuscleMassKg   = dto.MuscleMassKg,
                Bmi            = bmi,
                Notes          = dto.Notes
            };

            user.HeightCm = dto.HeightCm;
            user.WeightKg = dto.WeightKg;
            user.UpdatedAt = DateTime.UtcNow;

            _db.BodyMetrics.Add(metric);
            await _db.SaveChangesAsync();

            return Ok(metric);
        }

        [Authorize]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var metric = await _db.BodyMetrics.FirstOrDefaultAsync(m => m.Id == id);
            if (metric == null)
                return NotFound(new { message = $"Không tìm thấy bản ghi chỉ số Id = {id}." });

            var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? string.Empty;
            var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub") ?? string.Empty;
            bool isPrivileged = role == "Admin" || role == "Trainer";
            bool isOwner = int.TryParse(sub, out int uid) && uid == metric.UserId;

            if (!isPrivileged && !isOwner)
                return Forbid();

            _db.BodyMetrics.Remove(metric);
            await _db.SaveChangesAsync();
            return Ok(new { message = "Đã xóa bản ghi chỉ số cơ thể." });
        }
    }
}
