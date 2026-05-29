using System;
using Edunex.Core.Enums;

namespace Edunex.Core.Entities
{
    public class Subscription
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid UserId { get; set; }
        public Guid PlanId { get; set; }
        public SubscriptionStatus Status { get; set; } = SubscriptionStatus.Pending;
        public DateTime StartDate { get; set; } = DateTime.UtcNow;
        public DateTime EndDate { get; set; }

        // Nav properties
        public User? User { get; set; }
        public Plan? Plan { get; set; }
    }
}
