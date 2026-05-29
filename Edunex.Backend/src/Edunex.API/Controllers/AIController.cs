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
using Edunex.Services.AI;

namespace Edunex.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AIController : ControllerBase
    {
        private readonly IAIService _aiService;
        private readonly EdunexDbContext _context;

        public AIController(IAIService aiService, EdunexDbContext context)
        {
            _aiService = aiService;
            _context = context;
        }

        // Generate Quiz (Teacher only)
        [Authorize(Roles = "Teacher")]
        [HttpPost("tests/generate")]
        public async Task<IActionResult> GenerateTest([FromBody] TestGenerationModel model)
        {
            var teacherId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var @class = await _context.Classes.FindAsync(model.ClassId);

            if (@class == null || @class.TeacherId != teacherId)
            {
                return Unauthorized(new { message = "Bu dərs üçün test hazırlamaq icazəniz yoxdur." });
            }

            try
            {
                // Request Gemini generated test
                var questionsJson = await _aiService.GenerateTestAsync(model.Topic, model.Difficulty, model.QuestionCount, model.Language);

                var aiTest = new AITest
                {
                    ClassId = model.ClassId,
                    TeacherId = teacherId,
                    Topic = model.Topic,
                    Difficulty = model.Difficulty,
                    QuestionsJson = questionsJson,
                    Reviewed = false, // Teacher must approve first!
                    CreatedAt = DateTime.UtcNow
                };

                _context.AITests.Add(aiTest);
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    message = "Test uğurla hazırlandı və müəllim təsdiq növbəsinə əlavə edildi.",
                    testId = aiTest.Id,
                    questions = JsonSerializer.Deserialize<object>(questionsJson)
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"AI test hazırlayarkən xəta baş verdi: {ex.Message}" });
            }
        }

        // Get Teacher's review queue
        [Authorize(Roles = "Teacher")]
        [HttpGet("tests/pending")]
        public async Task<IActionResult> GetPendingTests()
        {
            var teacherId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var pending = await _context.AITests
                .Include(t => t.Class)
                .Where(t => t.TeacherId == teacherId && !t.Reviewed)
                .Select(t => new
                {
                    t.Id,
                    t.Topic,
                    t.Difficulty,
                    t.CreatedAt,
                    className = t.Class!.Title,
                    questions = JsonSerializer.Deserialize<object>(t.QuestionsJson)
                })
                .ToListAsync();

            return Ok(pending);
        }

        // Approve and Publish test (Teacher only)
        [Authorize(Roles = "Teacher")]
        [HttpPut("tests/{id}/approve")]
        public async Task<IActionResult> ApproveTest(Guid id, [FromBody] ApproveTestModel model)
        {
            var teacherId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var test = await _context.AITests.FindAsync(id);

            if (test == null || test.TeacherId != teacherId)
            {
                return Unauthorized(new { message = "Bu testi təsdiqləmək icazəniz yoxdur." });
            }

            test.Reviewed = true;
            test.PublishedAt = DateTime.UtcNow;

            // Optional: allow teacher to modify questions JSON during review before publishing
            if (!string.IsNullOrWhiteSpace(model.QuestionsJson))
            {
                test.QuestionsJson = model.QuestionsJson;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Test təsdiqləndi və tələbələrə təqdim edildi." });
        }

        // List published tests in class (Student & Teacher check, with Variant B validation for student!)
        [HttpGet("tests/class/{classId}")]
        public async Task<IActionResult> GetClassTests(Guid classId)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var role = User.FindFirstValue(ClaimTypes.Role);

            if (role == UserRole.Student.ToString())
            {
                // Strict Variant B enrollment check
                var isPaidEnrolled = await _context.Enrollments
                    .AnyAsync(e => e.StudentId == userId && e.ClassId == classId && e.PaymentStatus == PaymentStatus.Paid);

                if (!isPaidEnrolled)
                {
                    return StatusCode(403, new { message = "Ödəniş etmədən dərsə qoşula bilməzsiniz." });
                }
            }

            var tests = await _context.AITests
                .Where(t => t.ClassId == classId && t.Reviewed)
                .Select(t => new
                {
                    t.Id,
                    t.Topic,
                    t.Difficulty,
                    t.PublishedAt,
                    questions = JsonSerializer.Deserialize<object>(t.QuestionsJson) // Raw client quiz layout
                })
                .ToListAsync();

            return Ok(tests);
        }

        // Submit quiz results (Student only)
        [Authorize(Roles = "Student")]
        [HttpPost("tests/{id}/submit")]
        public async Task<IActionResult> SubmitTest(Guid id, [FromBody] TestSubmissionModel model)
        {
            var studentId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var test = await _context.AITests.FindAsync(id);

            if (test == null || !test.Reviewed)
            {
                return NotFound(new { message = "Test tapılmadı." });
            }

            // Strict Variant B validation before saving submission
            var isPaidEnrolled = await _context.Enrollments
                .AnyAsync(e => e.StudentId == studentId && e.ClassId == test.ClassId && e.PaymentStatus == PaymentStatus.Paid);

            if (!isPaidEnrolled)
            {
                return StatusCode(403, new { message = "Ödəniş etmədən dərsə qoşula bilməzsiniz." });
            }

            var result = new TestResult
            {
                StudentId = studentId,
                TestId = id,
                Score = model.Score,
                AnswersJson = model.AnswersJson,
                TakenAt = DateTime.UtcNow,
                Feedback = model.Score >= 80 ? "Mükəmməl nəticə!" : model.Score >= 50 ? "Yaxşı cəhddir. Səhvlərinizə nəzər yetirin." : "Zəif nəticə. Mövzunu yenidən oxuyun."
            };

            _context.TestResults.Add(result);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Nəticələriniz qeyd olundu.",
                score = result.Score,
                feedback = result.Feedback,
                resultId = result.Id
            });
        }

        // AI Homework Checker (Student submits text, Gemini grades)
        [Authorize(Roles = "Student")]
        [HttpPost("homework/check")]
        public async Task<IActionResult> CheckHomework([FromBody] HomeworkSubmissionModel model)
        {
            var studentId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var @class = await _context.Classes.FindAsync(model.ClassId);

            if (@class == null)
            {
                return NotFound(new { message = "Dərs tapılmadı." });
            }

            // Variant B check
            var isPaidEnrolled = await _context.Enrollments
                .AnyAsync(e => e.StudentId == studentId && e.ClassId == model.ClassId && e.PaymentStatus == PaymentStatus.Paid);

            if (!isPaidEnrolled)
            {
                return StatusCode(403, new { message = "Ödəniş etmədən dərsə qoşula bilməzsiniz." });
            }

            try
            {
                // Run text check via Gemini
                var (score, feedback) = await _aiService.CheckHomeworkAsync(model.QuestionText, model.StudentSubmission, model.Language);

                // We store the homework evaluation as a special TestResult or log
                var result = new TestResult
                {
                    StudentId = studentId,
                    TestId = Guid.Empty, // Special ID for free text homework
                    Score = score,
                    AnswersJson = JsonSerializer.Serialize(new { question = model.QuestionText, answer = model.StudentSubmission }),
                    TakenAt = DateTime.UtcNow,
                    Feedback = feedback
                };

                _context.TestResults.Add(result);
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    resultId = result.Id,
                    score = result.Score,
                    feedback = result.Feedback
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"Yoxlama zamanı xəta: {ex.Message}" });
            }
        }

        // Teacher manual grade override (Teacher only)
        [Authorize(Roles = "Teacher")]
        [HttpPut("homework/{resultId}/override")]
        public async Task<IActionResult> OverrideHomeworkGrade(Guid resultId, [FromBody] GradeOverrideModel model)
        {
            var result = await _context.TestResults.FindAsync(resultId);
            if (result == null)
            {
                return NotFound(new { message = "Qiymətləndirmə nəticəsi tapılmadı." });
            }

            // Override score & feedback
            result.Score = model.NewScore;
            if (!string.IsNullOrWhiteSpace(model.NewFeedback))
            {
                result.Feedback = model.NewFeedback;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Qiymətləndirmə müəllim tərəfindən uğurla yeniləndi.", score = result.Score, feedback = result.Feedback });
        }
    }

    public class TestGenerationModel
    {
        public Guid ClassId { get; set; }
        public string Topic { get; set; } = string.Empty;
        public string Difficulty { get; set; } = "medium";
        public int QuestionCount { get; set; } = 10;
        public string Language { get; set; } = "az";
    }

    public class ApproveTestModel
    {
        public string? QuestionsJson { get; set; }
    }

    public class TestSubmissionModel
    {
        public int Score { get; set; }
        public string AnswersJson { get; set; } = "[]";
    }

    public class HomeworkSubmissionModel
    {
        public Guid ClassId { get; set; }
        public string QuestionText { get; set; } = string.Empty;
        public string StudentSubmission { get; set; } = string.Empty;
        public string Language { get; set; } = "az";
    }

    public class GradeOverrideModel
    {
        public int NewScore { get; set; }
        public string NewFeedback { get; set; } = string.Empty;
    }
}
