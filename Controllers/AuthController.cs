using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Services;
using System.Security.Claims;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Xác thực đa vai trò (Admin / Staff / Trainer / Member), Refresh Token và Đổi mật khẩu
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        [EnableRateLimiting("AuthPolicy")]
        public async Task<IActionResult> Login([FromBody] UserLoginDto request)
        {
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
            var result = await _authService.LoginWithRefreshAsync(request, ip);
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

        [HttpPost("refresh")]
        public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequestDto request)
        {
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
            var result = await _authService.RefreshTokenAsync(request.RefreshToken, ip);
            if (result == null)
            {
                return Unauthorized(new { message = "Refresh token không hợp lệ hoặc đã hết hạn." });
            }

            return Ok(new
            {
                token        = result.Token,
                refreshToken = result.RefreshToken,
                userId       = result.UserId,
                username     = result.Username,
                fullName     = result.FullName,
                role         = result.Role,
                expiresAt    = result.ExpiresAt
            });
        }

        [HttpPost("revoke")]
        public async Task<IActionResult> Revoke([FromBody] RefreshTokenRequestDto request)
        {
            await _authService.RevokeRefreshTokenAsync(request.RefreshToken);
            return Ok(new { message = "Đã thu hồi phiên đăng nhập." });
        }

        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        {
            var username = User.FindFirstValue("name") ?? User.Identity?.Name ?? string.Empty;
            var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? "Member";

            var result = await _authService.ChangePasswordAsync(username, role, dto);
            if (!result.IsSuccess)
            {
                return BadRequest(new { message = result.Message });
            }

            return Ok(new { message = result.Message });
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> Me()
        {
            var username = User.FindFirstValue("name") ?? User.Identity?.Name ?? string.Empty;
            var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role") ?? "Member";

            var profile = await _authService.GetCurrentAccountAsync(username, role);
            if (profile == null)
            {
                return NotFound(new { message = "Không tìm thấy thông tin tài khoản hiện tại." });
            }

            return Ok(profile);
        }
    }
}
