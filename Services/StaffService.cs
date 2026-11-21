using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Models;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    public class StaffService : IStaffService
    {
        private readonly AppDbContext _context;

        public StaffService(AppDbContext context)
        {
            _context = context;
        }

        public List<StaffResponseDto> GetAll(string? search, string? workShift, bool? isOnDuty)
        {
            var query = _context.Staffs.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var searchLower = search.Trim().ToLower();
                query = query.Where(s => s.FullName.ToLower().Contains(searchLower)
                                      || s.Username.ToLower().Contains(searchLower)
                                      || s.Department.ToLower().Contains(searchLower));
            }

            if (!string.IsNullOrWhiteSpace(workShift))
            {
                query = query.Where(s => s.WorkShift == workShift);
            }

            if (isOnDuty.HasValue)
            {
                query = query.Where(s => s.IsOnDuty == isOnDuty.Value);
            }

            return query.Select(s => new StaffResponseDto
            {
                Id            = s.Id,
                Username      = s.Username,
                FullName      = s.FullName,
                Email         = s.Email,
                Phone         = s.Phone,
                Gender        = s.Gender,
                DateOfBirth   = s.DateOfBirth,
                WorkShift     = s.WorkShift,
                CounterNumber = s.CounterNumber,
                Department    = s.Department,
                HireDate      = s.HireDate,
                IsOnDuty      = s.IsOnDuty,
                IsActive      = s.IsActive,
                CreatedAt     = s.CreatedAt
            }).ToList();
        }

        public StaffResponseDto? GetById(int id)
        {
            var staff = _context.Staffs.FirstOrDefault(s => s.Id == id);
            if (staff == null) return null;

            return new StaffResponseDto
            {
                Id            = staff.Id,
                Username      = staff.Username,
                FullName      = staff.FullName,
                Email         = staff.Email,
                Phone         = staff.Phone,
                Gender        = staff.Gender,
                DateOfBirth   = staff.DateOfBirth,
                WorkShift     = staff.WorkShift,
                CounterNumber = staff.CounterNumber,
                Department    = staff.Department,
                HireDate      = staff.HireDate,
                IsOnDuty      = staff.IsOnDuty,
                IsActive      = staff.IsActive,
                CreatedAt     = staff.CreatedAt
            };
        }

        public (bool IsSuccess, string Message, StaffResponseDto? Data) Create(StaffCreateDto dto)
        {
            bool isExist = _context.Staffs.Any(s => s.Username == dto.Username || s.Email == dto.Email);
            if (isExist)
            {
                return (false, "Username hoặc Email đã được sử dụng.", null);
            }

            var newStaff = new Staff
            {
                Username      = dto.Username.Trim(),
                FullName      = dto.FullName.Trim(),
                Email         = dto.Email.Trim(),
                Phone         = dto.Phone.Trim(),
                Gender        = dto.Gender,
                DateOfBirth   = dto.DateOfBirth,
                WorkShift     = dto.WorkShift,
                CounterNumber = dto.CounterNumber,
                Department    = dto.Department,
                HireDate      = DateTime.UtcNow,
                CreatedAt     = DateTime.UtcNow,
                IsActive      = true,
                IsOnDuty      = false
            };

            _context.Staffs.Add(newStaff);
            _context.SaveChanges();

            return (true, "Thêm nhân viên thành công.", GetById(newStaff.Id)!);
        }

        public (bool IsSuccess, int StatusCode, string Message, StaffResponseDto? Data) Update(int id, StaffUpdateDto dto)
        {
            var staff = _context.Staffs.FirstOrDefault(s => s.Id == id);
            if (staff == null)
            {
                return (false, 404, $"Không tìm thấy nhân viên có Id = {id}", null);
            }

            if (!string.IsNullOrWhiteSpace(dto.Email) && dto.Email != staff.Email)
            {
                bool emailExists = _context.Staffs.Any(s => s.Email == dto.Email && s.Id != id);
                if (emailExists)
                {
                    return (false, 400, "Email đã được sử dụng bởi nhân viên khác.", null);
                }
                staff.Email = dto.Email.Trim();
            }

            if (!string.IsNullOrWhiteSpace(dto.FullName))   staff.FullName      = dto.FullName.Trim();
            if (!string.IsNullOrWhiteSpace(dto.Phone))      staff.Phone         = dto.Phone.Trim();
            if (!string.IsNullOrWhiteSpace(dto.WorkShift))  staff.WorkShift     = dto.WorkShift;
            if (dto.CounterNumber.HasValue)                 staff.CounterNumber = dto.CounterNumber.Value;
            if (!string.IsNullOrWhiteSpace(dto.Department)) staff.Department    = dto.Department;
            if (dto.IsOnDuty.HasValue)                      staff.IsOnDuty      = dto.IsOnDuty.Value;
            if (dto.IsActive.HasValue)                      staff.IsActive      = dto.IsActive.Value;

            staff.UpdatedAt = DateTime.UtcNow;
            _context.SaveChanges();

            return (true, 200, $"Cập nhật thành công nhân viên Id = {id}", GetById(id));
        }

        public (bool IsSuccess, int StatusCode, string Message) Delete(int id)
        {
            var staff = _context.Staffs.FirstOrDefault(s => s.Id == id);
            if (staff == null)
            {
                return (false, 404, $"Không tìm thấy nhân viên có Id = {id}");
            }

            bool hasInvoices = _context.Invoices.Any(i => i.StaffId == id);
            if (hasInvoices)
            {
                return (false, 400, "Không thể xóa nhân viên này vì đã có hóa đơn được lập bởi nhân viên. Bạn có thể cập nhật IsActive = false để khóa.");
            }

            _context.Staffs.Remove(staff);
            _context.SaveChanges();
            return (true, 200, $"Đã xóa nhân viên Id = {id}");
        }

        public (bool IsSuccess, string Message, bool IsOnDuty) ToggleDutyStatus(int id)
        {
            var staff = _context.Staffs.FirstOrDefault(s => s.Id == id);
            if (staff == null)
            {
                return (false, $"Không tìm thấy nhân viên có Id = {id}", false);
            }

            staff.IsOnDuty  = !staff.IsOnDuty;
            staff.UpdatedAt = DateTime.UtcNow;
            _context.SaveChanges();

            return (true, $"Đã cập nhật trạng thái trực ca của {staff.FullName}.", staff.IsOnDuty);
        }
    }
}
