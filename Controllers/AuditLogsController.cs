using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Nhật ký Kiểm toán Hệ thống (Audit Logs) - Chỉ dành cho Admin
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class AuditLogsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public AuditLogsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? actionFilter, [FromQuery] int limit = 100)
        {
            var query = _db.AuditLogs.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(actionFilter))
                query = query.Where(a => a.Action == actionFilter);

            var logs = await query
                .OrderByDescending(a => a.CreatedAt)
                .Take(Math.Clamp(limit, 1, 300))
                .ToListAsync();

            return Ok(logs);
        }
    }
}
