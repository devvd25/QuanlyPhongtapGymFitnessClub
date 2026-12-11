using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Models;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Quản lý Gói tập Hội viên (Membership Packages) - Giá tiền, Thời hạn và Số buổi PT
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class MembershipPackagesController : ControllerBase
    {
        private readonly AppDbContext _db;

        public MembershipPackagesController(AppDbContext db)
        {
            _db = db;
        }

        // GET api/membershippackages
        [HttpGet]
        public ActionResult<List<MembershipPackageResponseDto>> GetAll([FromQuery] bool? activeOnly)
        {
            var query = _db.MembershipPackages.AsQueryable();

            if (activeOnly.HasValue && activeOnly.Value)
            {
                query = query.Where(p => p.IsActive);
            }

            var list = query
                .OrderBy(p => p.Price)
                .Select(p => new MembershipPackageResponseDto
                {
                    Id                 = p.Id,
                    Code               = p.Code,
                    Name               = p.Name,
                    Price              = p.Price,
                    DurationMonths     = p.DurationMonths,
                    IncludedPtSessions = p.IncludedPtSessions,
                    Description        = p.Description,
                    IsActive           = p.IsActive,
                    CreatedAt          = p.CreatedAt
                })
                .ToList();

            return Ok(list);
        }

        // GET api/membershippackages/{id}
        [HttpGet("{id:int}")]
        public ActionResult<MembershipPackageResponseDto> GetById(int id)
        {
            var p = _db.MembershipPackages.FirstOrDefault(x => x.Id == id);
            if (p == null)
                return NotFound(new { message = $"Không tìm thấy gói tập có Id = {id}" });

            return Ok(new MembershipPackageResponseDto
            {
                Id                 = p.Id,
                Code               = p.Code,
                Name               = p.Name,
                Price              = p.Price,
                DurationMonths     = p.DurationMonths,
                IncludedPtSessions = p.IncludedPtSessions,
                Description        = p.Description,
                IsActive           = p.IsActive,
                CreatedAt          = p.CreatedAt
            });
        }

        // POST api/membershippackages
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public ActionResult<MembershipPackageResponseDto> Create([FromBody] MembershipPackageCreateDto dto)
        {
            var code = dto.Code.Trim();
            bool exists = _db.MembershipPackages.Any(p => p.Code.ToLower() == code.ToLower());
            if (exists)
                return BadRequest(new { message = $"Mã gói tập '{code}' đã tồn tại." });

            var pkg = new MembershipPackage
            {
                Code               = code,
                Name               = dto.Name.Trim(),
                Price              = dto.Price,
                DurationMonths     = dto.DurationMonths,
                IncludedPtSessions = dto.IncludedPtSessions,
                Description        = dto.Description,
                IsActive           = true,
                CreatedAt          = DateTime.UtcNow
            };

            _db.MembershipPackages.Add(pkg);
            _db.SaveChanges();

            return CreatedAtAction(nameof(GetById), new { id = pkg.Id }, new MembershipPackageResponseDto
            {
                Id                 = pkg.Id,
                Code               = pkg.Code,
                Name               = pkg.Name,
                Price              = pkg.Price,
                DurationMonths     = pkg.DurationMonths,
                IncludedPtSessions = pkg.IncludedPtSessions,
                Description        = pkg.Description,
                IsActive           = pkg.IsActive,
                CreatedAt          = pkg.CreatedAt
            });
        }

        // PUT api/membershippackages/{id}
        [Authorize(Roles = "Admin")]
        [HttpPut("{id:int}")]
        public IActionResult Update(int id, [FromBody] MembershipPackageUpdateDto dto)
        {
            var pkg = _db.MembershipPackages.FirstOrDefault(p => p.Id == id);
            if (pkg == null)
                return NotFound(new { message = $"Không tìm thấy gói tập có Id = {id}" });

            if (!string.IsNullOrWhiteSpace(dto.Name))       pkg.Name               = dto.Name.Trim();
            if (dto.Price.HasValue)                         pkg.Price              = dto.Price.Value;
            if (dto.DurationMonths.HasValue)                pkg.DurationMonths     = dto.DurationMonths.Value;
            if (dto.IncludedPtSessions.HasValue)            pkg.IncludedPtSessions = dto.IncludedPtSessions.Value;
            if (dto.Description != null)                    pkg.Description        = dto.Description;
            if (dto.IsActive.HasValue)                      pkg.IsActive           = dto.IsActive.Value;
            pkg.UpdatedAt = DateTime.UtcNow;

            _db.SaveChanges();

            return Ok(new { message = $"Đã cập nhật gói tập '{pkg.Code}' thành công." });
        }

        // DELETE api/membershippackages/{id}
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public IActionResult Delete(int id)
        {
            var pkg = _db.MembershipPackages.FirstOrDefault(p => p.Id == id);
            if (pkg == null)
                return NotFound(new { message = $"Không tìm thấy gói tập có Id = {id}" });

            bool inUse = _db.Users.Any(u => u.MembershipPackage == pkg.Code && !u.IsDeleted);
            if (inUse)
                return BadRequest(new { message = $"Không thể xóa gói tập '{pkg.Code}' vì đang có hội viên sử dụng. Bạn có thể chuyển IsActive = false." });

            _db.MembershipPackages.Remove(pkg);
            _db.SaveChanges();

            return Ok(new { message = $"Đã xóa gói tập Id = {id} thành công." });
        }
    }
}
