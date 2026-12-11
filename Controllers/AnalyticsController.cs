using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Data;

namespace QuanlyPhongtapGymFitnessClub.Controllers
{
    /// <summary>
    /// API Phân tích Kinh doanh (BI Analytics) cho Startup Dashboard: MRR, Doanh thu theo ngày, Live Occupancy, Hội viên sắp hết hạn
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class AnalyticsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public AnalyticsController(AppDbContext db)
        {
            _db = db;
        }

        [AllowAnonymous]
        [HttpGet("public-pulse")]
        public async Task<IActionResult> GetPublicPulse()
        {
            var membersCount = await _db.Users.CountAsync(u => !u.IsDeleted);
            var trainersCount = await _db.Trainers.CountAsync(t => t.IsActive);
            var productsCount = await _db.Products.CountAsync(p => p.IsActive && p.StockQuantity > 0);
            var invoicesCount = await _db.Invoices.CountAsync();

            return Ok(new
            {
                membersCount,
                trainersCount,
                productsCount,
                invoicesCount
            });
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpGet("overview")]
        public async Task<IActionResult> GetOverview()
        {
            var now = DateTime.UtcNow;
            var todayStart = now.Date;
            var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
            var sevenDaysAhead = now.AddDays(7);
            var last14Days = todayStart.AddDays(-13);

            var paidInvoices = await _db.Invoices
                .AsNoTracking()
                .Where(i => i.Status == "Paid")
                .ToListAsync();

            decimal totalRevenue = paidInvoices.Sum(i => i.TotalAmount);
            decimal monthlyRevenue = paidInvoices.Where(i => i.CreatedAt >= monthStart).Sum(i => i.TotalAmount);
            decimal membershipRevenue = paidInvoices.Where(i => i.InvoiceType == "Membership" || i.InvoiceType == "Renewal").Sum(i => i.TotalAmount);
            decimal retailRevenue = paidInvoices.Where(i => i.InvoiceType == "ProductSale").Sum(i => i.TotalAmount);

            var revenueTrend = Enumerable.Range(0, 14)
                .Select(offset => last14Days.AddDays(offset))
                .Select(day =>
                {
                    var dayEnd = day.AddDays(1);
                    var dayInvs = paidInvoices.Where(i => i.CreatedAt >= day && i.CreatedAt < dayEnd).ToList();
                    return new
                    {
                        date = day.ToString("dd/MM"),
                        membership = dayInvs.Where(i => i.InvoiceType != "ProductSale").Sum(i => i.TotalAmount),
                        retail = dayInvs.Where(i => i.InvoiceType == "ProductSale").Sum(i => i.TotalAmount),
                        total = dayInvs.Sum(i => i.TotalAmount)
                    };
                })
                .ToList();

            var liveOccupancy = await _db.CheckInLogs.CountAsync(
                c => c.CheckInTime >= todayStart && c.Status == "Granted" && c.CheckOutTime == null);

            var todayCheckIns = await _db.CheckInLogs
                .AsNoTracking()
                .Where(c => c.CheckInTime >= todayStart.AddDays(-6) && c.Status == "Granted")
                .ToListAsync();

            var peakHours = todayCheckIns
                .GroupBy(c => c.CheckInTime.ToLocalTime().Hour)
                .OrderBy(g => g.Key)
                .Select(g => new { hour = $"{g.Key:D2}:00", visits = g.Count() })
                .ToList();

            var expiringMembers = await _db.Users
                .AsNoTracking()
                .Where(u => !u.IsDeleted && u.MembershipStatus == "Active"
                         && u.MembershipEndDate != null
                         && u.MembershipEndDate >= now
                         && u.MembershipEndDate <= sevenDaysAhead)
                .OrderBy(u => u.MembershipEndDate)
                .Take(10)
                .Select(u => new
                {
                    id = u.Id,
                    fullName = u.FullName,
                    username = u.Username,
                    phone = u.Phone,
                    membershipPackage = u.MembershipPackage,
                    membershipEndDate = u.MembershipEndDate
                })
                .ToListAsync();

            var packageDistribution = await _db.Users
                .AsNoTracking()
                .Where(u => !u.IsDeleted)
                .GroupBy(u => u.MembershipPackage)
                .Select(g => new { package = g.Key, count = g.Count() })
                .ToListAsync();

            int activeClassesCount = await _db.GymClasses.CountAsync(c => c.Status == "Scheduled" && c.EndTime >= now);
            int equipmentIssuesCount = await _db.Equipments.CountAsync(e => e.Status != "Operational");
            int activePromosCount = await _db.PromoCodes.CountAsync(p => p.IsActive && p.ValidTo >= now && p.UsedCount < p.MaxUsage);

            return Ok(new
            {
                totalRevenue,
                monthlyRevenue,
                membershipRevenue,
                retailRevenue,
                liveOccupancy,
                todayCheckInsCount = todayCheckIns.Count(c => c.CheckInTime >= todayStart),
                expiringSoonCount = expiringMembers.Count,
                activeClassesCount,
                equipmentIssuesCount,
                activePromosCount,
                revenueTrend,
                peakHours,
                packageDistribution,
                expiringMembers
            });
        }
    }
}
