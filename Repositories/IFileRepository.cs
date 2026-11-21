using QuanlyPhongtapGymFitnessClub.Models;
using static QuanlyPhongtapGymFitnessClub.DTOs.FileUploadDbDto;

namespace QuanlyPhongtapGymFitnessClub.Repositories
{
    public interface IFileRepository
    {
        Task<List<FileResponseDto>> GetAllMetadataAsync();
        Task<StoredFile> AddAsync(StoredFile file);
        Task<StoredFile?> GetByIdAsync(int id);
        Task<bool> DeleteAsync(int id);
    }
}
