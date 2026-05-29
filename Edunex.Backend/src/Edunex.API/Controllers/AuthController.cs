using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Edunex.Core.Entities;
using Edunex.Core.Enums;
using Edunex.Infrastructure.Data;
using Edunex.Services.Auth;

namespace Edunex.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly EdunexDbContext _context;

        public AuthController(IAuthService authService, EdunexDbContext context)
        {
            _authService = authService;
            _context = context;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest model)
        {
            try
            {
                var user = await _authService.RegisterAsync(model.Email, model.Password, model.FullName, model.Role);
                return Ok(new
                {
                    message = user.Role == UserRole.Teacher 
                        ? "Qeydiyyat uğurludur. Müəllim hesabınız administrator tərəfindən təsdiqləndikdən sonra aktivləşəcəkdir."
                        : "Qeydiyyat uğurla tamamlandı. İndi daxil ola bilərsiniz.",
                    userId = user.Id
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Qeydiyyat zamanı xəta baş verdi." });
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest model)
        {
            try
            {
                var (token, refreshToken, user) = await _authService.LoginAsync(model.Email, model.Password);
                return Ok(new
                {
                    token,
                    refreshToken,
                    user = new
                    {
                        user.Id,
                        user.Email,
                        user.FullName,
                        user.Role,
                        user.IsActive
                    }
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Giriş zamanı gözlənilməz xəta baş verdi." });
            }
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> GetMe()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(userIdString) || !Guid.TryParse(userIdString, out var userId))
            {
                return Unauthorized();
            }

            var user = await _context.Users.FindAsync(userId);
            if (user == null)
            {
                return NotFound(new { message = "İstifadəçi tapılmadı." });
            }

            // Get active subscription if student
            Subscription? activeSubscription = null;
            if (user.Role == UserRole.Student)
            {
                activeSubscription = await _context.Subscriptions
                    .Include(s => s.Plan)
                    .Where(s => s.UserId == userId && s.Status == SubscriptionStatus.Active)
                    .OrderByDescending(s => s.EndDate)
                    .FirstOrDefaultAsync();
            }

            return Ok(new
            {
                id = user.Id,
                email = user.Email,
                fullName = user.FullName,
                role = user.Role.ToString(),
                isActive = user.IsActive,
                subscription = activeSubscription != null ? new
                {
                    id = activeSubscription.Id,
                    planName = activeSubscription.Plan?.NameAz,
                    startDate = activeSubscription.StartDate,
                    endDate = activeSubscription.EndDate,
                    status = activeSubscription.Status.ToString()
                } : null
            });
        }
    }

    public class RegisterRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public UserRole Role { get; set; } = UserRole.Student;
    }

    public class LoginRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }
}
