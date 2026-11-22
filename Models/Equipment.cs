using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanlyPhongtapGymFitnessClub.Models
{
    public class Equipment
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [MaxLength(30)]
        public string Code { get; set; } = string.Empty;

        /// <summary>Cardio, Strength, FreeWeights, Functional, Recovery</summary>
        [Required]
        [MaxLength(50)]
        public string Category { get; set; } = "Cardio";

        [MaxLength(80)]
        public string? Brand { get; set; }

        [MaxLength(80)]
        public string Location { get; set; } = "Main Floor";

        /// <summary>Operational, Maintenance, Broken</summary>
        [Required]
        [MaxLength(20)]
        public string Status { get; set; } = "Operational";

        public DateTime? PurchaseDate { get; set; }
        public DateTime? LastMaintenanceDate { get; set; }
        public DateTime? NextMaintenanceDate { get; set; }

        [MaxLength(400)]
        public string? Notes { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
