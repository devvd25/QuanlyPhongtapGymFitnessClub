using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Models;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Quản lý Thiết bị máy tập và Lịch bảo trì phòng Gym (Equipments)
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class EquipmentsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public EquipmentsController(AppDbContext db)
        {
            _db = db;
        }

        [Authorize(Roles = "Admin,Staff,Trainer")]
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? status, [FromQuery] string? category)
        {
            var query = _db.Equipments.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var s = search.Trim().ToLower();
                query = query.Where(e => e.Name.ToLower().Contains(s)
                                      || e.Code.ToLower().Contains(s)
                                      || (e.Brand != null && e.Brand.ToLower().Contains(s)));
            }

            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(e => e.Status == status);

            if (!string.IsNullOrWhiteSpace(category))
                query = query.Where(e => e.Category == category);

            return Ok(await query.OrderBy(e => e.Status).ThenBy(e => e.Name).ToListAsync());
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] EquipmentCreateDto dto)
        {
            var code = dto.Code.Trim().ToUpperInvariant();
            if (await _db.Equipments.AnyAsync(e => e.Code.ToUpper() == code))
                return BadRequest(new { message = $"Mã thiết bị '{code}' đã tồn tại." });

            var eq = new Equipment
            {
                Name                = dto.Name.Trim(),
                Code                = code,
                Category            = dto.Category,
                Brand               = dto.Brand,
                Location            = dto.Location,
                Status              = dto.Status,
                PurchaseDate        = dto.PurchaseDate,
                LastMaintenanceDate = dto.LastMaintenanceDate,
                NextMaintenanceDate = dto.NextMaintenanceDate ?? DateTime.UtcNow.AddMonths(3),
                Notes               = dto.Notes,
                CreatedAt           = DateTime.UtcNow
            };

            _db.Equipments.Add(eq);
            await _db.SaveChangesAsync();

            return Ok(eq);
        }

        [Authorize(Roles = "Admin,Staff,Trainer")]
        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] EquipmentStatusUpdateDto dto)
        {
            var eq = await _db.Equipments.FirstOrDefaultAsync(e => e.Id == id);
            if (eq == null)
                return NotFound(new { message = $"Không tìm thấy thiết bị Id = {id}." });

            eq.Status = dto.Status;
            if (dto.LastMaintenanceDate.HasValue) eq.LastMaintenanceDate = dto.LastMaintenanceDate.Value;
            if (dto.NextMaintenanceDate.HasValue) eq.NextMaintenanceDate = dto.NextMaintenanceDate.Value;
            if (dto.Notes != null) eq.Notes = dto.Notes;

            await _db.SaveChangesAsync();
            return Ok(new { message = $"Đã cập nhật trạng thái thiết bị '{eq.Name}' sang '{eq.Status}'.", equipment = eq });
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var eq = await _db.Equipments.FirstOrDefaultAsync(e => e.Id == id);
            if (eq == null)
                return NotFound(new { message = $"Không tìm thấy thiết bị Id = {id}." });

            _db.Equipments.Remove(eq);
            await _db.SaveChangesAsync();
            return Ok(new { message = $"Đã xóa thiết bị '{eq.Name}'." });
        }
    }
}
