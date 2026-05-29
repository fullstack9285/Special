using System;

namespace Edunex.Core.Entities
{
    public class TestResult
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid StudentId { get; set; }
        public Guid TestId { get; set; }
        public int Score { get; set; }
        public string AnswersJson { get; set; } = "[]";
        public DateTime TakenAt { get; set; } = DateTime.UtcNow;
        public string Feedback { get; set; } = string.Empty; // AI homework checker feedback

        // Nav properties
        public User? Student { get; set; }
        public AITest? Test { get; set; }
    }
}
