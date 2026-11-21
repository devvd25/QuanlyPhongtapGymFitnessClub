using System.ComponentModel.DataAnnotations;

namespace QuanlyPhongtapGymFitnessClub.DTOs
{
    public class MembershipPackageCreateDto
    {
        [Required(ErrorMessage = "Mã gói tập là bắt buộc")]
        [MaxLength(30)]
        public string Code { get; set; } = string.Empty;

        [Required(ErrorMessage = "Tên gói tập là bắt buộc")]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [Range(0, 100_000_000, ErrorMessage = "Giá gói tập phải từ 0 đến 100,000,000 VNĐ")]
        public decimal Price { get; set; }

        [Required]
        [Range(1, 60, ErrorMessage = "Thời hạn gói phải từ 1 đến 60 tháng")]
        public int DurationMonths { get; set; } = 1;

        [Range(0, 500, ErrorMessage = "Số buổi PT tặng kèm từ 0 đến 500 buổi")]
        public int IncludedPtSessions { get; set; } = 0;

        [MaxLength(500)]
        public string? Description { get; set; }
    }

    public class MembershipPackageUpdateDto
    {
        [MaxLength(100)]
        public string? Name { get; set; }

        [Range(0, 100_000_000, ErrorMessage = "Giá gói tập phải từ 0 đến 100,000,000 VNĐ")]
        public decimal? Price { get; set; }

        [Range(1, 60, ErrorMessage = "Thời hạn gói phải từ 1 đến 60 tháng")]
        public int? DurationMonths { get; set; }

        [Range(0, 500, ErrorMessage = "Số buổi PT tặng kèm từ 0 đến 500 buổi")]
        public int? IncludedPtSessions { get; set; }

        [MaxLength(500)]
        public string? Description { get; set; }

        public bool? IsActive { get; set; }
    }

    public class MembershipPackageResponseDto
    {
        public int Id { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int DurationMonths { get; set; }
        public int IncludedPtSessions { get; set; }
        public string? Description { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
