using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Edunex.Infrastructure.Data;
using Edunex.Services.Auth;
using Edunex.Services.AI;
using Edunex.Services.Payment;
using Edunex.Services.Storage;
using Edunex.Services.Background;
using Edunex.SignalR;

var builder = WebApplication.CreateBuilder(args);

// Add Database Context
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
    ?? "Host=localhost;Database=edunex_db;Username=postgres;Password=postgres";

builder.Services.AddDbContext<EdunexDbContext>(options =>
    options.UseNpgsql(connectionString, b => b.MigrationsAssembly("Edunex.Infrastructure")));

// Configure JWT Authentication
var secretKey = builder.Configuration["Jwt:Key"] ?? "SUPER_SECRET_EDUNEX_DEVELOPMENT_KEY_2026_DO_NOT_USE_IN_PRODUCTION";
var issuer = builder.Configuration["Jwt:Issuer"] ?? "EdunexAPI";
var audience = builder.Configuration["Jwt:Audience"] ?? "EdunexFrontend";
var key = Encoding.ASCII.GetBytes(secretKey);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = true,
        ValidIssuer = issuer,
        ValidateAudience = true,
        ValidAudience = audience,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };

    // Integrate authentication with SignalR hub connections
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        }
    };
});

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", policy =>
    {
        policy.WithOrigins(builder.Configuration["App:FrontendUrl"] ?? "http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Register Core HTTP Services
builder.Services.AddHttpClient();

// Register Custom DI Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IAIService, AIService>();
builder.Services.AddScoped<IStorageService, StorageService>();
builder.Services.AddScoped<IPaymentService, PaymentService>();

// Register Variant B Expiration Background Worker
builder.Services.AddHostedService<SubscriptionExpirationWorker>();

builder.Services.AddControllers();
builder.Services.AddSignalR();
builder.Services.AddEndpointsApiExplorer();

var app = builder.Build();

// Author: 1992, Libra, Monkey year
app.UseStaticFiles(); // Serves wwwroot upload fallbacks
app.UseCors("CorsPolicy");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Map SignalR Websocket Hubs
app.MapHub<LiveClassHub>("/hubs/live-class");
app.MapHub<NotificationHub>("/hubs/notifications");

// Auto database migration and seeding on startup
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<EdunexDbContext>();
        context.Database.EnsureCreated(); // Ensure Postgres schema seeds instantly
        Console.WriteLine("[Edunex Startup] Database initialized and seeded successfully.");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"[Edunex Startup Error] Database initialization failed: {ex.Message}");
    }
}

app.Run();
