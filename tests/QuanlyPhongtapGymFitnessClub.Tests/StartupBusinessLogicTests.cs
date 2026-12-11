using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using QuanlyPhongtapGymFitnessClub.Controllers;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.DTOs;
using QuanlyPhongtapGymFitnessClub.Models;
using QuanlyPhongtapGymFitnessClub.Repositories;
using QuanlyPhongtapGymFitnessClub.Services;
using System.Reflection;
using System.Security.Claims;
using Xunit;

namespace QuanlyPhongtapGymFitnessClub.Tests;

public class StartupBusinessLogicTests
{
    private static AppDbContext CreateInMemoryDb(string dbName)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: dbName)
            .Options;
        return new AppDbContext(options);
    }

    private static IConfiguration CreateTestConfig() =>
        new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["VietQR:BankId"] = "MB",
                ["VietQR:AccountNo"] = "090123456789",
                ["VietQR:AccountName"] = "PULSEFIT CLUB",
                ["VietQR:Template"] = "compact2"
            })
            .Build();

    [Fact]
    public void VietQrService_GeneratesValidUrlWithRoundedAmount()
    {
        var service = new VietQrService(CreateTestConfig());
        var qr = service.GenerateQr(800000m, "PULSEFIT INV-001");

        Assert.Equal("MB", qr.BankId);
        Assert.Equal(800000m, qr.Amount);
        Assert.Contains("https://img.vietqr.io/image/MB-090123456789-compact2.png", qr.QrImageUrl);
        Assert.Contains("amount=800000", qr.QrImageUrl);
    }

    [Fact]
    public async Task PromoCodes_Validate_ComputesPercentDiscountAndRejectsBelowMinOrder()
    {
        await using var db = CreateInMemoryDb(nameof(PromoCodes_Validate_ComputesPercentDiscountAndRejectsBelowMinOrder));
        db.PromoCodes.Add(new PromoCode
        {
            Code = "WELCOME10",
            DiscountType = "Percent",
            DiscountValue = 10,
            MinOrderAmount = 200000,
            MaxUsage = 10,
            UsedCount = 0,
            ValidFrom = DateTime.UtcNow.AddDays(-1),
            ValidTo = DateTime.UtcNow.AddDays(30),
            IsActive = true
        });
        await db.SaveChangesAsync();

        var controller = new PromoCodesController(db);

        var okResult = await controller.Validate(new PromoValidateRequestDto { Code = "welcome10", OrderAmount = 500000 });
        Assert.IsType<OkObjectResult>(okResult);

        var badResult = await controller.Validate(new PromoValidateRequestDto { Code = "WELCOME10", OrderAmount = 50000 });
        Assert.IsType<BadRequestObjectResult>(badResult);
    }

    [Fact]
    public async Task CheckIn_GrantsActiveMemberAndDeniesExpiredMember()
    {
        await using var db = CreateInMemoryDb(nameof(CheckIn_GrantsActiveMemberAndDeniesExpiredMember));
        db.Users.AddRange(
            new User
            {
                Username = "active_user",
                Email = "active@gym.com",
                FullName = "Active Member",
                Phone = "0901111111",
                MemberCardCode = "GYM-00001",
                MembershipStatus = "Active",
                MembershipEndDate = DateTime.UtcNow.AddDays(20),
                IsActive = true
            },
            new User
            {
                Username = "expired_user",
                Email = "expired@gym.com",
                FullName = "Expired Member",
                Phone = "0902222222",
                MemberCardCode = "GYM-00002",
                MembershipStatus = "Active",
                MembershipEndDate = DateTime.UtcNow.AddDays(-2),
                IsActive = true
            }
        );
        await db.SaveChangesAsync();

        var controller = new CheckInsController(db, new AuditService(db))
        {
            ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext() }
        };

        var activeRes = await controller.Scan(new CheckInScanDto { Identifier = "GYM-00001" }) as OkObjectResult;
        Assert.NotNull(activeRes);
        Assert.Contains("Granted", activeRes!.Value!.ToString());

        var expiredRes = await controller.Scan(new CheckInScanDto { Identifier = "GYM-00002" }) as OkObjectResult;
        Assert.NotNull(expiredRes);
        Assert.Contains("Denied", expiredRes!.Value!.ToString());
    }

    [Fact]
    public async Task GymClasses_Book_PreventsOverbookingBeyondMaxCapacity()
    {
        await using var db = CreateInMemoryDb(nameof(GymClasses_Book_PreventsOverbookingBeyondMaxCapacity));
        var u1 = new User { Username = "u1", Email = "u1@gym.com", FullName = "U1", Phone = "0901" };
        var u2 = new User { Username = "u2", Email = "u2@gym.com", FullName = "U2", Phone = "0902" };
        db.Users.AddRange(u1, u2);
        var cls = new GymClass
        {
            Title = "VIP Boxing",
            Category = "Boxing",
            RoomName = "Ring 1",
            StartTime = DateTime.UtcNow.AddHours(2),
            EndTime = DateTime.UtcNow.AddHours(3),
            MaxCapacity = 1,
            Status = "Scheduled"
        };
        db.GymClasses.Add(cls);
        await db.SaveChangesAsync();

        var controller = new ClassesController(db)
        {
            ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext() }
        };

        var firstBook = await controller.Book(cls.Id, new ClassBookRequestDto { UserId = u1.Id });
        Assert.IsType<OkObjectResult>(firstBook);

        var secondBook = await controller.Book(cls.Id, new ClassBookRequestDto { UserId = u2.Id });
        Assert.IsType<BadRequestObjectResult>(secondBook);
    }

    [Fact]
    public async Task Invoices_CreateDeductsStock_AndCancelRestoresStock()
    {
        await using var db = CreateInMemoryDb(nameof(Invoices_CreateDeductsStock_AndCancelRestoresStock));
        var product = new Product { Name = "Whey Gold", Price = 1200000, StockQuantity = 10, Category = "Supplement" };
        db.Products.Add(product);
        await db.SaveChangesAsync();

        var controller = new InvoicesController(db, new AuditService(db))
        {
            ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext() }
        };

        var created = await controller.Create(new InvoiceCreateDto
        {
            PaymentMethod = "Cash",
            Items = new List<InvoiceItemCreateDto> { new() { ProductId = product.Id, Quantity = 3 } }
        });

        var createdResult = Assert.IsType<CreatedAtActionResult>(created.Result);
        var invoiceDto = Assert.IsType<InvoiceResponseDto>(createdResult.Value);
        Assert.Equal(7, db.Products.First(p => p.Id == product.Id).StockQuantity);

        var cancelRes = await controller.Update(invoiceDto.Id, new InvoiceUpdateDto { Status = "Cancelled" });
        Assert.IsType<OkObjectResult>(cancelRes);
        Assert.Equal(10, db.Products.First(p => p.Id == product.Id).StockQuantity);
    }

    [Fact]
    public async Task UserService_RenewMembership_AddsMonthsPtSessionsAndCreatesInvoice()
    {
        await using var db = CreateInMemoryDb(nameof(UserService_RenewMembership_AddsMonthsPtSessionsAndCreatesInvoice));
        db.MembershipPackages.Add(new MembershipPackage
        {
            Code = "VIP",
            Name = "Gói VIP",
            Price = 800000,
            DurationMonths = 3,
            IncludedPtSessions = 6,
            IsActive = true
        });
        var user = new User
        {
            Username = "member1",
            Email = "m1@gym.com",
            FullName = "Member One",
            Phone = "0909",
            MembershipPackage = "Basic",
            MembershipStatus = "Active",
            MembershipEndDate = DateTime.UtcNow.AddDays(5),
            RemainingPtSessions = 2
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        var service = new UserService(new UserRepository(db), db);
        var renew = await service.RenewMembershipAsync(user.Id, new RenewMembershipDto
        {
            PackageCode = "VIP",
            CreateInvoice = true,
            PaymentMethod = "Transfer"
        });

        Assert.True(renew.IsSuccess);
        Assert.Equal(8, renew.Data!.RemainingPtSessions);
        Assert.Equal(1, await db.Invoices.CountAsync());

        var ptRes = await service.UsePtSessionAsync(user.Id);
        Assert.True(ptRes.IsSuccess);
        Assert.Equal(7, ptRes.Data!.RemainingPtSessions);
    }

    [Fact]
    public async Task CheckIn_PreventsDuplicateActiveCheckIn_ForSameMemberToday()
    {
        await using var db = CreateInMemoryDb(nameof(CheckIn_PreventsDuplicateActiveCheckIn_ForSameMemberToday));
        db.Users.Add(new User
        {
            Username = "dup_checkin_user",
            Email = "dup@gym.com",
            FullName = "Dup Member",
            Phone = "0903333333",
            MemberCardCode = "GYM-00010",
            MembershipStatus = "Active",
            MembershipEndDate = DateTime.UtcNow.AddDays(30),
            IsActive = true
        });
        await db.SaveChangesAsync();

        var controller = new CheckInsController(db, new AuditService(db))
        {
            ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext() }
        };

        var first = await controller.Scan(new CheckInScanDto { Identifier = "GYM-00010" }) as OkObjectResult;
        Assert.NotNull(first);

        var second = await controller.Scan(new CheckInScanDto { Identifier = "GYM-00010" }) as OkObjectResult;
        Assert.NotNull(second);
        Assert.Contains("alreadyCheckedIn = True", second!.Value!.ToString());
        Assert.Equal(1, await db.CheckInLogs.CountAsync(c => c.Status == "Granted" && c.CheckOutTime == null));
    }

    [Fact]
    public async Task Invoices_CancelRestoresPromoCodeUsedCount()
    {
        await using var db = CreateInMemoryDb(nameof(Invoices_CancelRestoresPromoCodeUsedCount));
        var product = new Product { Name = "BCAA", Price = 500000, StockQuantity = 10, Category = "Supplement" };
        var promo = new PromoCode
        {
            Code = "TEST10",
            DiscountType = "Percent",
            DiscountValue = 10,
            MinOrderAmount = 100000,
            MaxUsage = 5,
            UsedCount = 0,
            ValidFrom = DateTime.UtcNow.AddDays(-1),
            ValidTo = DateTime.UtcNow.AddDays(10),
            IsActive = true
        };
        db.Products.Add(product);
        db.PromoCodes.Add(promo);
        await db.SaveChangesAsync();

        var controller = new InvoicesController(db, new AuditService(db))
        {
            ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext() }
        };

        var created = await controller.Create(new InvoiceCreateDto
        {
            PaymentMethod = "Cash",
            PromoCode = "TEST10",
            Items = new List<InvoiceItemCreateDto> { new() { ProductId = product.Id, Quantity = 1 } }
        });
        var dto = Assert.IsType<InvoiceResponseDto>(Assert.IsType<CreatedAtActionResult>(created.Result).Value);
        Assert.Equal(1, db.PromoCodes.First(p => p.Id == promo.Id).UsedCount);

        await controller.Update(dto.Id, new InvoiceUpdateDto { Status = "Cancelled" });
        Assert.Equal(0, db.PromoCodes.First(p => p.Id == promo.Id).UsedCount);
    }

    [Fact]
    public async Task PtBookings_RejectsOverlappingBookingForSameMember()
    {
        await using var db = CreateInMemoryDb(nameof(PtBookings_RejectsOverlappingBookingForSameMember));
        var t1 = new Trainer { Username = "pt1", FullName = "PT One", Email = "pt1@gym.com", Phone = "0901", Specialty = "Gym", IsActive = true };
        var t2 = new Trainer { Username = "pt2", FullName = "PT Two", Email = "pt2@gym.com", Phone = "0902", Specialty = "Boxing", IsActive = true };
        var u = new User { Username = "m_pt", FullName = "Member PT", Email = "mpt@gym.com", Phone = "0903", RemainingPtSessions = 5, IsActive = true };
        db.Trainers.AddRange(t1, t2);
        db.Users.Add(u);
        await db.SaveChangesAsync();

        var controller = new PtBookingsController(db);
        var start = DateTime.UtcNow.AddHours(5);
        var end = start.AddHours(1);

        var ok = await controller.Create(new PtBookingCreateDto { TrainerId = t1.Id, UserId = u.Id, StartTime = start, EndTime = end });
        Assert.IsType<OkObjectResult>(ok);

        var overlap = await controller.Create(new PtBookingCreateDto { TrainerId = t2.Id, UserId = u.Id, StartTime = start.AddMinutes(30), EndTime = end.AddMinutes(30) });
        Assert.IsType<BadRequestObjectResult>(overlap);
    }

    [Fact]
    public async Task UserService_RenewMembership_RejectsUnknownPackageAndInvalidPromo()
    {
        await using var db = CreateInMemoryDb(nameof(UserService_RenewMembership_RejectsUnknownPackageAndInvalidPromo));
        db.MembershipPackages.Add(new MembershipPackage
        {
            Code = "VIP",
            Name = "Gói VIP",
            Price = 800000,
            DurationMonths = 3,
            IncludedPtSessions = 6,
            IsActive = true
        });
        var user = new User { Username = "renew_u", Email = "r@gym.com", FullName = "Renew U", Phone = "0905", MembershipPackage = "Basic" };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        var service = new UserService(new UserRepository(db), db);

        var unknownPkg = await service.RenewMembershipAsync(user.Id, new RenewMembershipDto { PackageCode = "NON_EXISTENT" });
        Assert.False(unknownPkg.IsSuccess);

        var badPromo = await service.RenewMembershipAsync(user.Id, new RenewMembershipDto { PackageCode = "VIP", PromoCode = "INVALID_CODE", CreateInvoice = true });
        Assert.False(badPromo.IsSuccess);
    }

    private static AuthorizeAttribute? GetEffectiveAuthorize(Type controllerType, string methodName)
    {
        var method = controllerType.GetMethod(methodName);
        Assert.NotNull(method);
        return method!.GetCustomAttribute<AuthorizeAttribute>()
            ?? controllerType.GetCustomAttribute<AuthorizeAttribute>();
    }

    [Fact]
    public void Rbac_AdminAndStaffEndpoints_RequireAuthorizationWithRoles()
    {
        var checks = new (Type Controller, string Method, string ExpectedRole)[]
        {
            (typeof(AnalyticsController), nameof(AnalyticsController.GetOverview), "Admin"),
            (typeof(UsersController), nameof(UsersController.GetAll), "Admin"),
            (typeof(InvoicesController), nameof(InvoicesController.GetAll), "Admin"),
            (typeof(CheckInsController), nameof(CheckInsController.Scan), "Admin"),
            (typeof(StaffsController), nameof(StaffsController.GetAll), "Admin"),
            (typeof(EquipmentsController), nameof(EquipmentsController.Create), "Admin"),
            (typeof(PromoCodesController), nameof(PromoCodesController.Create), "Admin"),
            (typeof(FilesController), nameof(FilesController.GetAll), "Admin"),
        };

        foreach (var (controller, method, expectedRole) in checks)
        {
            var auth = GetEffectiveAuthorize(controller, method);
            Assert.True(auth != null, $"{controller.Name}.{method} must have [Authorize].");
            Assert.True(
                !string.IsNullOrWhiteSpace(auth!.Roles) && auth.Roles.Contains(expectedRole),
                $"{controller.Name}.{method} must restrict Roles containing '{expectedRole}', got '{auth.Roles}'.");
            Assert.False(auth.Roles!.Contains("Member"), $"{controller.Name}.{method} must NOT allow Member role.");
        }
    }

    [Fact]
    public async Task Invoices_MemberCanSelfOrderPendingProductSale_ButCannotOrderForOtherUserOrSelfMarkPaid()
    {
        await using var db = CreateInMemoryDb(nameof(Invoices_MemberCanSelfOrderPendingProductSale_ButCannotOrderForOtherUserOrSelfMarkPaid));
        var product = new Product { Name = "Bình lắc Shaker", Price = 120000, StockQuantity = 50, Category = "Accessory" };
        var pkg = new MembershipPackage { Code = "Basic", Name = "Basic", Price = 350000, DurationMonths = 1, IsActive = true };
        var member = new User { Id = 5, Username = "mem5", FullName = "Mem 5", Email = "m5@gym.com", Phone = "0905" };
        var other = new User { Id = 99, Username = "mem99", FullName = "Mem 99", Email = "m99@gym.com", Phone = "0999" };
        db.Products.Add(product);
        db.MembershipPackages.Add(pkg);
        db.Users.AddRange(member, other);
        await db.SaveChangesAsync();

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, "5"),
            new Claim("sub", "5"),
            new Claim("name", "mem5"),
            new Claim(ClaimTypes.Role, "Member"),
        };
        var httpContext = new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity(claims, "Test")) };
        var controller = new InvoicesController(db, new AuditService(db))
        {
            ControllerContext = new ControllerContext { HttpContext = httpContext }
        };

        // Member ordering for themselves trying to forge Status="Paid" -> allowed, but forced to Pending!
        var selfOrder = await controller.Create(new InvoiceCreateDto
        {
            InvoiceType = "ProductSale",
            UserId = 5,
            PaymentMethod = "Transfer",
            Status = "Paid",
            Items = new List<InvoiceItemCreateDto> { new() { ProductId = product.Id, Quantity = 2 } }
        });
        var created = Assert.IsType<CreatedAtActionResult>(selfOrder.Result);
        var dto = Assert.IsType<InvoiceResponseDto>(created.Value);
        Assert.Equal("Pending", dto.Status);
        Assert.Equal(48, db.Products.First(p => p.Id == product.Id).StockQuantity);

        // Member trying to create an invoice for another user -> Forbidden (IDOR blocked)
        var idorAttempt = await controller.Create(new InvoiceCreateDto
        {
            InvoiceType = "Renewal",
            UserId = 99,
            MembershipPackageId = pkg.Id,
            PaymentMethod = "Transfer",
            Status = "Pending",
            Items = new List<InvoiceItemCreateDto>()
        });
        Assert.IsType<ForbidResult>(idorAttempt.Result);
    }

    [Fact]
    public async Task UserService_Register_RejectsTrimmedDuplicateAndCrossRoleUsernames()
    {
        await using var db = CreateInMemoryDb(nameof(UserService_Register_RejectsTrimmedDuplicateAndCrossRoleUsernames));
        db.Users.Add(new User
        {
            Username = "minhkhoi",
            Email = "minhkhoi@gym.com",
            FullName = "Nguyễn Minh Khôi",
            Phone = "0905000011"
        });
        db.Staffs.Add(new Staff
        {
            Username = "nv_tuan",
            Email = "tuan@gym.com",
            FullName = "Lê Quốc Tuấn",
            Phone = "0905000012",
            Department = "Reception",
            WorkShift = "Morning"
        });
        db.Trainers.Add(new Trainer
        {
            Username = "hlv_tuan",
            Email = "hlv@gym.com",
            FullName = "Phan Tuấn Anh",
            Phone = "0905000013",
            Specialty = "Gym"
        });
        await db.SaveChangesAsync();

        var service = new UserService(new UserRepository(db), db);

        var paddedDup = await service.RegisterAsync(new UserRegisterDto
        {
            Username = " minhkhoi ",
            Email = "new1@gym.com",
            Password = "Password123",
            FullName = "Test Padded",
            Phone = "0905111111"
        });
        Assert.False(paddedDup.IsSuccess);

        var staffCollision = await service.RegisterAsync(new UserRegisterDto
        {
            Username = "NV_TUAN",
            Email = "new2@gym.com",
            Password = "Password123",
            FullName = "Test Staff Collision",
            Phone = "0905222222"
        });
        Assert.False(staffCollision.IsSuccess);

        var trainerCollision = await service.RegisterAsync(new UserRegisterDto
        {
            Username = "hlv_tuan",
            Email = "new3@gym.com",
            Password = "Password123",
            FullName = "Test Trainer Collision",
            Phone = "0905333333"
        });
        Assert.False(trainerCollision.IsSuccess);

        var adminCollision = await service.RegisterAsync(new UserRegisterDto
        {
            Username = "admin",
            Email = "new4@gym.com",
            Password = "Password123",
            FullName = "Test Admin Collision",
            Phone = "0905444444"
        });
        Assert.False(adminCollision.IsSuccess);
    }
}
