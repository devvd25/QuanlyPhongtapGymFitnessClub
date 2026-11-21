using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Models;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    public class TrainerService : ITrainerService
    {
        private readonly AppDbContext _context;

        public TrainerService(AppDbContext context)
        {
            _context = context;
        }

        public List<TrainerResponseDto> GetAll(string? search, string? specialty)
        {
            var query = _context.Trainers
                .Include(t => t.AssignedMembers)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var searchLower = search.Trim().ToLower();
                query = query.Where(t => t.FullName.ToLower().Contains(searchLower)
                                      || t.Username.ToLower().Contains(searchLower));
            }

            if (!string.IsNullOrWhiteSpace(specialty))
            {
                query = query.Where(t => t.Specialty == specialty);
            }

            return query.ToList().Select(MapToDto).ToList();
        }

        public TrainerResponseDto? GetById(int id)
        {
            var trainer = _context.Trainers
                .Include(tr => tr.AssignedMembers)
                .FirstOrDefault(x => x.Id == id);

            return trainer == null ? null : MapToDto(trainer);
        }

        public (bool IsSuccess, string Message, TrainerResponseDto? Data) Create(TrainerCreateDto dto)
        {
            bool isExist = _context.Trainers.Any(t => t.Username == dto.Username || t.Email == dto.Email);
            if (isExist)
            {
                return (false, "Username hoặc Email đã được sử dụng.", null);
            }

            var newTrainer = new Trainer
            {
                Username       = dto.Username.Trim(),
                FullName       = dto.FullName.Trim(),
                Email          = dto.Email.Trim(),
                Phone          = dto.Phone.Trim(),
                Gender         = dto.Gender,
                DateOfBirth    = dto.DateOfBirth,
                Specialty      = dto.Specialty,
                Certifications = dto.Certifications,
                HourlyRate     = dto.HourlyRate,
                MaxMembers     = dto.MaxMembers,
                CreatedAt      = DateTime.UtcNow,
                IsActive       = true
            };

            _context.Trainers.Add(newTrainer);
            _context.SaveChanges();

            return (true, "Thêm huấn luyện viên thành công.", MapToDto(newTrainer));
        }

        public (bool IsSuccess, string Message, TrainerResponseDto? Data) Update(int id, TrainerUpdateDto dto)
        {
            var trainer = _context.Trainers
                .Include(t => t.AssignedMembers)
                .FirstOrDefault(t => t.Id == id);
            if (trainer == null)
            {
                return (false, $"Không tìm thấy Huấn luyện viên có Id = {id}", null);
            }

            if (!string.IsNullOrWhiteSpace(dto.Email) && dto.Email != trainer.Email)
            {
                bool emailExists = _context.Trainers.Any(t => t.Email == dto.Email && t.Id != id);
                if (emailExists)
                {
                    return (false, "Email đã được sử dụng bởi Huấn luyện viên khác.", null);
                }
                trainer.Email = dto.Email.Trim();
            }

            if (!string.IsNullOrWhiteSpace(dto.FullName))       trainer.FullName       = dto.FullName.Trim();
            if (!string.IsNullOrWhiteSpace(dto.Phone))          trainer.Phone          = dto.Phone.Trim();
            if (!string.IsNullOrWhiteSpace(dto.Specialty))      trainer.Specialty      = dto.Specialty;
            if (dto.Certifications != null)                     trainer.Certifications = dto.Certifications;
            if (dto.HourlyRate.HasValue)                        trainer.HourlyRate     = dto.HourlyRate.Value;
            if (dto.MaxMembers.HasValue)                        trainer.MaxMembers     = dto.MaxMembers.Value;
            if (dto.IsActive.HasValue)                          trainer.IsActive       = dto.IsActive.Value;

            trainer.UpdatedAt = DateTime.UtcNow;
            _context.SaveChanges();

            return (true, $"Cập nhật thành công Huấn luyện viên Id = {id}", MapToDto(trainer));
        }

        public bool Delete(int id)
        {
            var trainer = _context.Trainers.FirstOrDefault(t => t.Id == id);
            if (trainer == null) return false;

            _context.Trainers.Remove(trainer);
            _context.SaveChanges();
            return true;
        }

        public List<UserResponseDto>? GetAssignedMembers(int trainerId)
        {
            var trainer = _context.Trainers
                .Include(t => t.AssignedMembers)
                .FirstOrDefault(t => t.Id == trainerId);
            if (trainer == null) return null;

            return trainer.AssignedMembers
                .Where(u => !u.IsDeleted)
                .Select(u => new UserResponseDto
                {
                    Id                  = u.Id,
                    Username            = u.Username,
                    FullName            = u.FullName,
                    Email               = u.Email,
                    Phone               = u.Phone,
                    MembershipPackage   = u.MembershipPackage,
                    MembershipStatus    = u.MembershipStatus,
                    MembershipEndDate   = u.MembershipEndDate,
                    RemainingPtSessions = u.RemainingPtSessions,
                    AssignedTrainerId   = trainer.Id,
                    AssignedTrainerName = trainer.FullName,
                    IsActive            = u.IsActive,
                    CreatedAt           = u.CreatedAt
                })
                .ToList();
        }

        public (bool IsSuccess, int StatusCode, string Message) AssignMember(int trainerId, int memberId)
        {
            var trainer = _context.Trainers
                .Include(t => t.AssignedMembers)
                .FirstOrDefault(t => t.Id == trainerId);

            if (trainer == null)
                return (false, 404, $"Không tìm thấy Huấn luyện viên có Id = {trainerId}");

            var activeMembers = trainer.AssignedMembers.Where(m => !m.IsDeleted).ToList();

            if (activeMembers.Any(m => m.Id == memberId))
                return (true, 200, "Hội viên này đã được phân công cho HLV này rồi.");

            if (activeMembers.Count >= trainer.MaxMembers)
                return (false, 400, $"HLV '{trainer.FullName}' đã đạt giới hạn tối đa ({trainer.MaxMembers} học viên).");

            var user = _context.Users.FirstOrDefault(u => u.Id == memberId && !u.IsDeleted);
            if (user == null)
                return (false, 404, $"Không tìm thấy Hội viên có Id = {memberId}");

            user.AssignedTrainerId = trainer.Id;
            trainer.UpdatedAt = DateTime.UtcNow;
            _context.SaveChanges();

            return (true, 200, $"Đã phân công Hội viên '{user.FullName}' cho HLV '{trainer.FullName}' thành công.");
        }

        public (bool IsSuccess, int StatusCode, string Message) UnassignMember(int trainerId, int memberId)
        {
            var trainer = _context.Trainers
                .Include(t => t.AssignedMembers)
                .FirstOrDefault(t => t.Id == trainerId);

            if (trainer == null)
                return (false, 404, $"Không tìm thấy Huấn luyện viên có Id = {trainerId}");

            var member = trainer.AssignedMembers.FirstOrDefault(m => m.Id == memberId && !m.IsDeleted);
            if (member == null)
                return (false, 404, $"Hội viên Id = {memberId} hiện không thuộc phụ trách của HLV '{trainer.FullName}'.");

            member.AssignedTrainerId = null;
            member.UpdatedAt = DateTime.UtcNow;
            trainer.UpdatedAt = DateTime.UtcNow;
            _context.SaveChanges();

            return (true, 200, $"Đã gỡ phân công Hội viên '{member.FullName}' khỏi HLV '{trainer.FullName}'.");
        }

        private static TrainerResponseDto MapToDto(Trainer t)
        {
            var activeMembers = t.AssignedMembers?.Where(m => !m.IsDeleted).ToList() ?? new List<User>();
            return new TrainerResponseDto
            {
                Id                  = t.Id,
                Username            = t.Username,
                FullName            = t.FullName,
                Email               = t.Email,
                Phone               = t.Phone,
                Gender              = t.Gender,
                DateOfBirth         = t.DateOfBirth,
                Specialty           = t.Specialty,
                Certifications      = t.Certifications,
                Rating              = t.Rating,
                HourlyRate          = t.HourlyRate,
                MaxMembers          = t.MaxMembers,
                AssignedMemberIds   = activeMembers.Select(m => m.Id).ToList(),
                CurrentMembersCount = activeMembers.Count,
                IsActive            = t.IsActive,
                CreatedAt           = t.CreatedAt
            };
        }
    }
}
