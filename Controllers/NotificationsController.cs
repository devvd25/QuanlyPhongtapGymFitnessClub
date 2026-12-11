using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using System.Security.Claims;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Trung tâm Thông báo nhắc gia hạn, tồn kho và bảo trì thiết bị
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class NotificationsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public NotificationsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetMyNotifications([FromQuery] int limit = 30)
        {
            var username = User.FindFirstValue("name") ?? User.Identity?.Name;
            var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? "Admin";

            var query = _db.Notifications.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(username))
            {
                query = query.Where(n => n.TargetUsername == username
                                      || (n.TargetUsername == null && (n.TargetRole == role || n.TargetRole == "All")));
            }
            else
            {
                query = query.Where(n => n.TargetRole == "Admin" || n.TargetRole == "All");
            }

            var items = await query
                .OrderByDescending(n => n.CreatedAt)
                .Take(Math.Clamp(limit, 1, 100))
                .ToListAsync();

            return Ok(new
            {
                unreadCount = items.Count(n => !n.IsRead),
                items
            });
        }

        [HttpPatch("{id:int}/read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            var notif = await _db.Notifications.FirstOrDefaultAsync(n => n.Id == id);
            if (notif == null) return NotFound();

            var username = User.FindFirstValue("name") ?? User.Identity?.Name;
            var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? "Admin";

            bool canAccess = role == "Admin"
                || (!string.IsNullOrWhiteSpace(username) && notif.TargetUsername == username)
                || (notif.TargetUsername == null && (notif.TargetRole == role || notif.TargetRole == "All"));

            if (!canAccess) return Forbid();

            notif.IsRead = true;
            await _db.SaveChangesAsync();
            return Ok(new { message = "Đã đánh dấu đã đọc." });
        }

        [HttpPatch("read-all")]
        public async Task<IActionResult> MarkAllRead()
        {
            var username = User.FindFirstValue("name") ?? User.Identity?.Name;
            var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? "Admin";

            var unread = await _db.Notifications
                .Where(n => !n.IsRead && (n.TargetUsername == username || (n.TargetUsername == null && (n.TargetRole == role || n.TargetRole == "All"))))
                .ToListAsync();

            foreach (var n in unread) n.IsRead = true;
            await _db.SaveChangesAsync();

            return Ok(new { message = $"Đã đánh dấu đã đọc {unread.Count} thông báo." });
        }
    }
}
