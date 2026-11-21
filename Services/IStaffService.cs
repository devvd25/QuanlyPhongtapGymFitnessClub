using QuanlyPhongtapGymFitnessClub.DTOs;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    /// <summary>
    /// Interface quản lý nghiệp vụ cho Nhân viên lễ tân phòng Gym (Buổi 2: Dependency Injection)
    /// </summary>
    public interface IStaffService
    {
        List<StaffResponseDto> GetAll(string? search, string? workShift, bool? isOnDuty);
        StaffResponseDto? GetById(int id);
        (bool IsSuccess, string Message, StaffResponseDto? Data) Create(StaffCreateDto dto);
        (bool IsSuccess, int StatusCode, string Message, StaffResponseDto? Data) Update(int id, StaffUpdateDto dto);
        (bool IsSuccess, int StatusCode, string Message) Delete(int id);
        (bool IsSuccess, string Message, bool IsOnDuty) ToggleDutyStatus(int id);
    }
}
