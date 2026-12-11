using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanlyPhongtapGymFitnessClub.Services;
using static QuanlyPhongtapGymFitnessClub.DTOs.FileUploadDbDto;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Quản lý File (Upload, Download và Xóa trực tiếp từ Database SQL Server)
    /// Sử dụng mô hình 3 lớp: Controller -> Service -> Repository
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin,Staff")]
    public class FilesController : ControllerBase
    {
        private readonly IFileService _fileService;

        public FilesController(IFileService fileService)
        {
            _fileService = fileService;
        }

        // GET api/files
        [HttpGet]
        public async Task<ActionResult<List<FileResponseDto>>> GetAll()
        {
            var files = await _fileService.GetAllFilesAsync();
            return Ok(files);
        }

        // POST api/files/upload
        [HttpPost("upload")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(10 * 1024 * 1024)]
        public async Task<ActionResult<FileResponseDto>> Upload([FromForm] UploadFileDto dto)
        {
            var result = await _fileService.UploadFileAsync(dto.File);
            return Ok(result);
        }

        // GET api/files/download/{id}
        [HttpGet("download/{id:int}")]
        public async Task<IActionResult> Download(int id)
        {
            var fileDto = await _fileService.GetFileForDownloadAsync(id);
            if (fileDto == null)
            {
                return NotFound(new { message = $"Không tìm thấy file có Id = {id}" });
            }

            return File(fileDto.Content, fileDto.ContentType, fileDto.FileName);
        }

        // DELETE api/files/{id} (Yêu cầu quyền Admin)
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _fileService.DeleteFileAsync(id);
            if (!deleted)
            {
                return NotFound(new { message = $"Không tìm thấy file có Id = {id}" });
            }

            return Ok(new { message = $"Đã xóa file Id = {id} khỏi hệ thống." });
        }
    }
}
