using System.ComponentModel.DataAnnotations;

namespace QuanlyPhongtapGymFitnessClub.DTOs
{
    // ── AUTH EXTENSIONS ──────────────────────────────────────────────────
    public class RefreshTokenRequestDto
    {
        [Required]
        public string RefreshToken { get; set; } = string.Empty;
    }

    public class ChangePasswordDto
    {
        [Required(ErrorMessage = "Mật khẩu hiện tại là bắt buộc")]
        public string CurrentPassword { get; set; } = string.Empty;

        [Required(ErrorMessage = "Mật khẩu mới là bắt buộc")]
        [MinLength(6, ErrorMessage = "Mật khẩu mới tối thiểu 6 ký tự")]
        [MaxLength(100)]
        public string NewPassword { get; set; } = string.Empty;
    }

    // ── CHECK-IN QR ──────────────────────────────────────────────────────
    public class CheckInScanDto
    {
        /// <summary>Có thể nhập MemberCardCode (GYM-00001), Username hoặc Số điện thoại</summary>
        [Required(ErrorMessage = "Vui lòng nhập hoặc quét mã thẻ / username / SĐT hội viên")]
        public string Identifier { get; set; } = string.Empty;

        public int? StaffId { get; set; }

        [MaxLength(30)]
        public string CheckInType { get; set; } = "GymFloor";
    }

    // ── GYM CLASSES & BOOKINGS ───────────────────────────────────────────
    public class GymClassCreateDto
    {
        [Required, MaxLength(120)]
        public string Title { get; set; } = string.Empty;

        [Required, MaxLength(50)]
        public string Category { get; set; } = "Yoga";

        public int? TrainerId { get; set; }

        [Required, MaxLength(60)]
        public string RoomName { get; set; } = "Studio A";

        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }

        [Range(1, 200)]
        public int MaxCapacity { get; set; } = 20;

        [MaxLength(500)]
        public string? Description { get; set; }
    }

    public class ClassBookRequestDto
    {
        public int? UserId { get; set; }
    }

    public class ClassAttendanceDto
    {
        [Required]
        public string Status { get; set; } = "Attended"; // Booked, Attended, Cancelled
    }

    // ── PT 1-ON-1 BOOKINGS ───────────────────────────────────────────────
    public class PtBookingCreateDto
    {
        [Required]
        public int TrainerId { get; set; }

        [Required]
        public int UserId { get; set; }

        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }

        [MaxLength(500)]
        public string? WorkoutNotes { get; set; }
    }

    public class PtBookingCompleteDto
    {
        [MaxLength(500)]
        public string? WorkoutNotes { get; set; }
    }

    // ── PROMO CODES / VOUCHERS ───────────────────────────────────────────
    public class PromoCodeCreateDto
    {
        [Required, MaxLength(30)]
        public string Code { get; set; } = string.Empty;

        [MaxLength(200)]
        public string? Description { get; set; }

        [Required, MaxLength(20)]
        public string DiscountType { get; set; } = "Percent"; // Percent | FixedAmount

        [Range(0, 100000000)]
        public decimal DiscountValue { get; set; }

        [Range(0, 100000000)]
        public decimal MinOrderAmount { get; set; } = 0;

        [Range(1, 100000)]
        public int MaxUsage { get; set; } = 100;

        public DateTime ValidFrom { get; set; } = DateTime.UtcNow;
        public DateTime ValidTo { get; set; } = DateTime.UtcNow.AddMonths(3);
    }

    public class PromoValidateRequestDto
    {
        [Required]
        public string Code { get; set; } = string.Empty;

        [Range(0, 1000000000)]
        public decimal OrderAmount { get; set; }
    }

    // ── PAYMENT WEBHOOK ──────────────────────────────────────────────────
    public class PaymentWebhookDto
    {
        [Required]
        public string InvoiceCode { get; set; } = string.Empty;

        public decimal PaidAmount { get; set; }
        public string? PaymentReference { get; set; }
    }

    // ── BODY METRICS (INBODY) ────────────────────────────────────────────
    public class BodyMetricCreateDto
    {
        [Required]
        public int UserId { get; set; }

        [Range(50, 250)]
        public double HeightCm { get; set; }

        [Range(20, 300)]
        public double WeightKg { get; set; }

        [Range(1, 70)]
        public double? BodyFatPercent { get; set; }

        [Range(5, 150)]
        public double? MuscleMassKg { get; set; }

        [MaxLength(300)]
        public string? Notes { get; set; }
    }

    // ── EQUIPMENTS ───────────────────────────────────────────────────────
    public class EquipmentCreateDto
    {
        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required, MaxLength(30)]
        public string Code { get; set; } = string.Empty;

        [Required, MaxLength(50)]
        public string Category { get; set; } = "Cardio";

        [MaxLength(80)]
        public string? Brand { get; set; }

        [MaxLength(80)]
        public string Location { get; set; } = "Main Floor";

        [MaxLength(20)]
        public string Status { get; set; } = "Operational";

        public DateTime? PurchaseDate { get; set; }
        public DateTime? LastMaintenanceDate { get; set; }
        public DateTime? NextMaintenanceDate { get; set; }

        [MaxLength(400)]
        public string? Notes { get; set; }
    }

    public class EquipmentStatusUpdateDto
    {
        [Required, MaxLength(20)]
        public string Status { get; set; } = "Operational";

        public DateTime? LastMaintenanceDate { get; set; }
        public DateTime? NextMaintenanceDate { get; set; }
        public string? Notes { get; set; }
    }
}
