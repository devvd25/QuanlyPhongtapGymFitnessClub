using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanlyPhongtapGymFitnessClub.Models
{
    public class GymClass
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(120)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Category { get; set; } = "Yoga"; // Yoga, HIIT, Boxing, Zumba, Pilates, Cycling

        public int? TrainerId { get; set; }
        [ForeignKey("TrainerId")]
        public virtual Trainer? Trainer { get; set; }

        [Required]
        [MaxLength(60)]
        public string RoomName { get; set; } = "Studio A";

        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }

        [Range(1, 200)]
        public int MaxCapacity { get; set; } = 20;

        [MaxLength(500)]
        public string? Description { get; set; }

        /// <summary>Scheduled, Completed, Cancelled</summary>
        [Required]
        [MaxLength(20)]
        public string Status { get; set; } = "Scheduled";

        public virtual ICollection<ClassBooking> Bookings { get; set; } = new List<ClassBooking>();

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class ClassBooking
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int GymClassId { get; set; }
        [ForeignKey("GymClassId")]
        public virtual GymClass GymClass { get; set; } = null!;

        [Required]
        public int UserId { get; set; }
        [ForeignKey("UserId")]
        public virtual User User { get; set; } = null!;

        /// <summary>Booked, Attended, Cancelled</summary>
        [Required]
        [MaxLength(20)]
        public string Status { get; set; } = "Booked";

        public DateTime BookedAt { get; set; } = DateTime.UtcNow;
    }
}
