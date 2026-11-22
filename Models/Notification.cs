using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanlyPhongtapGymFitnessClub.Models
{
    public class Notification
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        /// <summary>Tên đăng nhập người nhận (hoặc null nếu gửi theo TargetRole)</summary>
        [MaxLength(50)]
        public string? TargetUsername { get; set; }

        /// <summary>Vai trò nhận (Admin, Staff, Trainer, Member hoặc All)</summary>
        [Required]
        [MaxLength(20)]
        public string TargetRole { get; set; } = "Admin";

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(600)]
        public string Message { get; set; } = string.Empty;

        /// <summary>Info, Warning, Success, Alert</summary>
        [Required]
        [MaxLength(20)]
        public string Type { get; set; } = "Info";

        public bool IsRead { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
