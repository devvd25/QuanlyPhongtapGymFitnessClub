using Microsoft.AspNetCore.Mvc;
using QuanlyPhongtapGymFitnessClub.Exceptions;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// Endpoint dùng để kiểm tra Exception Middleware (chỉ hoạt động ngoài môi trường Production).
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class ErrorsController : ControllerBase
    {
        private readonly IHostEnvironment _env;

        public ErrorsController(IHostEnvironment env)
        {
            _env = env;
        }

        [HttpGet("bad-request")]
        public IActionResult BadRequestError()
        {
            if (_env.IsProduction()) return NotFound();
            throw new BadRequestException("Đây là lỗi 400 từ Exception Middleware.");
        }

        [HttpGet("not-found")]
        public IActionResult NotFoundError()
        {
            if (_env.IsProduction()) return NotFound();
            throw new NotFoundException("Đây là lỗi 404 từ Exception Middleware.");
        }

        [HttpGet("unauthorized")]
        public IActionResult UnauthorizedError()
        {
            if (_env.IsProduction()) return NotFound();
            throw new UnauthorizedException("Đây là lỗi 401 từ Exception Middleware.");
        }

        [HttpGet("server")]
        public IActionResult ServerError()
        {
            if (_env.IsProduction()) return NotFound();
            throw new Exception("Đây là lỗi 500 giả lập (unhandled exception).");
        }
    }
}
