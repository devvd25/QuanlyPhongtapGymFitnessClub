using QuanlyPhongtapGymFitnessClub.DTOs.Common;
using QuanlyPhongtapGymFitnessClub.Models;

namespace QuanlyPhongtapGymFitnessClub.Repositories
{
    /// <summary>
    /// Interface Repository dành cho User (Hội viên)
    /// Định nghĩa các thao tác trực tiếp với Database
    /// </summary>
    public interface IUserRepository
    {
        Task<PagedResult<User>> GetAllAsync(UserQueryParameters queryParams);
        Task<User?> GetByIdAsync(int id);
        Task<User?> GetByUsernameOrEmailAsync(string username, string email);
        Task<MembershipPackage?> GetPackageByCodeAsync(string code);
        Task AddAsync(User user);
        void Update(User user);
        void Delete(User user);
        Task<bool> SaveChangesAsync();
    }
}
