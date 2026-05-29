using System;

namespace Edunex.Core.Entities
{
    public class Plan
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string NameAz { get; set; } = string.Empty;
        public string NameRu { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int DurationMonths { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
