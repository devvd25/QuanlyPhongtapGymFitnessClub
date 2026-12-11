using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Services;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Sinh mã QR Chuyển khoản VietQR chuẩn Napas và tiếp nhận Webhook xác nhận thanh toán tự động
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentsController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IVietQrService _vietQr;
        private readonly IAuditService _audit;
        private readonly IConfiguration _config;
        private readonly IHostEnvironment _env;

        public PaymentsController(
            AppDbContext db,
            IVietQrService vietQr,
            IAuditService audit,
            IConfiguration config,
            IHostEnvironment env)
        {
            _db = db;
            _vietQr = vietQr;
            _audit = audit;
            _config = config;
            _env = env;
        }

        [Authorize]
        [HttpGet("vietqr/{invoiceId:int}")]
        public async Task<IActionResult> GetVietQr(int invoiceId)
        {
            var invoice = await _db.Invoices
                .Include(i => i.User)
                .FirstOrDefaultAsync(i => i.Id == invoiceId);

            if (invoice == null)
                return NotFound(new { message = $"Không tìm thấy hóa đơn Id = {invoiceId}." });

            var callerRole = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? string.Empty;
            var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub") ?? string.Empty;
            if (callerRole == "Member" && (!int.TryParse(sub, out int callerUid) || invoice.UserId != callerUid))
                return Forbid();
            if (callerRole == "Trainer")
                return Forbid();

            var qr = _vietQr.GenerateQr(invoice.TotalAmount, $"PULSEFIT {invoice.InvoiceCode}");

            return Ok(new
            {
                invoiceId = invoice.Id,
                invoiceCode = invoice.InvoiceCode,
                status = invoice.Status,
                qr.BankId,
                qr.AccountNo,
                qr.AccountName,
                qr.Amount,
                qr.TransferContent,
                qr.QrImageUrl
            });
        }

        [HttpPost("webhook")]
        public async Task<IActionResult> PaymentWebhook([FromBody] PaymentWebhookDto dto)
        {
            var expectedSecret = _config["PaymentWebhook:Secret"] ?? string.Empty;
            var headerSecret = Request.Headers["X-Webhook-Secret"].FirstOrDefault() ?? string.Empty;

            // Trên môi trường Production bắt buộc cấu hình secret và khớp bằng FixedTimeEquals
            if (!_env.IsDevelopment())
            {
                if (string.IsNullOrWhiteSpace(expectedSecret)
                    || string.Equals(expectedSecret, "PULSEFIT_WEBHOOK_SECRET_CHANGE_IN_PROD", StringComparison.Ordinal))
                {
                    return StatusCode(StatusCodes.Status503ServiceUnavailable,
                        new { message = "PaymentWebhook:Secret chưa được cấu hình cho môi trường Production." });
                }

                var expectedBytes = Encoding.UTF8.GetBytes(expectedSecret);
                var headerBytes = Encoding.UTF8.GetBytes(headerSecret);
                if (expectedBytes.Length != headerBytes.Length
                    || !CryptographicOperations.FixedTimeEquals(expectedBytes, headerBytes))
                {
                    return Unauthorized(new { message = "Chữ ký Webhook không hợp lệ." });
                }
            }

            var invoice = await _db.Invoices
                .Include(i => i.User)
                .Include(i => i.MembershipPackage)
                .FirstOrDefaultAsync(i => i.InvoiceCode == dto.InvoiceCode);

            if (invoice == null)
                return NotFound(new { message = $"Không tìm thấy hóa đơn mã '{dto.InvoiceCode}'." });

            if (invoice.Status == "Paid")
                return Ok(new { message = "Hóa đơn đã được xác nhận thanh toán trước đó.", invoiceCode = invoice.InvoiceCode });

            if (dto.PaidAmount > 0 && dto.PaidAmount < invoice.TotalAmount)
                return BadRequest(new { message = $"Số tiền nhận được ({dto.PaidAmount:N0}) nhỏ hơn tổng hóa đơn ({invoice.TotalAmount:N0})." });

            invoice.Status = "Paid";
            invoice.PaymentMethod = "Transfer";
            invoice.PaymentReference = dto.PaymentReference ?? $"VQR-{DateTime.UtcNow:yyyyMMddHHmmss}";
            invoice.UpdatedAt = DateTime.UtcNow;

            if (invoice.User != null && invoice.MembershipPackage != null)
            {
                var pkg = invoice.MembershipPackage;
                var baseDate = (invoice.User.MembershipEndDate.HasValue && invoice.User.MembershipEndDate.Value > DateTime.UtcNow)
                    ? invoice.User.MembershipEndDate.Value
                    : DateTime.UtcNow;

                invoice.User.MembershipPackage = pkg.Code;
                invoice.User.MembershipStatus = "Active";
                invoice.User.MembershipEndDate = baseDate.AddMonths(pkg.DurationMonths);
                invoice.User.RemainingPtSessions += pkg.IncludedPtSessions;
                invoice.User.UpdatedAt = DateTime.UtcNow;
            }

            await _db.SaveChangesAsync();

            await _audit.LogAsync(
                "payment-webhook",
                "System",
                "PAYMENT_WEBHOOK",
                "Invoice",
                invoice.Id.ToString(),
                $"Xác nhận thanh toán VietQR cho {invoice.InvoiceCode} ({invoice.TotalAmount:N0} VNĐ)");

            return Ok(new
            {
                message = $"Xác nhận thanh toán tự động thành công cho hóa đơn {invoice.InvoiceCode}!",
                invoiceCode = invoice.InvoiceCode,
                status = invoice.Status,
                paymentReference = invoice.PaymentReference
            });
        }
    }
}
