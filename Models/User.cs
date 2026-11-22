using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanlyPhongtapGymFitnessClub.Models
{
    public class User
    {
        // ================= 1. KHÓA CHÍNH & TÀI KHOẢN ĐĂNG NHẬP =================

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string Username { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public byte[] PasswordSalt { get; set; } = Array.Empty<byte>();

        [Required]
        public byte[] PasswordHash { get; set; } = Array.Empty<byte>();

        [MaxLength(500)]
        public string? RefreshToken { get; set; }
        public DateTime? RefreshTokenExpiryTime { get; set; }

        // ================= 2. THÔNG TIN CÁ NHÂN =================

        [Required]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [Phone]
        [MaxLength(15)]
        public string Phone { get; set; } = string.Empty;

        [MaxLength(10)]
        public string Gender { get; set; } = "Male"; // Male, Female, Other

        public DateTime? DateOfBirth { get; set; }

        [MaxLength(200)]
        public string Address { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? AvatarUrl { get; set; }

        // ================= 3. THÔNG TIN THỂ TRẠNG & SỨC KHỎE GYM =================

        [Range(50, 250, ErrorMessage = "Chiều cao phải từ 50cm đến 250cm")]
        public double? HeightCm { get; set; }

        [Range(20, 300, ErrorMessage = "Cân nặng phải từ 20kg đến 300kg")]
        public double? WeightKg { get; set; }

        [MaxLength(500)]
        public string? HealthNotes { get; set; }

        [MaxLength(200)]
        public string? FitnessGoal { get; set; }

        // ================= 4. THÔNG TIN GÓI TẬP & THẺ HỘI VIÊN =================

        [MaxLength(50)]
        public string? MemberCardCode { get; set; } // Mã thẻ từ / QR Code check-in (VD: GYM-00001)

        [Required]
        [MaxLength(30)]
        public string MembershipPackage { get; set; } = "Basic"; // Basic, VIP, Diamond

        [Required]
        [MaxLength(20)]
        public string MembershipStatus { get; set; } = "Active"; // Active, Expired, Suspended

        public DateTime? MembershipStartDate { get; set; }
        public DateTime? MembershipEndDate { get; set; }

        [Range(0, 1000)]
        public int RemainingPtSessions { get; set; } = 0;

        public int? AssignedTrainerId { get; set; }

        [ForeignKey("AssignedTrainerId")]
        public virtual Trainer? AssignedTrainer { get; set; }

        public int? RegisteredByStaffId { get; set; }

        [ForeignKey("RegisteredByStaffId")]
        public virtual Staff? RegisteredByStaff { get; set; }

        // ================= 5. QUẢN LÝ TRẠNG THÁI & THỜI GIAN =================
        public bool IsActive { get; set; } = true;
        public bool IsDeleted { get; set; } = false;

        [Required]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public DateTime? LastLoginAt { get; set; }
    }
}
