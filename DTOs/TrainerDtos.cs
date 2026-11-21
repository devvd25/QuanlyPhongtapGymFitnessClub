using System.ComponentModel.DataAnnotations;
using QuanlyPhongtapGymFitnessClub.Attributes;

namespace QuanlyPhongtapGymFitnessClub.DTOs
{
    /// <summary>
    /// Chuyên môn của Huấn luyện viên thể hình
    /// </summary>
    public enum TrainerSpecialty
    {
        Gym,
        Fitness,
        Bodybuilding,
        Yoga,
        Boxing,
        Pilates
    }

    /// <summary>
    /// DTO tiếp nhận dữ liệu khi thêm mới Huấn luyện viên (Personal Trainer)
    /// </summary>
    public class TrainerCreateDto
    {
        [Required(ErrorMessage = "Username là bắt buộc")]
        [MinLength(3, ErrorMessage = "Username phải có ít nhất 3 ký tự")]
        [MaxLength(50, ErrorMessage = "Username tối đa 50 ký tự")]
        public string Username { get; set; } = string.Empty;

        [Required(ErrorMessage = "Họ và tên là bắt buộc")]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email là bắt buộc")]
        [EmailAddress(ErrorMessage = "Định dạng email không hợp lệ")]
        [MaxLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Số điện thoại là bắt buộc")]
        [Phone(ErrorMessage = "Số điện thoại không hợp lệ")]
        [MaxLength(15)]
        public string Phone { get; set; } = string.Empty;

        [MaxLength(10)]
        public string Gender { get; set; } = "Male";

        /// <summary>
        /// Ngày sinh (Custom Validation: HLV phải từ 18 đến 60 tuổi)
        /// </summary>
        [GymAgeValidation(18, 60, ErrorMessage = "Huấn luyện viên phải trong độ tuổi từ 18 đến 60 tuổi")]
        public DateTime? DateOfBirth { get; set; }

        [Required(ErrorMessage = "Chuyên môn giảng dạy là bắt buộc (Gym, Fitness, Yoga, Boxing...)")]
        public string Specialty { get; set; } = "Gym";

        [MaxLength(200, ErrorMessage = "Chứng chỉ tối đa 200 ký tự")]
        public string Certifications { get; set; } = string.Empty;

        [Range(100000, 5000000, ErrorMessage = "Giá thuê PT theo giờ phải từ 100,000 VNĐ đến 5,000,000 VNĐ")]
        public decimal HourlyRate { get; set; } = 300000;

        /// <summary>
        /// Số học viên tối đa (Custom Validation: phải là số chẵn để ghép cặp luyện tập)
        /// </summary>
        [Range(2, 50, ErrorMessage = "Số học viên tối đa từ 2 đến 50 người")]
        [MustBeEven(ErrorMessage = "Số lượng học viên tối đa phải là số chẵn để tiện ghép cặp luyện tập")]
        public int MaxMembers { get; set; } = 10;
    }

    /// <summary>
    /// DTO cập nhật thông tin Huấn luyện viên (tất cả trường là optional)
    /// </summary>
    public class TrainerUpdateDto
    {
        [MaxLength(100)]
        public string? FullName { get; set; }

        [EmailAddress(ErrorMessage = "Định dạng email không hợp lệ")]
        [MaxLength(100)]
        public string? Email { get; set; }

        [Phone(ErrorMessage = "Số điện thoại không hợp lệ")]
        [MaxLength(15)]
        public string? Phone { get; set; }

        public string? Specialty { get; set; }

        [MaxLength(200)]
        public string? Certifications { get; set; }

        [Range(100000, 5000000, ErrorMessage = "Giá thuê PT theo giờ phải từ 100,000 VNĐ đến 5,000,000 VNĐ")]
        public decimal? HourlyRate { get; set; }

        [Range(2, 50, ErrorMessage = "Số học viên tối đa từ 2 đến 50 người")]
        [MustBeEven(ErrorMessage = "Số lượng học viên tối đa phải là số chẵn")]
        public int? MaxMembers { get; set; }

        public bool? IsActive { get; set; }
    }

    /// <summary>
    /// DTO thông tin Huấn luyện viên trả về Client (không chứa thông tin nhạy cảm)
    /// </summary>
    public class TrainerResponseDto
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Gender { get; set; } = string.Empty;
        public DateTime? DateOfBirth { get; set; }
        public string Specialty { get; set; } = string.Empty;
        public string Certifications { get; set; } = string.Empty;
        public double Rating { get; set; }
        public decimal HourlyRate { get; set; }
        public int MaxMembers { get; set; }
        public int CurrentMembersCount { get; set; }
        public List<int> AssignedMemberIds { get; set; } = new();
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
