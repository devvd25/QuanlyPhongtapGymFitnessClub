using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.Middleware;
using QuanlyPhongtapGymFitnessClub.Models;
using QuanlyPhongtapGymFitnessClub.Services;
using Serilog;
using System.Text;
using System.Threading.RateLimiting;

Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    var builder = WebApplication.CreateBuilder(args);

    // ================= CẤU HÌNH SERILOG =================
    builder.Host.UseSerilog((context, services, configuration) =>
    {
        configuration
            .ReadFrom.Configuration(context.Configuration)
            .ReadFrom.Services(services)
            .Enrich.FromLogContext();
    });

    // ================= 1. CẤU HÌNH DATABASE =================
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    builder.Services.AddDbContext<AppDbContext>(options =>
        options.UseSqlServer(connectionString));

    // ================= 2. JWT AUTHENTICATION =================
    var jwtSettings = builder.Configuration.GetSection("JwtSettings");
    var secretKey = jwtSettings["SecretKey"] ?? "Scretkey123456789123456789123456789123456789";

    builder.Services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings["Issuer"] ?? "https://localhost:7003",
            ValidAudience = jwtSettings["Audience"] ?? "https://localhost:7003",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
        };
    });

    // ================= 3. RATE LIMITING & HEALTH CHECKS =================
    builder.Services.AddRateLimiter(options =>
    {
        options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

        options.AddPolicy("AuthPolicy", context =>
            RateLimitPartition.GetFixedWindowLimiter(
                partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                factory: _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = 20,
                    Window = TimeSpan.FromMinutes(1),
                    QueueLimit = 2
                }));

        options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
            RateLimitPartition.GetFixedWindowLimiter(
                partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "global",
                factory: _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = 300,
                    Window = TimeSpan.FromMinutes(1),
                    QueueLimit = 10
                }));
    });

    builder.Services.AddHealthChecks()
        .AddCheck<DatabaseHealthCheck>("sqlserver");

    // ================= 4. CONTROLLERS & SWAGGER =================
    builder.Services.AddControllers()
        .AddJsonOptions(options =>
        {
            options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
            options.JsonSerializerOptions.Converters.Add(new UtcDateTimeJsonConverter());
            options.JsonSerializerOptions.Converters.Add(new UtcNullableDateTimeJsonConverter());
        });
    builder.Services.AddEndpointsApiExplorer();

    builder.Services.AddSwaggerGen(options =>
    {
        options.SwaggerDoc("v1", new OpenApiInfo
        {
            Title = "PulseFit Gym Fitness Club Platform API",
            Version = "v2",
            Description = "Production & Startup Gym Management Platform API (.NET 10 + SQL Server)"
        });

        var xmlFilename = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
        var xmlPath = System.IO.Path.Combine(AppContext.BaseDirectory, xmlFilename);
        if (System.IO.File.Exists(xmlPath))
        {
            options.IncludeXmlComments(xmlPath);
        }

        options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Description = "Nhập JWT token (Swagger sẽ tự thêm tiền tố Bearer).",
            Name = "Authorization",
            In = ParameterLocation.Header,
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT"
        });

        options.AddSecurityRequirement(_ => new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecuritySchemeReference("Bearer"),
                new List<string>()
            }
        });
    });

    // ================= 5. DEPENDENCY INJECTION =================
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Repositories.IFileRepository, QuanlyPhongtapGymFitnessClub.Repositories.FileRepository>();
    builder.Services.AddScoped<IFileService, FileService>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Repositories.IAuthRepository, QuanlyPhongtapGymFitnessClub.Repositories.AuthRepository>();
    builder.Services.AddScoped<IAuthService, AuthService>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Repositories.IUserRepository, QuanlyPhongtapGymFitnessClub.Repositories.UserRepository>();
    builder.Services.AddScoped<IUserService, UserService>();
    builder.Services.AddScoped<ITrainerService, TrainerService>();
    builder.Services.AddScoped<IStaffService, StaffService>();
    builder.Services.AddScoped<IAuditService, AuditService>();
    builder.Services.AddScoped<IVietQrService, VietQrService>();
    builder.Services.AddHostedService<MembershipMonitorService>();

    // ================= 6. CORS =================
    var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
        ?? new[] { "http://localhost:3000" };

    builder.Services.AddCors(options =>
    {
        options.AddPolicy("AllowFrontend", policy =>
        {
            policy.WithOrigins(allowedOrigins)
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
    });

    var app = builder.Build();

    // ================= 7. AUTO-SEED STARTUP DATA =================
    using (var scope = app.Services.CreateScope())
    {
        try
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (db.Database.CanConnect())
            {
                // Auto-apply pending migrations in Docker/Production if AutoMigrate=true
                if (builder.Configuration.GetValue<bool>("Database:AutoMigrate"))
                {
                    db.Database.Migrate();
                }

                // 7.1 Seed MembershipPackages
                if (!db.MembershipPackages.Any())
                {
                    db.MembershipPackages.AddRange(
                        new MembershipPackage
                        {
                            Code = "Basic", Name = "Gói Cơ Bản (Basic)", Price = 350000, DurationMonths = 1, IncludedPtSessions = 0,
                            Description = "Tập luyện toàn thời gian tại khu vực máy tập tiêu chuẩn, sử dụng tủ đồ cá nhân và phòng tắm.", IsActive = true
                        },
                        new MembershipPackage
                        {
                            Code = "VIP", Name = "Gói Nâng Cao (VIP)", Price = 800000, DurationMonths = 3, IncludedPtSessions = 6,
                            Description = "Đặc quyền 3 tháng tập không giới hạn, tặng kèm 6 buổi tập 1-kèm-1 cùng PT, miễn phí khăn tập và xông hơi.", IsActive = true
                        },
                        new MembershipPackage
                        {
                            Code = "Diamond", Name = "Gói Đặc Quyền (Diamond)", Price = 2500000, DurationMonths = 12, IncludedPtSessions = 24,
                            Description = "Trọn gói 12 tháng VIP toàn câu lạc bộ, tặng 24 buổi PT chuyên sâu, đo InBody định kỳ và tư vấn dinh dưỡng.", IsActive = true
                        }
                    );
                }

                // 7.2 Seed PromoCodes
                if (!db.PromoCodes.Any())
                {
                    db.PromoCodes.AddRange(
                        new PromoCode
                        {
                            Code = "WELCOME10", Description = "Giảm 10% cho hội viên mới & đơn hàng đầu tiên",
                            DiscountType = "Percent", DiscountValue = 10, MinOrderAmount = 100000, MaxUsage = 500,
                            ValidFrom = DateTime.UtcNow.AddDays(-1), ValidTo = DateTime.UtcNow.AddYears(1), IsActive = true
                        },
                        new PromoCode
                        {
                            Code = "GYM100K", Description = "Giảm trực tiếp 100.000đ cho hóa đơn từ 500.000đ",
                            DiscountType = "FixedAmount", DiscountValue = 100000, MinOrderAmount = 500000, MaxUsage = 200,
                            ValidFrom = DateTime.UtcNow.AddDays(-1), ValidTo = DateTime.UtcNow.AddYears(1), IsActive = true
                        }
                    );
                }

                // 7.3 Seed Equipments
                if (!db.Equipments.Any())
                {
                    db.Equipments.AddRange(
                        new Equipment { Code = "EQ-CARDIO-01", Name = "Máy chạy bộ Technogym Run 1000", Category = "Cardio", Brand = "Technogym", Location = "Tầng 1 - Khu Cardio", Status = "Operational", LastMaintenanceDate = DateTime.UtcNow.AddDays(-20), NextMaintenanceDate = DateTime.UtcNow.AddMonths(2) },
                        new Equipment { Code = "EQ-STR-01", Name = "Giàn tập đa năng Smith Machine Pro", Category = "Strength", Brand = "Life Fitness", Location = "Tầng 2 - Khu Tạ máy", Status = "Operational", LastMaintenanceDate = DateTime.UtcNow.AddDays(-45), NextMaintenanceDate = DateTime.UtcNow.AddDays(15) },
                        new Equipment { Code = "EQ-CARDIO-02", Name = "Xe đạp trượt tuyết Elliptical X8", Category = "Cardio", Brand = "Matrix", Location = "Tầng 1 - Khu Cardio", Status = "Maintenance", LastMaintenanceDate = DateTime.UtcNow.AddMonths(-3), NextMaintenanceDate = DateTime.UtcNow.AddDays(2), Notes = "Đang thay dây curoa và kiểm tra cảm biến nhịp tim" }
                    );
                }

                // 7.4 Seed GymClasses
                if (!db.GymClasses.Any())
                {
                    var firstTrainer = db.Trainers.FirstOrDefault();
                    var tomorrow = DateTime.UtcNow.Date.AddDays(1);
                    db.GymClasses.AddRange(
                        new GymClass { Title = "Morning Power Yoga", Category = "Yoga", TrainerId = firstTrainer?.Id, RoomName = "Studio A", StartTime = tomorrow.AddHours(7), EndTime = tomorrow.AddHours(8), MaxCapacity = 20, Description = "Cải thiện độ dẻo dai và kiểm soát hơi thở buổi sáng.", Status = "Scheduled" },
                        new GymClass { Title = "HIIT Fat Burn 45'", Category = "HIIT", TrainerId = firstTrainer?.Id, RoomName = "Studio B", StartTime = tomorrow.AddHours(18), EndTime = tomorrow.AddHours(19), MaxCapacity = 16, Description = "Đốt mỡ cường độ cao kết hợp cardio và bodyweight.", Status = "Scheduled" },
                        new GymClass { Title = "Kickboxing Cardio", Category = "Boxing", TrainerId = firstTrainer?.Id, RoomName = "Boxing Zone", StartTime = tomorrow.AddDays(1).AddHours(19), EndTime = tomorrow.AddDays(1).AddHours(20), MaxCapacity = 12, Description = "Kỹ thuật đấm đá cơ bản giải tỏa căng thẳng.", Status = "Scheduled" }
                    );
                }

                // 7.5 Bảo đảm Staff & Trainer đầu tiên có mật khẩu demo để test đăng nhập đa vai trò (Staff@123 / Trainer@123)
                var staffNoPwd = db.Staffs.Where(s => s.PasswordHash == null).Take(5).ToList();
                if (staffNoPwd.Count > 0)
                {
                    AuthService.CreateHash("Staff@123", out var sHash, out var sSalt);
                    foreach (var s in staffNoPwd) { s.PasswordHash = sHash; s.PasswordSalt = sSalt; }
                }
                var trainerNoPwd = db.Trainers.Where(t => t.PasswordHash == null).Take(5).ToList();
                if (trainerNoPwd.Count > 0)
                {
                    AuthService.CreateHash("Trainer@123", out var tHash, out var tSalt);
                    foreach (var t in trainerNoPwd) { t.PasswordHash = tHash; t.PasswordSalt = tSalt; }
                }

                // 7.6 Bảo đảm MemberCardCode cho hội viên đầu tiên
                var usersWithoutCode = db.Users.Where(u => u.MemberCardCode == null && !u.IsDeleted).Take(50).ToList();
                foreach (var u in usersWithoutCode) { u.MemberCardCode = $"GYM-{u.Id:D5}"; }

                db.SaveChanges();
            }
        }
        catch (Exception seedEx)
        {
            Log.Warning(seedEx, "Bỏ qua bước auto-seed khi database chưa sẵn sàng hoặc đang migrate.");
        }
    }

    // ================= 8. MIDDLEWARE PIPELINE =================
    app.UseExceptionHandling();
    app.UseSecurityHeaders();
    app.UseRequestLogging();

    var swaggerEnabled = app.Environment.IsDevelopment()
        || builder.Configuration.GetValue<bool>("Swagger:Enabled");

    if (swaggerEnabled)
    {
        app.UseSwagger();
        app.UseSwaggerUI(c =>
        {
            c.SwaggerEndpoint("/swagger/v1/swagger.json", "PulseFit Gym Fitness Club API v2");
        });
    }

    app.UseRouting();
    app.UseCors("AllowFrontend");
    app.UseRateLimiter();

    if (!app.Environment.IsDevelopment())
    {
        app.UseHttpsRedirection();
    }

    app.UseAuthentication();
    app.UseAuthorization();

    app.MapControllers();
    app.MapHealthChecks("/health");

    app.MapGet("/", () => swaggerEnabled
        ? Results.Redirect("/swagger")
        : Results.Ok(new { status = "Running", environment = app.Environment.EnvironmentName }));

    app.Lifetime.ApplicationStarted.Register(() =>
    {
        Console.WriteLine();
        Console.ForegroundColor = ConsoleColor.Green;
        Console.WriteLine("==================================================================");
        Console.WriteLine("  PULSEFIT GYM FITNESS CLUB PLATFORM API (PRODUCTION EDITION)");
        Console.ForegroundColor = ConsoleColor.Cyan;
        foreach (var url in app.Urls.DefaultIfEmpty("http://localhost:5089"))
        {
            Console.WriteLine($"  >> Swagger UI: {url.TrimEnd('/')}/swagger");
            Console.WriteLine($"  >> HealthCheck: {url.TrimEnd('/')}/health");
        }
        Console.ForegroundColor = ConsoleColor.Yellow;
        Console.WriteLine("  [Admin]:  admin    | Admin@123 (Nguyễn Hoàng Nam)");
        Console.WriteLine("  [Member]: minhkhoi | password123 (Nguyễn Minh Khôi)");
        Console.WriteLine("  [Staff]:  nv_tuan  | Staff@123 (Lê Quốc Tuấn)");
        Console.WriteLine("  [Trainer]:hlv_tuan | Trainer@123 (Phan Tuấn Anh)");
        Console.ForegroundColor = ConsoleColor.Green;
        Console.WriteLine("==================================================================");
        Console.ResetColor();
        Console.WriteLine();
    });

    app.Run();
}
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "Ứng dụng dừng bất thường khi khởi động.");
}
finally
{
    Log.CloseAndFlush();
}

