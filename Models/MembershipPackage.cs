using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanlyPhongtapGymFitnessClub.Models
{
    /// <summary>
    /// Model đại diện cho Gói tập Hội viên (Membership Package) trong phòng Gym
    /// Lưu trữ Giá tiền, Thời hạn (tháng) và Số buổi PT tặng kèm
    /// </summary>
    public class MembershipPackage
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(30)]
        public string Code { get; set; } = string.Empty; // Basic, VIP, Diamond...

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty; // Gói Cơ Bản (Basic), Gói Nâng Cao (VIP)...

        [Required]
        [Range(0, 100000000)]
        public decimal Price { get; set; } // Giá gói tập (VNĐ)

        [Required]
        [Range(1, 60)]
        public int DurationMonths { get; set; } = 1; // Thời hạn gói (số tháng)

        [Range(0, 500)]
        public int IncludedPtSessions { get; set; } = 0; // Số buổi tập PT đi kèm

        [MaxLength(500)]
        public string? Description { get; set; } // Mô tả quyền lợi gói tập

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}
