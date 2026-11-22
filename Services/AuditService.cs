using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.Models;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    public interface IAuditService
    {
        Task LogAsync(string actorUsername, string actorRole, string action, string entityName, string? entityId, string? details, string? ipAddress = null);
    }

    public class AuditService : IAuditService
    {
        private readonly AppDbContext _db;

        public AuditService(AppDbContext db)
        {
            _db = db;
        }

        public async Task LogAsync(
            string actorUsername,
            string actorRole,
            string action,
            string entityName,
            string? entityId,
            string? details,
            string? ipAddress = null)
        {
            try
            {
                var log = new AuditLog
                {
                    ActorUsername = string.IsNullOrWhiteSpace(actorUsername) ? "anonymous" : actorUsername,
                    ActorRole     = string.IsNullOrWhiteSpace(actorRole) ? "Guest" : actorRole,
                    Action        = action,
                    EntityName    = entityName,
                    EntityId      = entityId,
                    Details       = details,
                    IpAddress     = ipAddress,
                    CreatedAt     = DateTime.UtcNow
                };

                _db.AuditLogs.Add(log);
                await _db.SaveChangesAsync();
            }
            catch
            {
                // Audit logging never crashes business transactions
            }
        }
    }
}
