using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanlyPhongtapGymFitnessClub.Models
{
    /// <summary>
    /// Model đại diện cho Nhân viên lễ tân / Bán hàng / CSKH trong phòng Gym
    /// </summary>
    public class Staff
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string Username { get; set; } = string.Empty;

        public byte[]? PasswordSalt { get; set; }
        public byte[]? PasswordHash { get; set; }

        [Required]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MaxLength(15)]
        [Phone]
        public string Phone { get; set; } = string.Empty;

        [MaxLength(10)]
        public string Gender { get; set; } = "Female";

        public DateTime? DateOfBirth { get; set; }

        [Required]
        [MaxLength(30)]
        public string WorkShift { get; set; } = "Morning";

        [Range(1, 20)]
        public int CounterNumber { get; set; } = 1;

        [MaxLength(50)]
        public string Department { get; set; } = "Reception";

        public DateTime HireDate { get; set; } = DateTime.UtcNow;

        public bool IsOnDuty { get; set; } = true;

        public virtual ICollection<User> RegisteredUsers { get; set; } = new List<User>();
        public virtual ICollection<Product> ManagedProducts { get; set; } = new List<Product>();

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}
