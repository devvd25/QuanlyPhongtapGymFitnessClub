using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using QuanlyPhongtapGymFitnessClub.Data;
using QuanlyPhongtapGymFitnessClub.Middleware;
using Serilog;
using System.Text;

Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    var builder = WebApplication.CreateBuilder(args);

    // ================= CAU HINH SERILOG =================
    builder.Host.UseSerilog((context, services, configuration) =>
    {
        configuration
            .ReadFrom.Configuration(context.Configuration)
            .ReadFrom.Services(services)
            .Enrich.FromLogContext();
    });

    // ================= 1. CAU HINH DATABASE & DEPENDENCY INJECTION =================
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

    builder.Services.AddDbContext<AppDbContext>(options =>
        options.UseSqlServer(connectionString));

    // ================= CAU HINH JWT AUTHENTICATION =================
    // 1. Doc thong tin JwtSettings tu appsettings.json
    var jwtSettings = builder.Configuration.GetSection("JwtSettings");
    var secretKey = jwtSettings["SecretKey"] ?? "Scretkey123456789123456789123456789123456789";

    // 2. Cau hinh dich vu Authentication voi JwtBearer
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

    // ================= 2. DANG KY CAC DICH VU KHAC =================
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
            Description = "API Quan ly Phong tap Gym Fitness Club - Lap Trinh Web 2 (LTW2)"
        });

        var xmlFilename = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
        var xmlPath = System.IO.Path.Combine(AppContext.BaseDirectory, xmlFilename);
        if (System.IO.File.Exists(xmlPath))
        {
            options.IncludeXmlComments(xmlPath);
        }

        // Cau hinh o khoa JWT Bearer cho Swagger UI (tu dong them tien to Bearer)
        options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Description = "Nhap JWT token (Swagger se tu them tien to Bearer).",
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

    // ================= DANG KY DEPENDENCY INJECTION (3-TIER REPOSITORY & SERVICE) =================
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Repositories.IFileRepository, QuanlyPhongtapGymFitnessClub.Repositories.FileRepository>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Services.IFileService, QuanlyPhongtapGymFitnessClub.Services.FileService>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Repositories.IAuthRepository, QuanlyPhongtapGymFitnessClub.Repositories.AuthRepository>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Services.IAuthService, QuanlyPhongtapGymFitnessClub.Services.AuthService>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Repositories.IUserRepository, QuanlyPhongtapGymFitnessClub.Repositories.UserRepository>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Services.IUserService, QuanlyPhongtapGymFitnessClub.Services.UserService>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Services.ITrainerService, QuanlyPhongtapGymFitnessClub.Services.TrainerService>();
    builder.Services.AddScoped<QuanlyPhongtapGymFitnessClub.Services.IStaffService, QuanlyPhongtapGymFitnessClub.Services.StaffService>();

    // Cau hinh CORS (chi cho phep cac domain Frontend trong cau hinh, mac dinh http://localhost:3000)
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

    // ================= CAU HINH MIDDLEWARE PIPELINE =================
    // Dat UseExceptionHandling va UseRequestLogging truoc Swagger/HTTPS/auth
    app.UseExceptionHandling();
    app.UseRequestLogging();

    var swaggerEnabled = app.Environment.IsDevelopment()
        || builder.Configuration.GetValue<bool>("Swagger:Enabled");

    // Bat Swagger trong Development (hoac khi Swagger:Enabled = true); an mac dinh tren Production de bao mat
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
    app.UseHttpsRedirection();

    // Bat buoc khai bao Authentication (Kiem tra ve) TRUOC Authorization (Kiem tra quyen)
    app.UseAuthentication();
    app.UseAuthorization();

    app.MapControllers();

    // Tu dong chuyen huong trang chu sang Swagger khi Swagger duoc bat; nguoc lai tra health status
    app.MapGet("/", () => swaggerEnabled
        ? Results.Redirect("/swagger")
        : Results.Ok(new { status = "Running", environment = app.Environment.EnvironmentName }));

    // Hien thi link Swagger va huong dan ro rang trong Terminal khi server khoi dong
    app.Lifetime.ApplicationStarted.Register(() =>
    {
        Console.WriteLine();
        Console.ForegroundColor = ConsoleColor.Green;
        Console.WriteLine("==================================================================");
        Console.WriteLine("  GYM FITNESS CLUB MANAGEMENT API DA KHOI DONG THANH CONG!");
        Console.ForegroundColor = ConsoleColor.Cyan;
        var urls = app.Urls;
        if (urls.Any())
        {
            foreach (var url in urls)
            {
                Console.WriteLine($"  >> Truy cap Swagger UI tai: {url.TrimEnd('/')}/swagger");
            }
        }
        else
        {
            Console.WriteLine("  >> Truy cap Swagger UI tai: http://localhost:5089/swagger");
        }
        Console.ForegroundColor = ConsoleColor.Yellow;
        Console.WriteLine("  [Tai khoan Admin]:  admin      | Mat khau: Admin@123");
        Console.WriteLine("  [Tai khoan Member]: nguyenvana | Mat khau: password123");
        Console.ForegroundColor = ConsoleColor.Green;
        Console.WriteLine("==================================================================");
        Console.ResetColor();
        Console.WriteLine();
    });

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Ung dung dung bat thuong khi khoi dong.");
}
finally
{
    Log.CloseAndFlush();
}
