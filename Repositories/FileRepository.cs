using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.Models;
using static QuanlyPhongtapGymFitnessClub.DTOs.FileUploadDbDto;

namespace QuanlyPhongtapGymFitnessClub.Repositories
{
    public class FileRepository : IFileRepository
    {
        private readonly AppDbContext _context;

        public FileRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<FileResponseDto>> GetAllMetadataAsync()
        {
            // Chỉ SELECT metadata, tuyệt đối không tải cột byte[] Content vào RAM
            return await _context.StoredFiles
                .AsNoTracking()
                .OrderByDescending(f => f.UploadedAt)
                .Select(f => new FileResponseDto
                {
                    Id = f.Id,
                    FileName = f.FileName,
                    ContentType = f.ContentType,
                    Size = f.Length,
                    UploadedAt = f.UploadedAt
                })
                .ToListAsync();
        }

        public async Task<StoredFile> AddAsync(StoredFile file)
        {
            await _context.StoredFiles.AddAsync(file);
            await _context.SaveChangesAsync();
            return file;
        }

        public async Task<StoredFile?> GetByIdAsync(int id)
        {
            return await _context.StoredFiles.FindAsync(id);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var file = await _context.StoredFiles.FindAsync(id);
            if (file == null) return false;

            _context.StoredFiles.Remove(file);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
