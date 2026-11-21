using Microsoft.AspNetCore.Http;
using QuanlyPhongtapGymFitnessClub.Models;
using QuanlyPhongtapGymFitnessClub.Repositories;
using static QuanlyPhongtapGymFitnessClub.DTOs.FileUploadDbDto;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    public class FileService : IFileService
    {
        private readonly IFileRepository _fileRepository;

        // Giới hạn dung lượng tối đa 10 MB (10 * 1024 * 1024 bytes)
        private const long MaxFileSizeBytes = 10 * 1024 * 1024;

        // Danh sách đuôi file hợp lệ: ảnh (.jpg, .jpeg, .png, .gif, .webp), tài liệu .pdf và .docx
        private static readonly string[] _allowedExtensions =
        {
            ".jpg", ".jpeg", ".png", ".gif", ".webp",
            ".pdf",
            ".docx"
        };

        public FileService(IFileRepository fileRepository)
        {
            _fileRepository = fileRepository;
        }

        public async Task<List<FileResponseDto>> GetAllFilesAsync()
        {
            return await _fileRepository.GetAllMetadataAsync();
        }

        public async Task<FileResponseDto> UploadFileAsync(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                throw new ArgumentException("File tải lên không hợp lệ hoặc không có dữ liệu.");
            }

            if (file.Length > MaxFileSizeBytes)
            {
                var fileSizeMb = Math.Round((double)file.Length / (1024 * 1024), 2);
                throw new ArgumentException($"Dung lượng file ({fileSizeMb}MB) vượt quá giới hạn cho phép (tối đa 10MB).");
            }

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (string.IsNullOrEmpty(extension) || !_allowedExtensions.Contains(extension))
            {
                throw new ArgumentException("Định dạng file không được hỗ trợ. Hệ thống chỉ cho phép tải lên file ảnh (.jpg, .jpeg, .png, .gif, .webp), tài liệu .pdf và .docx.");
            }

            using var memoryStream = new MemoryStream();
            await file.CopyToAsync(memoryStream);

            var storedFile = new StoredFile
            {
                FileName = Path.GetFileName(file.FileName),
                ContentType = string.IsNullOrWhiteSpace(file.ContentType) ? "application/octet-stream" : file.ContentType,
                Content = memoryStream.ToArray(),
                Length = file.Length
            };

            var createdFile = await _fileRepository.AddAsync(storedFile);

            return new FileResponseDto
            {
                Id = createdFile.Id,
                FileName = createdFile.FileName,
                ContentType = createdFile.ContentType,
                Size = createdFile.Length,
                UploadedAt = createdFile.UploadedAt
            };
        }

        public async Task<FileDownloadDto?> GetFileForDownloadAsync(int id)
        {
            var file = await _fileRepository.GetByIdAsync(id);
            if (file == null) return null;

            return new FileDownloadDto
            {
                Content = file.Content,
                ContentType = file.ContentType,
                FileName = file.FileName
            };
        }

        public async Task<bool> DeleteFileAsync(int id)
        {
            return await _fileRepository.DeleteAsync(id);
        }
    }
}
