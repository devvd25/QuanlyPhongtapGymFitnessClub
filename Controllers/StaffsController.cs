using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Services;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Quản lý Nhân viên lễ tân và Bán hàng (Staffs) - Sử dụng IStaffService
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin,Staff")]
    public class StaffsController : ControllerBase
    {
        private readonly IStaffService _staffService;

        public StaffsController(IStaffService staffService)
        {
            _staffService = staffService;
        }

        // GET api/staffs
        [HttpGet]
        public ActionResult<List<StaffResponseDto>> GetAll(
            [FromQuery] string? search,
            [FromQuery] string? workShift,
            [FromQuery] bool? isOnDuty)
        {
            return Ok(_staffService.GetAll(search, workShift, isOnDuty));
        }

        // GET api/staffs/{id}
        [HttpGet("{id:int}")]
        public ActionResult<StaffResponseDto> GetById(int id)
        {
            var staff = _staffService.GetById(id);
            if (staff == null)
                return NotFound(new { message = $"Không tìm thấy nhân viên có Id = {id}" });

            return Ok(staff);
        }

        // POST api/staffs
        [HttpPost]
        public ActionResult<StaffResponseDto> Create([FromBody] StaffCreateDto dto)
        {
            var result = _staffService.Create(dto);
            if (!result.IsSuccess)
                return BadRequest(new { message = result.Message });

            return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result.Data);
        }

        // PUT api/staffs/{id}
        [HttpPut("{id:int}")]
        public IActionResult Update(int id, [FromBody] StaffUpdateDto dto)
        {
            var result = _staffService.Update(id, dto);
            if (!result.IsSuccess)
            {
                return result.StatusCode == 404
                    ? NotFound(new { message = result.Message })
                    : BadRequest(new { message = result.Message });
            }

            return Ok(new { message = result.Message });
        }

        // DELETE api/staffs/{id}
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public IActionResult Delete(int id)
        {
            var result = _staffService.Delete(id);
            if (!result.IsSuccess)
            {
                return result.StatusCode == 404
                    ? NotFound(new { message = result.Message })
                    : BadRequest(new { message = result.Message });
            }

            return Ok(new { message = result.Message });
        }

        // PATCH api/staffs/{id}/toggle-duty
        [HttpPatch("{id:int}/toggle-duty")]
        public IActionResult ToggleDutyStatus(int id)
        {
            var result = _staffService.ToggleDutyStatus(id);
            if (!result.IsSuccess)
                return NotFound(new { message = result.Message });

            return Ok(new
            {
                message  = result.Message,
                isOnDuty = result.IsOnDuty
            });
        }
    }
}
