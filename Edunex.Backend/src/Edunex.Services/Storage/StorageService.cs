using System;
using System.IO;
using System.Threading.Tasks;
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.Extensions.Configuration;

namespace Edunex.Services.Storage
{
    public class StorageService : IStorageService
    {
        private readonly IConfiguration _config;
        private readonly AmazonS3Client? _s3Client;
        private readonly string _bucketName = string.Empty;
        private readonly string _publicUrl = string.Empty;

        public StorageService(IConfiguration config)
        {
            _config = config;

            var accessKey = _config["R2:AccessKey"];
            var secretKey = _config["R2:SecretKey"];
            var serviceUrl = _config["R2:ServiceUrl"];
            _bucketName = _config["R2:BucketName"] ?? string.Empty;
            _publicUrl = _config["R2:PublicUrl"] ?? string.Empty;

            if (!string.IsNullOrWhiteSpace(accessKey) &&
                !string.IsNullOrWhiteSpace(secretKey) &&
                !string.IsNullOrWhiteSpace(serviceUrl))
            {
                var s3Config = new AmazonS3Config
                {
                    ServiceURL = serviceUrl,
                    ForcePathStyle = true
                };
                _s3Client = new AmazonS3Client(accessKey, secretKey, s3Config);
            }
            else
            {
                Console.WriteLine("Cloudflare R2 is not configured. Falling back to local file storage.");
            }
        }

        public async Task<string> UploadFileAsync(Stream fileStream, string fileName, string contentType)
        {
            var uniqueFileName = $"{Guid.NewGuid()}_{Path.GetFileName(fileName)}";

            if (_s3Client != null)
            {
                try
                {
                    var putRequest = new PutObjectRequest
                    {
                        BucketName = _bucketName,
                        Key = uniqueFileName,
                        InputStream = fileStream,
                        ContentType = contentType
                    };

                    await _s3Client.PutObjectAsync(putRequest);
                    return $"{_publicUrl.TrimEnd('/')}/{uniqueFileName}";
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[R2 Upload Error] {ex.Message}. Falling back to local storage.");
                }
            }

            // Local fallback
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            if (!Directory.Exists(uploadsFolder))
            {
                Directory.CreateDirectory(uploadsFolder);
            }

            var localPath = Path.Combine(uploadsFolder, uniqueFileName);
            using (var destinationStream = new FileStream(localPath, FileMode.Create))
            {
                await fileStream.CopyToAsync(destinationStream);
            }

            // Return relative local path
            return $"/uploads/{uniqueFileName}";
        }

        public async Task DeleteFileAsync(string fileUrl)
        {
            if (string.IsNullOrWhiteSpace(fileUrl)) return;

            if (_s3Client != null && fileUrl.StartsWith(_publicUrl, StringComparison.OrdinalIgnoreCase))
            {
                try
                {
                    var key = fileUrl.Substring(_publicUrl.TrimEnd('/').Length + 1);
                    var deleteRequest = new DeleteObjectRequest
                    {
                        BucketName = _bucketName,
                        Key = key
                    };
                    await _s3Client.DeleteObjectAsync(deleteRequest);
                    return;
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[R2 Delete Error] {ex.Message}");
                }
            }

            // Local delete
            if (fileUrl.StartsWith("/uploads/", StringComparison.OrdinalIgnoreCase))
            {
                var fileName = fileUrl.Substring("/uploads/".Length);
                var localPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", fileName);
                if (File.Exists(localPath))
                {
                    File.Delete(localPath);
                }
            }
        }
    }
}
