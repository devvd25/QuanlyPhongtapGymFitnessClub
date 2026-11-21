using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.Middleware;
using QuanlyPhongtapGymFitnessClub.Models;
using Serilog;
using System.Text;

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

    // ================= 1. CẤU HÌNH DATABASE & DEPENDENCY INJECTION =================
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

    builder.Services.AddDbContext<AppDbContext>(options =>
        options.UseSqlServer(connectionString));

    // ================= CẤU HÌNH JWT AUTHENTICATION =================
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

    // ================= 2. ĐĂNG KÝ CÁC DỊCH VỤ KHÁC =================
    builder.Services.AddControllers()
        .AddJsonOptions(options =>
        {
            options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
        });
    builder.Services.AddEndpointsApiExplorer();

    builder.Services.AddSwaggerGen(options =>
    {
        options.SwaggerDoc("v1", new OpenApiInfo
        {
            Title = "Gym Fitness Club Management API",
            Version = "v1",
            Description = "API Quản lý Phòng tập Gym Fitness Club - Lập Trình Web 2 (LTW2)"
        });

        var xmlFilename = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
        var xmlPath = System.IO.Path.Combine(AppContext.BaseDirectory, xmlFilename);
        if (System.IO.File.Exists(xmlPath))
        {
            options.IncludeXmlComments(xmlPath);
        }

        // Cấu hình ổ khóa JWT Bearer cho Swagger UI (tự động thêm tiền tố Bearer)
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

    // ================= ĐĂNG KÝ DEPENDENCY INJECTION (3-TIER REPOSITORY & SERVICE) =================
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Repositories.IFileRepository, QuanlyPhongtapGymFitnessClub.Repositories.FileRepository>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Services.IFileService, QuanlyPhongtapGymFitnessClub.Services.FileService>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Repositories.IAuthRepository, QuanlyPhongtapGymFitnessClub.Repositories.AuthRepository>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Services.IAuthService, QuanlyPhongtapGymFitnessClub.Services.AuthService>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Repositories.IUserRepository, QuanlyPhongtapGymFitnessClub.Repositories.UserRepository>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Services.IUserService, QuanlyPhongtapGymFitnessClub.Services.UserService>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Services.ITrainerService, QuanlyPhongtapGymFitnessClub.Services.TrainerService>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Services.IStaffService, QuanlyPhongtapGymFitnessClub.Services.StaffService>();

    // Cấu hình CORS (chỉ cho phép các domain Frontend trong cấu hình, mặc định http://localhost:3000)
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

    // ================= SEED GÓI TẬP MẶC ĐỊNH NẾU BẢNG TRỐNG =================
    using (var scope = app.Services.CreateScope())
    {
        try
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (db.Database.CanConnect() && !db.MembershipPackages.Any())
            {
                db.MembershipPackages.AddRange(
                    new MembershipPackage
                    {
                        Code = "Basic",
                        Name = "Gói Cơ Bản (Basic)",
                        Price = 350000,
                        DurationMonths = 1,
                        IncludedPtSessions = 0,
                        Description = "Tập luyện toàn thời gian tại khu vực máy tập tiêu chuẩn, sử dụng tủ đồ cá nhân và phòng tắm.",
                        IsActive = true,
                        CreatedAt = DateTime.UtcNow
                    },
                    new MembershipPackage
                    {
                        Code = "VIP",
                        Name = "Gói Nâng Cao (VIP)",
                        Price = 800000,
                        DurationMonths = 3,
                        IncludedPtSessions = 6,
                        Description = "Đặc quyền 3 tháng tập không giới hạn, tặng kèm 6 buổi tập 1-kèm-1 cùng PT, miễn phí khăn tập và xông hơi.",
                        IsActive = true,
                        CreatedAt = DateTime.UtcNow
                    },
                    new MembershipPackage
                    {
                        Code = "Diamond",
                        Name = "Gói Đặc Quyền (Diamond)",
                        Price = 2500000,
                        DurationMonths = 12,
                        IncludedPtSessions = 24,
                        Description = "Trọn gói 12 tháng VIP toàn câu lạc bộ, tặng 24 buổi PT chuyên sâu, đo InBody định kỳ và tư vấn dinh dưỡng cá nhân hóa.",
                        IsActive = true,
                        CreatedAt = DateTime.UtcNow
                    }
                );
                db.SaveChanges();
            }
        }
        catch (Exception seedEx)
        {
            Log.Warning(seedEx, "Bỏ qua bước seed MembershipPackages khi bảng chưa được migrate.");
        }
    }

    // ================= CẤU HÌNH MIDDLEWARE PIPELINE =================
    app.UseExceptionHandling();
    app.UseRequestLogging();

    var swaggerEnabled = app.Environment.IsDevelopment()
        || builder.Configuration.GetValue<bool>("Swagger:Enabled");

    if (swaggerEnabled)
    {
        app.UseSwagger();
        app.UseSwaggerUI(c =>
        {
            c.SwaggerEndpoint("/swagger/v1/swagger.json", "Gym Fitness Club API v1");
        });
    }

    app.UseRouting();
    app.UseCors("AllowFrontend");
    if (!app.Environment.IsDevelopment())
    {
        app.UseHttpsRedirection();
    }

    app.UseAuthentication();
    app.UseAuthorization();

    app.MapControllers();

    app.MapGet("/", () => swaggerEnabled
        ? Results.Redirect("/swagger")
        : Results.Ok(new { status = "Running", environment = app.Environment.EnvironmentName }));

    app.Lifetime.ApplicationStarted.Register(() =>
    {
        Console.WriteLine();
        Console.ForegroundColor = ConsoleColor.Green;
        Console.WriteLine("==================================================================");
        Console.WriteLine("  GYM FITNESS CLUB MANAGEMENT API ĐÃ KHỞI ĐỘNG THÀNH CÔNG!");
        Console.ForegroundColor = ConsoleColor.Cyan;
        var urls = app.Urls;
        if (urls.Any())
        {
            foreach (var url in urls)
            {
                Console.WriteLine($"  >> Truy cập Swagger UI tại: {url.TrimEnd('/')}/swagger");
            }
        }
        else
        {
            Console.WriteLine("  >> Truy cập Swagger UI tại: http://localhost:5089/swagger");
        }
        Console.ForegroundColor = ConsoleColor.Yellow;
        Console.WriteLine("  [Tài khoản Admin]:  admin      | Mật khẩu: Admin@123");
        Console.WriteLine("  [Tài khoản Member]: nguyenvana | Mật khẩu: password123");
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
