using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Edunex.Core.Entities;
using Edunex.Core.Enums;
using Edunex.Infrastructure.Data;

namespace Edunex.API.Controllers
{
    [Authorize(Roles = "Admin")]
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly EdunexDbContext _context;

        public AdminController(EdunexDbContext context)
        {
            _context = context;
        }

        // Get all users
        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            var users = await _context.Users
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new
                {
                    u.Id,
                    u.Email,
                    u.FullName,
                    u.Role,
                    u.IsActive,
                    u.CreatedAt
                })
                .ToListAsync();

            return Ok(users);
        }

        // Approve teacher account
        [HttpPut("teachers/{id}/approve")]
        public async Task<IActionResult> ApproveTeacher(Guid id)
        {
            var teacher = await _context.Users.FirstOrDefaultAsync(u => u.Id == id && u.Role == UserRole.Teacher);
            if (teacher == null)
            {
                return NotFound(new { message = "Müəllim hesabı tapılmadı." });
            }

            teacher.IsActive = true;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Müəllim hesabı təsdiqləndi və aktivləşdirildi." });
        }

        // Block or Unblock user
        [HttpPut("users/{id}/toggle-status")]
        public async Task<IActionResult> ToggleUserStatus(Guid id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound(new { message = "İstifadəçi tapılmadı." });
            }

            if (user.Role == UserRole.Admin)
            {
                return BadRequest(new { message = "Administrator hesabını bloklamaq olmaz." });
            }

            user.IsActive = !user.IsActive;
            await _context.SaveChangesAsync();

            var statusStr = user.IsActive ? "aktivləşdirildi" : "bloklandı";
            return Ok(new { message = $"İstifadəçi uğurla {statusStr}." });
        }

        // Edit subscription plan price
        [HttpPut("plans/{id}")]
        public async Task<IActionResult> UpdatePlanPrice(Guid id, [FromBody] PlanUpdateModel model)
        {
            var plan = await _context.Plans.FindAsync(id);
            if (plan == null)
            {
                return NotFound(new { message = "Abunə planı tapılmadı." });
            }

            plan.Price = model.Price;
            if (model.DurationMonths.HasValue)
            {
                plan.DurationMonths = model.DurationMonths.Value;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Abunə planı uğurla yeniləndi.", plan });
        }

        // Revenue & Analytics
        [HttpGet("revenue-report")]
        public async Task<IActionResult> GetRevenueReport()
        {
            // Calculate total and monthly revenue
            var totalRevenue = await _context.Payments
                .Where(p => p.Status == "success")
                .SumAsync(p => p.Amount);

            var now = DateTime.UtcNow;
            var startOfMonth = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
            var monthlyRevenue = await _context.Payments
                .Where(p => p.Status == "success" && p.CreatedAt >= startOfMonth)
                .SumAsync(p => p.Amount);

            var activeSubscriptionsCount = await _context.Subscriptions
                .CountAsync(s => s.Status == SubscriptionStatus.Active);

            var popularCourses = await _context.Enrollments
                .GroupBy(e => e.ClassId)
                .Select(g => new
                {
                    ClassId = g.Key,
                    Count = g.Count()
                })
                .OrderByDescending(c => c.Count)
                .Take(5)
                .ToListAsync();

            var coursesList = await _context.Classes
                .Where(c => popularCourses.Select(pc => pc.ClassId).Contains(c.Id))
                .Select(c => new { c.Id, c.Title, c.Category })
                .ToListAsync();

            var popularCoursesWithDetails = popularCourses.Select(pc => new
            {
                pc.ClassId,
                pc.Count,
                Title = coursesList.FirstOrDefault(c => c.Id == pc.ClassId)?.Title ?? "Bilinməyən dərs",
                Category = coursesList.FirstOrDefault(c => c.Id == pc.ClassId)?.Category ?? "Digər"
            }).ToList();

            return Ok(new
            {
                totalRevenue,
                monthlyRevenue,
                activeSubscriptionsCount,
                popularCourses = popularCoursesWithDetails
            });
        }
    }

    public class PlanUpdateModel
    {
        public decimal Price { get; set; }
        public int? DurationMonths { get; set; }
    }
}
