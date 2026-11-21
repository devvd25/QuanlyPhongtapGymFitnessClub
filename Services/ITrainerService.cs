using QuanlyPhongtapGymFitnessClub.DTOs;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    /// <summary>
    /// Interface quản lý nghiệp vụ cho Huấn luyện viên cá nhân (Buổi 2: Dependency Injection)
    /// </summary>
    public interface ITrainerService
    {
        List<TrainerResponseDto> GetAll(string? search, string? specialty);
        TrainerResponseDto? GetById(int id);
        (bool IsSuccess, string Message, TrainerResponseDto? Data) Create(TrainerCreateDto dto);
        (bool IsSuccess, string Message, TrainerResponseDto? Data) Update(int id, TrainerUpdateDto dto);
        bool Delete(int id);
        List<UserResponseDto>? GetAssignedMembers(int trainerId);
        (bool IsSuccess, int StatusCode, string Message) AssignMember(int trainerId, int memberId);
        (bool IsSuccess, int StatusCode, string Message) UnassignMember(int trainerId, int memberId);
    }
}
