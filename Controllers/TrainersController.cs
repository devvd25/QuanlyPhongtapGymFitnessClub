using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Services;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Quản lý Huấn luyện viên (Trainers) - Sử dụng ITrainerService
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class TrainersController : ControllerBase
    {
        private readonly ITrainerService _trainerService;

        public TrainersController(ITrainerService trainerService)
        {
            _trainerService = trainerService;
        }

        // GET api/trainers
        [HttpGet]
        public ActionResult<List<TrainerResponseDto>> GetAll(
            [FromQuery] string? search,
            [FromQuery] string? specialty)
        {
            return Ok(_trainerService.GetAll(search, specialty));
        }

        // GET api/trainers/{id}
        [HttpGet("{id:int}")]
        public ActionResult<TrainerResponseDto> GetById(int id)
        {
            var trainer = _trainerService.GetById(id);
            if (trainer == null)
                return NotFound(new { message = $"Không tìm thấy Huấn luyện viên có Id = {id}" });

            return Ok(trainer);
        }

        // POST api/trainers
        [Authorize(Roles = "Admin,Staff")]
        [HttpPost]
        public ActionResult<TrainerResponseDto> Create([FromBody] TrainerCreateDto dto)
        {
            var result = _trainerService.Create(dto);
            if (!result.IsSuccess)
                return BadRequest(new { message = result.Message });

            return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result.Data);
        }

        // PUT api/trainers/{id}
        [Authorize(Roles = "Admin,Staff")]
        [HttpPut("{id:int}")]
        public IActionResult Update(int id, [FromBody] TrainerUpdateDto dto)
        {
            var result = _trainerService.Update(id, dto);
            if (!result.IsSuccess)
            {
                if (result.Message.Contains("Không tìm thấy"))
                    return NotFound(new { message = result.Message });
                return BadRequest(new { message = result.Message });
            }

            return Ok(new { message = result.Message });
        }

        // DELETE api/trainers/{id}
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public IActionResult Delete(int id)
        {
            var deleted = _trainerService.Delete(id);
            if (!deleted)
                return NotFound(new { message = $"Không tìm thấy Huấn luyện viên có Id = {id}" });

            return Ok(new { message = $"Đã xóa Huấn luyện viên Id = {id}" });
        }

        // GET api/trainers/{id}/members
        [Authorize(Roles = "Admin,Staff,Trainer")]
        [HttpGet("{id:int}/members")]
        public ActionResult<List<UserResponseDto>> GetAssignedMembers(int id)
        {
            var members = _trainerService.GetAssignedMembers(id);
            if (members == null)
                return NotFound(new { message = $"Không tìm thấy Huấn luyện viên có Id = {id}" });

            return Ok(members);
        }

        // POST api/trainers/{id}/members/{memberId}
        [Authorize(Roles = "Admin,Staff")]
        [HttpPost("{id:int}/members/{memberId:int}")]
        public IActionResult AssignMember(int id, int memberId)
        {
            var result = _trainerService.AssignMember(id, memberId);
            if (!result.IsSuccess)
            {
                return result.StatusCode == 404
                    ? NotFound(new { message = result.Message })
                    : BadRequest(new { message = result.Message });
            }

            return Ok(new { message = result.Message });
        }

        // DELETE api/trainers/{id}/members/{memberId}
        [Authorize(Roles = "Admin,Staff")]
        [HttpDelete("{id:int}/members/{memberId:int}")]
        public IActionResult UnassignMember(int id, int memberId)
        {
            var result = _trainerService.UnassignMember(id, memberId);
            if (!result.IsSuccess)
            {
                return result.StatusCode == 404
                    ? NotFound(new { message = result.Message })
                    : BadRequest(new { message = result.Message });
            }

            return Ok(new { message = result.Message });
        }
    }
}
