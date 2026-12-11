using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Models;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Quản lý Mã giảm giá / Voucher khuyến mãi (PromoCodes)
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class PromoCodesController : ControllerBase
    {
        private readonly AppDbContext _db;

        public PromoCodesController(AppDbContext db)
        {
            _db = db;
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] bool? activeOnly)
        {
            var query = _db.PromoCodes.AsNoTracking().AsQueryable();
            if (activeOnly == true)
            {
                var now = DateTime.UtcNow;
                query = query.Where(p => p.IsActive && p.ValidFrom <= now && p.ValidTo >= now && p.UsedCount < p.MaxUsage);
            }

            return Ok(await query.OrderByDescending(p => p.CreatedAt).ToListAsync());
        }

        [Authorize]
        [HttpPost("validate")]
        public async Task<IActionResult> Validate([FromBody] PromoValidateRequestDto dto)
        {
            var codeUpper = dto.Code.Trim().ToUpperInvariant();
            var promo = await _db.PromoCodes.AsNoTracking()
                .FirstOrDefaultAsync(p => p.Code.ToUpper() == codeUpper);

            if (promo == null || !promo.IsActive)
                return BadRequest(new { valid = false, message = "Mã khuyến mãi không tồn tại hoặc đã bị tắt." });

            var now = DateTime.UtcNow;
            if (now < promo.ValidFrom || now > promo.ValidTo)
                return BadRequest(new { valid = false, message = "Mã khuyến mãi đã hết hạn hoặc chưa đến thời gian áp dụng." });

            if (promo.UsedCount >= promo.MaxUsage)
                return BadRequest(new { valid = false, message = "Mã khuyến mãi đã hết lượt sử dụng." });

            if (dto.OrderAmount < promo.MinOrderAmount)
                return BadRequest(new { valid = false, message = $"Đơn hàng tối thiểu phải từ {promo.MinOrderAmount:N0} VNĐ để dùng mã này." });

            decimal discount = promo.DiscountType == "Percent"
                ? Math.Round(dto.OrderAmount * promo.DiscountValue / 100m, 0)
                : Math.Min(dto.OrderAmount, promo.DiscountValue);

            decimal finalAmount = Math.Max(0, dto.OrderAmount - discount);

            return Ok(new
            {
                valid = true,
                code = promo.Code,
                discountType = promo.DiscountType,
                discountValue = promo.DiscountValue,
                discountAmount = discount,
                finalAmount,
                message = $"Áp dụng mã {promo.Code} thành công! Giảm {discount:N0} VNĐ."
            });
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] PromoCodeCreateDto dto)
        {
            var codeUpper = dto.Code.Trim().ToUpperInvariant();
            if (await _db.PromoCodes.AnyAsync(p => p.Code.ToUpper() == codeUpper))
                return BadRequest(new { message = $"Mã khuyến mãi '{codeUpper}' đã tồn tại." });

            if (dto.DiscountType == "Percent" && dto.DiscountValue > 100)
                return BadRequest(new { message = "Giảm giá theo phần trăm không được vượt quá 100%." });

            var promo = new PromoCode
            {
                Code           = codeUpper,
                Description    = dto.Description,
                DiscountType   = dto.DiscountType,
                DiscountValue  = dto.DiscountValue,
                MinOrderAmount = dto.MinOrderAmount,
                MaxUsage       = dto.MaxUsage,
                UsedCount      = 0,
                ValidFrom      = dto.ValidFrom,
                ValidTo        = dto.ValidTo,
                IsActive       = true,
                CreatedAt      = DateTime.UtcNow
            };

            _db.PromoCodes.Add(promo);
            await _db.SaveChangesAsync();

            return Ok(promo);
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpPatch("{id:int}/toggle")]
        public async Task<IActionResult> ToggleActive(int id)
        {
            var promo = await _db.PromoCodes.FirstOrDefaultAsync(p => p.Id == id);
            if (promo == null)
                return NotFound(new { message = $"Không tìm thấy mã khuyến mãi Id = {id}." });

            promo.IsActive = !promo.IsActive;
            await _db.SaveChangesAsync();
            return Ok(new { id = promo.Id, isActive = promo.IsActive, message = "Đã cập nhật trạng thái mã khuyến mãi." });
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var promo = await _db.PromoCodes.FirstOrDefaultAsync(p => p.Id == id);
            if (promo == null)
                return NotFound(new { message = $"Không tìm thấy mã khuyến mãi Id = {id}." });

            _db.PromoCodes.Remove(promo);
            await _db.SaveChangesAsync();
            return Ok(new { message = $"Đã xóa mã khuyến mãi '{promo.Code}'." });
        }
    }
}
