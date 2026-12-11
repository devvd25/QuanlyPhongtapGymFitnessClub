using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.DTOs.Common;
using QuanlyPhongtapGymFitnessClub.Services;
using System.Security.Claims;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Quản lý Hội viên Gym (Users)
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly IAuthService _authService;
        private readonly IAuditService _audit;

        public UsersController(IUserService userService, IAuthService authService, IAuditService audit)
        {
            _userService = userService;
            _authService = authService;
            _audit = audit;
        }

        [Authorize(Roles = "Admin,Staff,Trainer")]
        [HttpGet]
        public async Task<ActionResult<PagedResult<UserResponseDto>>> GetAll([FromQuery] UserQueryParameters queryParams)
        {
            var result = await _userService.GetAllAsync(queryParams);
            return Ok(result);
        }

        [Authorize]
        [HttpGet("{id:int}")]
        public async Task<ActionResult<UserResponseDto>> GetById(int id)
        {
            var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? string.Empty;
            var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub") ?? string.Empty;
            if (role == "Member" && (!int.TryParse(sub, out int uid) || uid != id))
                return Forbid();

            var user = await _userService.GetByIdAsync(id);
            if (user == null)
            {
                return NotFound(new { message = $"Không tìm thấy người dùng có Id = {id}" });
            }

            return Ok(user);
        }

        [AllowAnonymous]
        [HttpPost("register")]
        [EnableRateLimiting("AuthPolicy")]
        public async Task<ActionResult<UserResponseDto>> Register([FromBody] UserRegisterDto request)
        {
            var result = await _userService.RegisterAsync(request);
            if (!result.IsSuccess)
            {
                return BadRequest(new { message = result.Message });
            }

            await _audit.LogAsync(result.Data!.Username, "Member", "REGISTER", "User", result.Data.Id.ToString(),
                $"Đăng ký hội viên mới gói {result.Data.MembershipPackage}");

            return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result.Data);
        }

        [AllowAnonymous]
        [HttpPost("login")]
        [EnableRateLimiting("AuthPolicy")]
        public async Task<IActionResult> Login([FromBody] UserLoginDto dto)
        {
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
            var result = await _authService.LoginWithRefreshAsync(dto, ip);

            if (result == null)
            {
                return Unauthorized(new { message = "Tên đăng nhập hoặc mật khẩu không chính xác." });
            }

            return Ok(new
            {
                token        = result.Token,
                refreshToken = result.RefreshToken,
                userId       = result.UserId,
                username     = result.Username,
                fullName     = result.FullName,
                role         = result.Role,
                expiresAt    = result.ExpiresAt,
                message      = "Đăng nhập thành công!"
            });
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UserUpdateDto request)
        {
            var result = await _userService.UpdateAsync(id, request);
            if (!result.IsSuccess)
            {
                return BadRequest(new { message = result.Message });
            }

            return Ok(new { message = result.Message });
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpPost("{id:int}/renew")]
        public async Task<IActionResult> RenewMembership(int id, [FromBody] RenewMembershipDto request)
        {
            var result = await _userService.RenewMembershipAsync(id, request);
            if (!result.IsSuccess)
            {
                return BadRequest(new { message = result.Message });
            }

            var actor = User.FindFirstValue("name") ?? "system";
            var actorRole = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? "Staff";
            await _audit.LogAsync(actor, actorRole, "RENEW_MEMBERSHIP", "User", id.ToString(), result.Message);

            return Ok(new
            {
                message = result.Message,
                user    = result.Data
            });
        }

        [Authorize(Roles = "Admin,Staff,Trainer")]
        [HttpPost("{id:int}/use-pt-session")]
        public async Task<IActionResult> UsePtSession(int id)
        {
            var result = await _userService.UsePtSessionAsync(id);
            if (!result.IsSuccess)
            {
                return BadRequest(new { message = result.Message });
            }

            return Ok(new
            {
                message = result.Message,
                user    = result.Data
            });
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _userService.DeleteAsync(id);
            if (!result.IsSuccess)
            {
                return NotFound(new { message = result.Message });
            }

            var actor = User.FindFirstValue("name") ?? "admin";
            await _audit.LogAsync(actor, "Admin", "DELETE_USER", "User", id.ToString(), result.Message);

            return Ok(new { message = result.Message });
        }
    }
}
