using Microsoft.Extensions.Diagnostics.HealthChecks;
using QuanlyPhongtapGymFitnessClub.Data;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    public class DatabaseHealthCheck : IHealthCheck
    {
        private readonly AppDbContext _db;

        public DatabaseHealthCheck(AppDbContext db)
        {
            _db = db;
        }

        public async Task<HealthCheckResult> CheckHealthAsync(
            HealthCheckContext context,
            CancellationToken cancellationToken = default)
        {
            try
            {
                bool canConnect = await _db.Database.CanConnectAsync(cancellationToken);
                return canConnect
                    ? HealthCheckResult.Healthy("SQL Server database is reachable.")
                    : HealthCheckResult.Unhealthy("Cannot connect to SQL Server database.");
            }
            catch (Exception ex)
            {
                return HealthCheckResult.Unhealthy("Database health check failed.", ex);
            }
        }
    }
}