sealed class UtcDateTimeJsonConverter : System.Text.Json.Serialization.JsonConverter<DateTime>
{
    public override DateTime Read(ref System.Text.Json.Utf8JsonReader reader, Type typeToConvert, System.Text.Json.JsonSerializerOptions options)
        => reader.GetDateTime();

    public override void Write(System.Text.Json.Utf8JsonWriter writer, DateTime value, System.Text.Json.JsonSerializerOptions options)
    {
        var utc = value.Kind == DateTimeKind.Unspecified
            ? DateTime.SpecifyKind(value, DateTimeKind.Utc)
            : value.ToUniversalTime();
        writer.WriteStringValue(utc);
    }
}

sealed class UtcNullableDateTimeJsonConverter : System.Text.Json.Serialization.JsonConverter<DateTime?>
{
    public override DateTime? Read(ref System.Text.Json.Utf8JsonReader reader, Type typeToConvert, System.Text.Json.JsonSerializerOptions options)
        => reader.TokenType == System.Text.Json.JsonTokenType.Null ? null : reader.GetDateTime();

    public override void Write(System.Text.Json.Utf8JsonWriter writer, DateTime? value, System.Text.Json.JsonSerializerOptions options)
    {
        if (!value.HasValue)
        {
            writer.WriteNullValue();
            return;
        }
        var utc = value.Value.Kind == DateTimeKind.Unspecified
            ? DateTime.SpecifyKind(value.Value, DateTimeKind.Utc)
            : value.Value.ToUniversalTime();
        writer.WriteStringValue(utc);
    }
}
