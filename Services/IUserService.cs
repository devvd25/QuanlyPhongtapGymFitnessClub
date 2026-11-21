using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.DTOs.Common;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    /// <summary>
    /// Interface Service quản lý nghiệp vụ cho Hội viên (Users)
    /// </summary>
    public interface IUserService
    {
        Task<PagedResult<UserResponseDto>> GetAllAsync(UserQueryParameters queryParams);
        Task<UserResponseDto?> GetByIdAsync(int id);
        Task<(bool IsSuccess, string Message, UserResponseDto? Data)> RegisterAsync(UserRegisterDto request);
        Task<(bool IsSuccess, string Message)> UpdateAsync(int id, UserUpdateDto request);
        Task<(bool IsSuccess, string Message)> DeleteAsync(int id);
        Task<(bool IsSuccess, string Message, UserResponseDto? Data)> RenewMembershipAsync(int id, RenewMembershipDto request);
        Task<(bool IsSuccess, string Message, UserResponseDto? Data)> UsePtSessionAsync(int id);
    }
}
