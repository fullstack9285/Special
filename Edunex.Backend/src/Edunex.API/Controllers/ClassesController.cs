using System;
using System.IO;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Edunex.Core.Entities;
using Edunex.Core.Enums;
using Edunex.Infrastructure.Data;
using Edunex.Services.Storage;

namespace Edunex.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ClassesController : ControllerBase
    {
        private readonly EdunexDbContext _context;
        private readonly IStorageService _storageService;

        public ClassesController(EdunexDbContext context, IStorageService storageService)
        {
            _context = context;
            _storageService = storageService;
        }

        // Get all courses (Teacher gets owned courses, Student gets enrolled courses)
        [HttpGet]
        public async Task<IActionResult> GetClasses()
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var role = User.FindFirstValue(ClaimTypes.Role);

            if (role == UserRole.Teacher.ToString())
            {
                var classes = await _context.Classes
                    .Where(c => c.TeacherId == userId)
                    .ToListAsync();
                return Ok(classes);
            }
            else if (role == UserRole.Student.ToString())
            {
                // Strict Variant B check: Student only views classes for which they have paid active enrollment
                var classes = await _context.Enrollments
                    .Include(e => e.Class)
                    .Where(e => e.StudentId == userId && e.PaymentStatus == PaymentStatus.Paid)
                    .Select(e => e.Class)
                    .ToListAsync();
                return Ok(classes);
            }

            // Admins get everything
            var all = await _context.Classes.ToListAsync();
            return Ok(all);
        }

        // Create course (Teacher only)
        [Authorize(Roles = "Teacher")]
        [HttpPost]
        public async Task<IActionResult> CreateClass([FromBody] ClassCreateModel model)
        {
            var teacherId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var @class = new Class
            {
                TeacherId = teacherId,
                Title = model.Title,
                Description = model.Description,
                Category = model.Category,
                Price = model.Price,
                CreatedAt = DateTime.UtcNow
            };

            _context.Classes.Add(@class);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetClassById), new { id = @class.Id }, @class);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetClassById(Guid id)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var role = User.FindFirstValue(ClaimTypes.Role);

            var @class = await _context.Classes
                .Include(c => c.Teacher)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (@class == null)
            {
                return NotFound(new { message = "Dərs tapılmadı." });
            }

            // Access validation for students
            if (role == UserRole.Student.ToString())
            {
                var isPaidEnrolled = await _context.Enrollments
                    .AnyAsync(e => e.StudentId == userId && e.ClassId == id && e.PaymentStatus == PaymentStatus.Paid);

                if (!isPaidEnrolled)
                {
                    return StatusCode(403, new { message = "Ödəniş etmədən dərsə qoşula bilməzsiniz." });
                }
            }

            return Ok(@class);
        }

        // Enforce Variant B course join check (specifically requested!)
        [HttpGet("{id}/join-check")]
        public async Task<IActionResult> JoinCheck(Guid id)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var role = User.FindFirstValue(ClaimTypes.Role);

            if (role == UserRole.Teacher.ToString() || role == UserRole.Admin.ToString())
            {
                return Ok(new { success = true, message = "Access granted for " + role });
            }

            // SELECT EXISTS check (enforcing Variant B)
            var hasPaidAccess = await _context.Enrollments
                .AnyAsync(e => e.StudentId == userId && e.ClassId == id && e.PaymentStatus == PaymentStatus.Paid);

            if (!hasPaidAccess)
            {
                return StatusCode(403, new { message = "Ödəniş etmədən dərsə qoşula bilməzsiniz." });
            }

            return Ok(new { success = true, message = "Giriş təsdiqləndi." });
        }

        // Upload Material (Teacher only)
        [Authorize(Roles = "Teacher")]
        [HttpPost("{id}/materials")]
        public async Task<IActionResult> UploadMaterial(Guid id, IFormFile file, [FromForm] string fileType)
        {
            var teacherId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var @class = await _context.Classes.FindAsync(id);

            if (@class == null || @class.TeacherId != teacherId)
            {
                return Unauthorized(new { message = "Bu dərsə material yükləmək icazəniz yoxdur." });
            }

            if (file == null || file.Length == 0)
            {
                return BadRequest(new { message = "Fayl seçilməyib." });
            }

            using var stream = file.OpenReadStream();
            var fileUrl = await _storageService.UploadFileAsync(stream, file.FileName, file.ContentType);

            var material = new Material
            {
                ClassId = id,
                FileUrl = fileUrl,
                FileName = file.FileName,
                FileType = fileType, // video, pdf, image
                UploadedAt = DateTime.UtcNow
            };

            _context.Materials.Add(material);
            await _context.SaveChangesAsync();

            return Ok(material);
        }

        // View Materials (Validated)
        [HttpGet("{id}/materials")]
        public async Task<IActionResult> GetMaterials(Guid id)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var role = User.FindFirstValue(ClaimTypes.Role);

            // Access validation
            if (role == UserRole.Student.ToString())
            {
                var isPaidEnrolled = await _context.Enrollments
                    .AnyAsync(e => e.StudentId == userId && e.ClassId == id && e.PaymentStatus == PaymentStatus.Paid);

                if (!isPaidEnrolled)
                {
                    return StatusCode(403, new { message = "Ödəniş etmədən dərsə qoşula bilməzsiniz." });
                }
            }

            var materials = await _context.Materials
                .Where(m => m.ClassId == id)
                .OrderByDescending(m => m.UploadedAt)
                .ToListAsync();

            return Ok(materials);
        }

        // --- Teacher Student CRM Panel ---

        // Get own students in class
        [Authorize(Roles = "Teacher")]
        [HttpGet("{id}/students")]
        public async Task<IActionResult> GetClassStudents(Guid id)
        {
            var teacherId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var @class = await _context.Classes.FindAsync(id);

            if (@class == null || @class.TeacherId != teacherId)
            {
                return Unauthorized(new { message = "Kursa giriş hüququnuz yoxdur." });
            }

            var students = await _context.Enrollments
                .Include(e => e.Student)
                .Where(e => e.ClassId == id)
                .Select(e => new
                {
                    enrollmentId = e.Id,
                    studentId = e.StudentId,
                    fullName = e.Student!.FullName,
                    email = e.Student.Email,
                    paymentStatus = e.PaymentStatus.ToString(),
                    enrolledAt = e.EnrolledAt
                })
                .ToListAsync();

            return Ok(students);
        }

        // Add Student to course (Teacher adds, but strictly validated by subscription - Variant B!)
        [Authorize(Roles = "Teacher")]
        [HttpPost("{id}/students")]
        public async Task<IActionResult> AddStudentToClass(Guid id, [FromBody] AddStudentModel model)
        {
            var teacherId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var @class = await _context.Classes.FindAsync(id);

            if (@class == null || @class.TeacherId != teacherId)
            {
                return Unauthorized(new { message = "Kursa tələbə əlavə etmək icazəniz yoxdur." });
            }

            var student = await _context.Users.FirstOrDefaultAsync(u => u.Email == model.Email.Trim().ToLowerInvariant() && u.Role == UserRole.Student);
            if (student == null)
            {
                return NotFound(new { message = "Daxil edilən e-poçt ilə tələbə tapılmadı." });
            }

            // Check if already enrolled
            var alreadyEnrolled = await _context.Enrollments.AnyAsync(e => e.ClassId == id && e.StudentId == student.Id);
            if (alreadyEnrolled)
            {
                return BadRequest(new { message = "Tələbə artıq bu kursa əlavə edilib." });
            }

            // CRITICAL VARIANT B VALIDATION: The student must have an ACTIVE paid subscription
            var hasActiveSubscription = await _context.Subscriptions
                .AnyAsync(s => s.UserId == student.Id && s.Status == SubscriptionStatus.Active && s.EndDate >= DateTime.UtcNow);

            if (!hasActiveSubscription)
            {
                return BadRequest(new { message = "Kursa yalnız aktiv ödənişli abunəliyi (aylıq və ya illik) olan tələbələr əlavə edilə bilər." });
            }

            // Create paid enrollment
            var enrollment = new Enrollment
            {
                ClassId = id,
                StudentId = student.Id,
                PaymentStatus = PaymentStatus.Paid, // Enrolled successfully because subscription is active
                EnrolledAt = DateTime.UtcNow
            };

            _context.Enrollments.Add(enrollment);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Tələbə kursa uğurla əlavə edildi." });
        }

        // Remove student from course
        [Authorize(Roles = "Teacher")]
        [HttpDelete("{id}/students/{studentId}")]
        public async Task<IActionResult> RemoveStudent(Guid id, Guid studentId)
        {
            var teacherId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var @class = await _context.Classes.FindAsync(id);

            if (@class == null || @class.TeacherId != teacherId)
            {
                return Unauthorized(new { message = "Kursa giriş hüququnuz yoxdur." });
            }

            var enrollment = await _context.Enrollments.FirstOrDefaultAsync(e => e.ClassId == id && e.StudentId == studentId);
            if (enrollment == null)
            {
                return NotFound(new { message = "Tələbə kursa tapılmadı." });
            }

            _context.Enrollments.Remove(enrollment);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Tələbə kursdan uğurla xaric edildi." });
        }
    }

    public class ClassCreateModel
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal Price { get; set; }
    }

    public class AddStudentModel
    {
        public string Email { get; set; } = string.Empty;
    }
}
