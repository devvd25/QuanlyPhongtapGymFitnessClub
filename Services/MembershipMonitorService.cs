using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.Models;

namespace QuanlyPhongtapGymFitnessClub.Services
{
    /// <summary>
    /// Background Service tự động giám sát hệ thống phòng tập:
    /// 1. Tự động chuyển thẻ quá hạn sang Expired
    /// 2. Tạo thông báo nhắc gia hạn cho hội viên còn tối đa 7 ngày
    /// 3. Cảnh báo Admin khi sản phẩm sắp hết kho hoặc thiết bị đến hạn bảo trì
    /// </summary>
    public class MembershipMonitorService : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<MembershipMonitorService> _logger;

        public MembershipMonitorService(
            IServiceScopeFactory scopeFactory,
            ILogger<MembershipMonitorService> logger)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            // Chờ 5 giây sau khi app khởi động để tránh ảnh hưởng startup
            try
            {
                await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
            }
            catch (TaskCanceledException)
            {
                return;
            }

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await RunMonitorCycleAsync(stoppingToken);
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    _logger.LogWarning(ex, "MembershipMonitorService gặp lỗi khi quét định kỳ.");
                }

                try
                {
                    await Task.Delay(TimeSpan.FromHours(6), stoppingToken);
                }
                catch (TaskCanceledException)
                {
                    break;
                }
            }
        }

        public async Task RunMonitorCycleAsync(CancellationToken ct = default)
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            if (!await db.Database.CanConnectAsync(ct)) return;

            var now = DateTime.UtcNow;
            var soonThreshold = now.AddDays(7);
            var sinceYesterday = now.AddHours(-24);

            // 1. Tự động chuyển thẻ quá hạn sang Expired
            var expiredMembers = await db.Users
                .Where(u => !u.IsDeleted && u.MembershipStatus == "Active" && u.MembershipEndDate < now)
                .ToListAsync(ct);

            foreach (var member in expiredMembers)
            {
                member.MembershipStatus = "Expired";
                member.UpdatedAt = now;
            }

            // 2. Tạo thông báo nhắc gia hạn cho hội viên còn <= 7 ngày
            var expiringMembers = await db.Users
                .Where(u => !u.IsDeleted && u.MembershipStatus == "Active"
                         && u.MembershipEndDate >= now && u.MembershipEndDate <= soonThreshold)
                .ToListAsync(ct);

            foreach (var member in expiringMembers)
            {
                bool alreadyNotified = await db.Notifications.AnyAsync(
                    n => n.TargetUsername == member.Username
                      && n.Title.Contains("sắp hết hạn")
                      && n.CreatedAt >= sinceYesterday, ct);

                if (!alreadyNotified)
                {
                    int daysLeft = Math.Max(1, (int)Math.Ceiling((member.MembershipEndDate!.Value - now).TotalDays));
                    db.Notifications.Add(new Notification
                    {
                        TargetUsername = member.Username,
                        TargetRole     = "Member",
                        Title          = "Thẻ hội viên sắp hết hạn",
                        Message        = $"Gói tập {member.MembershipPackage} của bạn sẽ hết hạn sau {daysLeft} ngày. Hãy gia hạn ngay để không gián đoạn tập luyện!",
                        Type           = "Warning",
                        CreatedAt      = now
                    });
                }
            }

            // 3. Cảnh báo Admin sản phẩm sắp hết hàng (< 10)
            int lowStockCount = await db.Products.CountAsync(p => p.IsActive && p.StockQuantity < 10, ct);
            if (lowStockCount > 0)
            {
                bool hasLowStockNotif = await db.Notifications.AnyAsync(
                    n => n.TargetRole == "Admin" && n.Title.Contains("tồn kho thấp") && n.CreatedAt >= sinceYesterday, ct);

                if (!hasLowStockNotif)
                {
                    db.Notifications.Add(new Notification
                    {
                        TargetRole = "Admin",
                        Title      = "Cảnh báo tồn kho thấp",
                        Message    = $"Hiện có {lowStockCount} sản phẩm có số lượng tồn kho dưới 10. Vui lòng nhập thêm hàng.",
                        Type       = "Warning",
                        CreatedAt  = now
                    });
                }
            }

            // 4. Cảnh báo Admin thiết bị cần bảo trì / đang hỏng
            int issueEquipmentCount = await db.Equipments.CountAsync(
                e => e.Status != "Operational" || (e.NextMaintenanceDate != null && e.NextMaintenanceDate <= soonThreshold), ct);

            if (issueEquipmentCount > 0)
            {
                bool hasEquipNotif = await db.Notifications.AnyAsync(
                    n => n.TargetRole == "Admin" && n.Title.Contains("bảo trì thiết bị") && n.CreatedAt >= sinceYesterday, ct);

                if (!hasEquipNotif)
                {
                    db.Notifications.Add(new Notification
                    {
                        TargetRole = "Admin",
                        Title      = "Lịch bảo trì thiết bị phòng tập",
                        Message    = $"Có {issueEquipmentCount} thiết bị đang hỏng hoặc sắp đến kỳ bảo trì trong 7 ngày tới.",
                        Type       = "Alert",
                        CreatedAt  = now
                    });
                }
            }

            await db.SaveChangesAsync(ct);
        }
    }
}
