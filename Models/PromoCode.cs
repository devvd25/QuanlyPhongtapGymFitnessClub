using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanlyPhongtapGymFitnessClub.Models
{
    public class PromoCode
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(30)]
        public string Code { get; set; } = string.Empty;

        [MaxLength(200)]
        public string? Description { get; set; }

        /// <summary>Percent hoặc FixedAmount</summary>
        [Required]
        [MaxLength(20)]
        public string DiscountType { get; set; } = "Percent";

        [Range(0, 100000000)]
        public decimal DiscountValue { get; set; }

        [Range(0, 100000000)]
        public decimal MinOrderAmount { get; set; } = 0;

        [Range(1, 100000)]
        public int MaxUsage { get; set; } = 100;

        public int UsedCount { get; set; } = 0;

        public DateTime ValidFrom { get; set; } = DateTime.UtcNow;
        public DateTime ValidTo { get; set; } = DateTime.UtcNow.AddMonths(3);

        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
