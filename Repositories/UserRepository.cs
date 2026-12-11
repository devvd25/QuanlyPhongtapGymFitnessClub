using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs.Common;
using QuanlyPhongtapGymFitnessClub.Models;

namespace QuanlyPhongtapGymFitnessClub.Repositories
{
    /// <summary>
    /// Lớp Repository độc quyền thực thi các truy vấn Database cho bảng Users
    /// </summary>
    public class UserRepository : IUserRepository
    {
        private readonly AppDbContext _db;

        public UserRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<PagedResult<User>> GetAllAsync(UserQueryParameters queryParams)
        {
            var query = _db.Users
                .Include(u => u.AssignedTrainer)
                .Where(u => !u.IsDeleted)
                .AsNoTracking()
                .AsQueryable();

            // 1. SEARCH (Tìm kiếm tương đối)
            if (!string.IsNullOrWhiteSpace(queryParams.SearchTerm))
            {
                var term = queryParams.SearchTerm.Trim().ToLower();
                query = query.Where(u => u.Username.ToLower().Contains(term)
                                      || u.Email.ToLower().Contains(term)
                                      || u.FullName.ToLower().Contains(term));
            }

            // 2. FILTER (Lọc chính xác)
            if (!string.IsNullOrWhiteSpace(queryParams.Role))
            {
                if (!queryParams.Role.Equals("Member", StringComparison.OrdinalIgnoreCase))
                {
                    query = query.Where(u => false);
                }
            }

            // 3. SORTING
            query = queryParams.SortBy?.ToLower() switch
            {
                "email" => queryParams.IsDescending
                    ? query.OrderByDescending(u => u.Email)
                    : query.OrderBy(u => u.Email),

                "createdat" => queryParams.IsDescending
                    ? query.OrderByDescending(u => u.CreatedAt)
                    : query.OrderBy(u => u.CreatedAt),

                _ => queryParams.IsDescending
                    ? query.OrderByDescending(u => u.Username)
                    : query.OrderBy(u => u.Username)
            };

            // 4. COUNT
            var totalCount = await query.CountAsync();

            // 5. PAGINATION
            var items = await query
                .Skip((queryParams.PageNumber - 1) * queryParams.PageSize)
                .Take(queryParams.PageSize)
                .ToListAsync();

            return new PagedResult<User>(items, totalCount, queryParams.PageNumber, queryParams.PageSize);
        }

        public async Task<User?> GetByIdAsync(int id)
        {
            return await _db.Users
                .Include(u => u.AssignedTrainer)
                .FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted);
        }

        public async Task<User?> GetByUsernameOrEmailAsync(string username, string email)
        {
            var uNorm = username?.Trim().ToLower() ?? string.Empty;
            var eNorm = email?.Trim().ToLower() ?? string.Empty;

            return await _db.Users
                .FirstOrDefaultAsync(u =>
                    (!string.IsNullOrEmpty(uNorm) && u.Username.ToLower() == uNorm) ||
                    (!string.IsNullOrEmpty(eNorm) && u.Email.ToLower() == eNorm));
        }

        public async Task<MembershipPackage?> GetPackageByCodeAsync(string code)
        {
            if (string.IsNullOrWhiteSpace(code)) return null;
            var normalized = code.Trim().ToLower();
            return await _db.MembershipPackages
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.Code.ToLower() == normalized && p.IsActive);
        }

        public async Task AddAsync(User user)
        {
            await _db.Users.AddAsync(user);
        }

        public void Update(User user)
        {
            _db.Users.Update(user);
        }

        public void Delete(User user)
        {
            _db.Users.Remove(user);
        }

        public async Task<bool> SaveChangesAsync()
        {
            return await _db.SaveChangesAsync() > 0;
        }
    }
}
