using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanlyPhongtapGymFitnessClub.Models
{
    public class CheckInLog
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        public int? UserId { get; set; }
        [ForeignKey("UserId")]
        public virtual User? User { get; set; }

        public int? StaffId { get; set; }
        [ForeignKey("StaffId")]
        public virtual Staff? Staff { get; set; }

        [MaxLength(50)]
        public string? MemberCardCode { get; set; }

        public DateTime CheckInTime { get; set; } = DateTime.UtcNow;
        public DateTime? CheckOutTime { get; set; }

        /// <summary>GymFloor, PtSession, GroupClass</summary>
        [Required]
        [MaxLength(30)]
        public string CheckInType { get; set; } = "GymFloor";

        /// <summary>Granted, Denied</summary>
        [Required]
        [MaxLength(20)]
        public string Status { get; set; } = "Granted";

        [MaxLength(300)]
        public string? Note { get; set; }
    }
}
