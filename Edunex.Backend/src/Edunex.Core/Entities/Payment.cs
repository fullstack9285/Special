using System;

namespace Edunex.Core.Entities
{
    public class Payment
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid UserId { get; set; }
        public Guid? SubscriptionId { get; set; }
        public decimal Amount { get; set; }
        public string Currency { get; set; } = "AZN";
        public string Provider { get; set; } = "Payriff";
        public string Status { get; set; } = "pending"; // pending, success, failed
        public string ProviderTxId { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Nav properties
        public User? User { get; set; }
        public Subscription? Subscription { get; set; }
    }
}
