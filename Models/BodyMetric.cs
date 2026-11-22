using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanlyPhongtapGymFitnessClub.Models
{
    public class BodyMetric
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }
        [ForeignKey("UserId")]
        public virtual User User { get; set; } = null!;

        public DateTime RecordedAt { get; set; } = DateTime.UtcNow;

        [Range(50, 250)]
        public double HeightCm { get; set; }

        [Range(20, 300)]
        public double WeightKg { get; set; }

        [Range(1, 70)]
        public double? BodyFatPercent { get; set; }

        [Range(5, 150)]
        public double? MuscleMassKg { get; set; }

        public double Bmi { get; set; }

        [MaxLength(300)]
        public string? Notes { get; set; }
    }
}
