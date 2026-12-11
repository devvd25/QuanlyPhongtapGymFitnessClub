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
    /// API Quản lý Hóa đơn hợp nhất (Bán hàng POS + Gói tập + Áp dụng Voucher khuyến mãi + Tự động trừ/hoàn kho)
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class InvoicesController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IAuditService _audit;

        public InvoicesController(AppDbContext db, IAuditService audit)
        {
            _db = db;
            _audit = audit;
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpGet]
        public ActionResult<List<InvoiceResponseDto>> GetAll(
            [FromQuery] string? search,
            [FromQuery] string? status,
            [FromQuery] int? userId,
            [FromQuery] int? staffId)
        {
            var query = _db.Invoices
                           .Include(i => i.Items)
                           .Include(i => i.User)
                           .Include(i => i.Staff)
                           .Include(i => i.MembershipPackage)
                           .Include(i => i.PromoCode)
                           .AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var s = search.Trim().ToLower();
                query = query.Where(i => i.InvoiceCode.ToLower().Contains(s)
                                      || (i.User != null && i.User.FullName.ToLower().Contains(s))
                                      || (i.Staff != null && i.Staff.FullName.ToLower().Contains(s)));
            }

            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(i => i.Status == status);

            if (userId.HasValue)
                query = query.Where(i => i.UserId == userId.Value);

            if (staffId.HasValue)
                query = query.Where(i => i.StaffId == staffId.Value);

            var invoices = query.OrderByDescending(i => i.CreatedAt).ToList().Select(MapToResponseDto).ToList();
            return Ok(invoices);
        }

        [Authorize]
        [HttpGet("my")]
        public ActionResult<List<InvoiceResponseDto>> GetMyInvoices()
        {
            var callerRole = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? string.Empty;
            if (callerRole != "Member")
                return Ok(new List<InvoiceResponseDto>());

            var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub") ?? string.Empty;
            if (!int.TryParse(sub, out int callerUid) || callerUid <= 0)
                return Ok(new List<InvoiceResponseDto>());

            var invoices = _db.Invoices
                .Include(i => i.Items)
                .Include(i => i.User)
                .Include(i => i.Staff)
                .Include(i => i.MembershipPackage)
                .Include(i => i.PromoCode)
                .Where(i => i.UserId == callerUid)
                .OrderByDescending(i => i.CreatedAt)
                .Take(30)
                .ToList()
                .Select(MapToResponseDto)
                .ToList();

            return Ok(invoices);
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpGet("{id:int}")]
        public ActionResult<InvoiceResponseDto> GetById(int id)
        {
            var i = _db.Invoices
                       .Include(inv => inv.Items)
                       .Include(inv => inv.User)
                       .Include(inv => inv.Staff)
                       .Include(inv => inv.MembershipPackage)
                       .Include(inv => inv.PromoCode)
                       .FirstOrDefault(inv => inv.Id == id);

            if (i == null)
                return NotFound(new { message = $"Không tìm thấy hóa đơn có Id = {id}" });

            return Ok(MapToResponseDto(i));
        }

        [Authorize]
        [HttpPost]
        public async Task<ActionResult<InvoiceResponseDto>> Create([FromBody] InvoiceCreateDto dto)
        {
            var callerRole = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? string.Empty;
            if (callerRole == "Member")
            {
                var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub") ?? string.Empty;
                bool isSelf = int.TryParse(sub, out int callerUid) && dto.UserId.HasValue && dto.UserId.Value == callerUid;
                bool isAllowedType = string.Equals(dto.InvoiceType, "Renewal", StringComparison.OrdinalIgnoreCase)
                                     || string.Equals(dto.InvoiceType, "ProductSale", StringComparison.OrdinalIgnoreCase);
                if (!isSelf || !isAllowedType)
                    return Forbid();

                // Hội viên tự mua hàng / tự gia hạn qua VietQR luôn bắt buộc trạng thái Pending (chờ thanh toán)
                dto.Status = "Pending";
                dto.StaffId = null;
            }
            else if (callerRole == "Trainer")
            {
                return Forbid();
            }

            Staff? staff = null;
            if (dto.StaffId.HasValue)
            {
                staff = await _db.Staffs.FirstOrDefaultAsync(s => s.Id == dto.StaffId.Value);
                if (staff == null)
                    return BadRequest(new { message = $"Nhân viên có Id = {dto.StaffId} không tồn tại." });
            }

            User? user = null;
            if (dto.UserId.HasValue)
            {
                user = await _db.Users.FirstOrDefaultAsync(u => u.Id == dto.UserId.Value && !u.IsDeleted);
                if (user == null)
                    return BadRequest(new { message = $"Hội viên có Id = {dto.UserId.Value} không tồn tại." });
            }

            MembershipPackage? pkg = null;
            if (dto.MembershipPackageId.HasValue)
            {
                pkg = await _db.MembershipPackages.FirstOrDefaultAsync(p => p.Id == dto.MembershipPackageId.Value);
                if (pkg == null)
                    return BadRequest(new { message = $"Gói tập có Id = {dto.MembershipPackageId.Value} không tồn tại." });
            }

            bool hasItems = dto.Items != null && dto.Items.Count > 0;
            if (!hasItems && pkg == null)
                return BadRequest(new { message = "Hóa đơn phải có ít nhất 1 sản phẩm hoặc 1 gói tập." });

            var invoiceItems = new List<InvoiceItem>();
            decimal subTotalAmount = pkg?.Price ?? 0;

            if (hasItems)
            {
                // Cộng gộp số lượng nếu chọn trùng cùng ProductId ở nhiều dòng POS
                var mergedItems = dto.Items!
                    .GroupBy(x => x.ProductId)
                    .Select(g => new { ProductId = g.Key, Quantity = g.Sum(i => i.Quantity) })
                    .ToList();

                foreach (var itemDto in mergedItems)
                {
                    var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == itemDto.ProductId);
                    if (product == null)
                        return BadRequest(new { message = $"Sản phẩm có Id = {itemDto.ProductId} không tồn tại." });

                    if (product.StockQuantity < itemDto.Quantity)
                        return BadRequest(new { message = $"Sản phẩm '{product.Name}' không đủ số lượng trong kho (còn {product.StockQuantity}, yêu cầu {itemDto.Quantity})." });

                    product.StockQuantity -= itemDto.Quantity;
                    product.UpdatedAt = DateTime.UtcNow;

                    var lineSub = product.Price * itemDto.Quantity;
                    subTotalAmount += lineSub;

                    invoiceItems.Add(new InvoiceItem
                    {
                        ProductId   = product.Id,
                        ProductName = product.Name,
                        Quantity    = itemDto.Quantity,
                        UnitPrice   = product.Price,
                        SubTotal    = lineSub
                    });
                }
            }

            // Áp dụng mã khuyến mãi (Voucher) nếu có
            decimal discountAmount = 0;
            PromoCode? appliedPromo = null;
            if (!string.IsNullOrWhiteSpace(dto.PromoCode))
            {
                var codeUpper = dto.PromoCode.Trim().ToUpperInvariant();
                appliedPromo = await _db.PromoCodes.FirstOrDefaultAsync(p => p.Code.ToUpper() == codeUpper);
                var now = DateTime.UtcNow;

                if (appliedPromo == null || !appliedPromo.IsActive || now < appliedPromo.ValidFrom || now > appliedPromo.ValidTo)
                    return BadRequest(new { message = $"Mã khuyến mãi '{codeUpper}' không hợp lệ hoặc đã hết hạn." });

                if (appliedPromo.UsedCount >= appliedPromo.MaxUsage)
                    return BadRequest(new { message = $"Mã khuyến mãi '{codeUpper}' đã hết lượt sử dụng." });

                if (subTotalAmount < appliedPromo.MinOrderAmount)
                    return BadRequest(new { message = $"Đơn hàng tối thiểu {appliedPromo.MinOrderAmount:N0} VNĐ mới được dùng mã '{codeUpper}'." });

                discountAmount = appliedPromo.DiscountType == "Percent"
                    ? Math.Round(subTotalAmount * appliedPromo.DiscountValue / 100m, 0)
                    : Math.Min(subTotalAmount, appliedPromo.DiscountValue);

                appliedPromo.UsedCount += 1;
            }

            decimal totalAmount = Math.Max(0, subTotalAmount - discountAmount);

            string invoiceCode;
            do
            {
                invoiceCode = $"INV-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";
            } while (await _db.Invoices.AnyAsync(inv => inv.InvoiceCode == invoiceCode));

            var invoiceStatus = string.IsNullOrWhiteSpace(dto.Status) ? "Paid" : dto.Status.Trim();
            var invoiceType = pkg != null
                ? (string.IsNullOrWhiteSpace(dto.InvoiceType) || dto.InvoiceType == "ProductSale" ? "Renewal" : dto.InvoiceType)
                : (string.IsNullOrWhiteSpace(dto.InvoiceType) ? "ProductSale" : dto.InvoiceType);

            var invoice = new Invoice
            {
                InvoiceCode         = invoiceCode,
                InvoiceType         = invoiceType,
                UserId              = dto.UserId,
                StaffId             = dto.StaffId,
                MembershipPackageId = pkg?.Id,
                PromoCodeId         = appliedPromo?.Id,
                SubTotalAmount      = subTotalAmount,
                DiscountAmount      = discountAmount,
                TotalAmount         = totalAmount,
                PaymentMethod       = dto.PaymentMethod ?? "Cash",
                Status              = invoiceStatus,
                Notes               = dto.Notes,
                Items               = invoiceItems,
                CreatedAt           = DateTime.UtcNow
            };

            // Nếu mua gói tập và thanh toán ngay (Paid) -> tự động gia hạn thẻ cho hội viên
            if (pkg != null && user != null && string.Equals(invoiceStatus, "Paid", StringComparison.OrdinalIgnoreCase))
            {
                var baseDate = (user.MembershipEndDate.HasValue && user.MembershipEndDate.Value > DateTime.UtcNow)
                    ? user.MembershipEndDate.Value
                    : DateTime.UtcNow;
                user.MembershipPackage = pkg.Code;
                user.MembershipStatus = "Active";
                user.MembershipEndDate = baseDate.AddMonths(pkg.DurationMonths);
                user.RemainingPtSessions += pkg.IncludedPtSessions;
                user.UpdatedAt = DateTime.UtcNow;
            }

            _db.Invoices.Add(invoice);
            await _db.SaveChangesAsync();

            var actor = User.FindFirstValue("name") ?? staff?.Username ?? user?.Username ?? "pos";
            var actorRole = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? "Staff";
            await _audit.LogAsync(actor, actorRole, "CREATE_INVOICE", "Invoice", invoice.Id.ToString(),
                $"Tạo hóa đơn {invoice.InvoiceCode} ({invoice.InvoiceType}) — Tổng: {invoice.TotalAmount:N0} VNĐ");

            invoice.User = user;
            invoice.Staff = staff;
            invoice.MembershipPackage = pkg;
            invoice.PromoCode = appliedPromo;

            return CreatedAtAction(nameof(GetById), new { id = invoice.Id }, MapToResponseDto(invoice));
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] InvoiceUpdateDto dto)
        {
            var invoice = await _db.Invoices
                .Include(i => i.Items)
                .FirstOrDefaultAsync(i => i.Id == id);
            if (invoice == null)
                return NotFound(new { message = $"Không tìm thấy hóa đơn có Id = {id}" });

            var previousStatus = invoice.Status;
            var nextStatus = string.IsNullOrWhiteSpace(dto.Status) ? previousStatus : dto.Status.Trim();

            if (!string.Equals(previousStatus, "Cancelled", StringComparison.OrdinalIgnoreCase)
                && string.Equals(nextStatus, "Cancelled", StringComparison.OrdinalIgnoreCase))
            {
                foreach (var item in invoice.Items)
                {
                    var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == item.ProductId);
                    if (product != null)
                    {
                        product.StockQuantity += item.Quantity;
                        product.UpdatedAt = DateTime.UtcNow;
                    }
                }
                if (invoice.PromoCodeId.HasValue)
                {
                    var promo = await _db.PromoCodes.FirstOrDefaultAsync(p => p.Id == invoice.PromoCodeId.Value);
                    if (promo != null && promo.UsedCount > 0)
                    {
                        promo.UsedCount -= 1;
                    }
                }
            }
            else if (string.Equals(previousStatus, "Cancelled", StringComparison.OrdinalIgnoreCase)
                     && !string.Equals(nextStatus, "Cancelled", StringComparison.OrdinalIgnoreCase))
            {
                foreach (var item in invoice.Items)
                {
                    var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == item.ProductId);
                    if (product == null || product.StockQuantity < item.Quantity)
                    {
                        return BadRequest(new
                        {
                            message = $"Không đủ tồn kho sản phẩm '{item.ProductName}' để khôi phục hóa đơn đã hủy."
                        });
                    }
                    product.StockQuantity -= item.Quantity;
                    product.UpdatedAt = DateTime.UtcNow;
                }
                if (invoice.PromoCodeId.HasValue)
                {
                    var promo = await _db.PromoCodes.FirstOrDefaultAsync(p => p.Id == invoice.PromoCodeId.Value);
                    if (promo != null)
                    {
                        promo.UsedCount += 1;
                    }
                }
            }

            invoice.Status = nextStatus;
            if (!string.IsNullOrWhiteSpace(dto.PaymentMethod))    invoice.PaymentMethod    = dto.PaymentMethod;
            if (!string.IsNullOrWhiteSpace(dto.PaymentReference)) invoice.PaymentReference = dto.PaymentReference;
            if (dto.Notes != null)                                invoice.Notes            = dto.Notes;
            invoice.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync();

            var actor = User.FindFirstValue("name") ?? "admin";
            var actorRole = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? "Admin";
            await _audit.LogAsync(actor, actorRole, "UPDATE_INVOICE", "Invoice", invoice.Id.ToString(),
                $"Đổi trạng thái {invoice.InvoiceCode}: {previousStatus} -> {nextStatus}");

            return Ok(new { message = $"Cập nhật hóa đơn Id = {id} thành công." });
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var invoice = await _db.Invoices.Include(i => i.Items).FirstOrDefaultAsync(i => i.Id == id);
            if (invoice == null)
                return NotFound(new { message = $"Không tìm thấy hóa đơn có Id = {id}" });

            if (!string.Equals(invoice.Status, "Cancelled", StringComparison.OrdinalIgnoreCase))
            {
                foreach (var item in invoice.Items)
                {
                    var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == item.ProductId);
                    if (product != null)
                    {
                        product.StockQuantity += item.Quantity;
                        product.UpdatedAt = DateTime.UtcNow;
                    }
                }
                if (invoice.PromoCodeId.HasValue)
                {
                    var promo = await _db.PromoCodes.FirstOrDefaultAsync(p => p.Id == invoice.PromoCodeId.Value);
                    if (promo != null && promo.UsedCount > 0)
                    {
                        promo.UsedCount -= 1;
                    }
                }
            }

            var code = invoice.InvoiceCode;
            _db.Invoices.Remove(invoice);
            await _db.SaveChangesAsync();

            var actor = User.FindFirstValue("name") ?? "admin";
            await _audit.LogAsync(actor, "Admin", "DELETE_INVOICE", "Invoice", id.ToString(), $"Xóa hóa đơn {code} và hoàn tồn kho.");

            return Ok(new { message = $"Đã xóa hóa đơn Id = {id} và hoàn lại số lượng tồn kho." });
        }

        private static InvoiceResponseDto MapToResponseDto(Invoice i) => new()
        {
            Id                    = i.Id,
            InvoiceCode           = i.InvoiceCode,
            InvoiceType           = i.InvoiceType,
            UserId                = i.UserId,
            UserFullName          = i.User?.FullName,
            StaffId               = i.StaffId,
            StaffFullName         = i.Staff?.FullName ?? "Tự phục vụ (Self-Service)",
            MembershipPackageId   = i.MembershipPackageId,
            MembershipPackageName = i.MembershipPackage?.Name,
            PromoCode             = i.PromoCode?.Code,
            SubTotalAmount        = i.SubTotalAmount > 0 ? i.SubTotalAmount : i.TotalAmount,
            DiscountAmount        = i.DiscountAmount,
            TotalAmount           = i.TotalAmount,
            PaymentMethod         = i.PaymentMethod,
            PaymentReference      = i.PaymentReference,
            Status                = i.Status,
            Notes                 = i.Notes,
            CreatedAt             = i.CreatedAt,
            Items                 = i.Items.Select(it => new InvoiceItemResponseDto
            {
                Id          = it.Id,
                ProductId   = it.ProductId,
                ProductName = it.ProductName,
                Quantity    = it.Quantity,
                UnitPrice   = it.UnitPrice,
                SubTotal    = it.SubTotal
            }).ToList()
        };
    }
}
