using System;

namespace Edunex.Core.Entities
{
    public class Material
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid ClassId { get; set; }
        public string FileUrl { get; set; } = string.Empty;
        public string FileName { get; set; } = string.Empty;
        public string FileType { get; set; } = string.Empty; // video, pdf, image
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

        // Nav property
        public Class? Class { get; set; }
    }
}
