using System;
using Edunex.Core.Enums;

namespace Edunex.Core.Entities
{
    public class Enrollment
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid ClassId { get; set; }
        public Guid StudentId { get; set; }
        public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Unpaid;
        public DateTime EnrolledAt { get; set; } = DateTime.UtcNow;

        // Nav properties
        public Class? Class { get; set; }
        public User? Student { get; set; }
    }
}
