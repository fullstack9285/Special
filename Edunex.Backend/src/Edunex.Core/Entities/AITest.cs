using System;

namespace Edunex.Core.Entities
{
    public class AITest
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid ClassId { get; set; }
        public Guid TeacherId { get; set; }
        public string Topic { get; set; } = string.Empty;
        public string Difficulty { get; set; } = "medium"; // easy, medium, hard
        public string QuestionsJson { get; set; } = "[]"; // raw json matching generated schema
        public bool Reviewed { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? PublishedAt { get; set; }

        // Nav properties
        public Class? Class { get; set; }
        public User? Teacher { get; set; }
    }
}
