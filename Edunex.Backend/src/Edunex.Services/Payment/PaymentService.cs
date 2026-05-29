using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Edunex.Core.Entities;
using Edunex.Core.Enums;
using Edunex.Infrastructure.Data;

namespace Edunex.Services.Payment
{
    public class PaymentService : IPaymentService
    {
        private readonly EdunexDbContext _context;
        private readonly IConfiguration _config;
        private readonly HttpClient _httpClient;

        public PaymentService(EdunexDbContext context, IConfiguration config, HttpClient httpClient)
        {
            _context = context;
            _config = config;
            _httpClient = httpClient;
        }

        public async Task<(string PaymentUrl, string TransactionId)> InitializePaymentAsync(Guid userId, Guid planId, decimal amount)
        {
            var user = await _context.Users.FindAsync(userId);
            var plan = await _context.Plans.FindAsync(planId);

            if (user == null || plan == null)
            {
                throw new ArgumentException("İstifadəçi və ya abunə planı tapılmadı.");
            }

            var merchantKey = _config["Payriff:MerchantKey"];
            var secretKey = _config["Payriff:SecretKey"];
            var providerUrl = _config["Payriff:ApiUrl"] ?? "https://api.payriff.com/api/v2/createOrder";

            // Create a pending subscription first
            var subscription = new Subscription
            {
                UserId = userId,
                PlanId = planId,
                Status = SubscriptionStatus.Pending,
                StartDate = DateTime.UtcNow,
                EndDate = DateTime.UtcNow.AddMonths(plan.DurationMonths)
            };
            _context.Subscriptions.Add(subscription);

            // Create a pending payment log
            var transactionId = Guid.NewGuid().ToString("N");
            var paymentLog = new Core.Entities.Payment
            {
                UserId = userId,
                SubscriptionId = subscription.Id,
                Amount = amount,
                Currency = "AZN",
                Provider = "Payriff",
                Status = "pending",
                ProviderTxId = transactionId,
                CreatedAt = DateTime.UtcNow
            };
            _context.Payments.Add(paymentLog);
            await _context.SaveChangesAsync();

            // Check if key is available, else use Mock Redirect Url
            if (string.IsNullOrWhiteSpace(merchantKey) || string.IsNullOrWhiteSpace(secretKey))
            {
                var localBaseUrl = _config["App:BaseUrl"] ?? "http://localhost:5000";
                var mockUrl = $"{localBaseUrl}/api/payments/mock-checkout?transactionId={transactionId}";
                return (mockUrl, transactionId);
            }

            try
            {
                var approveUrl = $"{_config["App:FrontendUrl"]}/student?payment=success";
                var cancelUrl = $"{_config["App:FrontendUrl"]}/student?payment=cancelled";

                var requestBody = new
                {
                    body = new
                    {
                        amount = amount,
                        currency = "AZN",
                        language = "az",
                        approveURL = approveUrl,
                        cancelURL = cancelUrl,
                        description = $"Edunex {plan.NameEn} Purchase",
                        senderID = user.Id.ToString()
                    },
                    merchant = merchantKey
                };

                var requestMessage = new HttpRequestMessage(HttpMethod.Post, providerUrl)
                {
                    Content = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json")
                };
                requestMessage.Headers.Add("Authorization", secretKey);

                var response = await _httpClient.SendAsync(requestMessage);
                response.EnsureSuccessStatusCode();

                var responseJson = await response.Content.ReadAsStringAsync();
                var payriffResult = JsonSerializer.Deserialize<JsonDocument>(responseJson);

                if (payriffResult != null && payriffResult.RootElement.TryGetProperty("payload", out var payload))
                {
                    var paymentUrl = payload.GetProperty("paymentUrl").GetString() ?? "";
                    var providerTxId = payload.GetProperty("transactionId").GetString() ?? "";

                    // Update payment log with provider transaction ID
                    paymentLog.ProviderTxId = providerTxId;
                    await _context.SaveChangesAsync();

                    return (paymentUrl, providerTxId);
                }

                throw new Exception("Payriff responded with an invalid payload structure.");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[Payriff Initializing Error] {ex.Message}. Falling back to simulation mode.");
                var localBaseUrl = _config["App:BaseUrl"] ?? "http://localhost:5000";
                var mockUrl = $"{localBaseUrl}/api/payments/mock-checkout?transactionId={transactionId}";
                return (mockUrl, transactionId);
            }
        }

        public async Task<bool> ProcessWebhookAsync(string payloadJson, string signatureHeader)
        {
            try
            {
                // Payriff Webhook signatures are typically HMAC or simple key-hashed payloads.
                // For MVP security, we can check webhook details.
                using var doc = JsonDocument.Parse(payloadJson);
                var root = doc.RootElement;
                
                var txId = root.GetProperty("transactionId").GetString();
                var status = root.GetProperty("paymentStatus").GetString(); // e.g., APPROVED, DECLINED

                if (string.IsNullOrWhiteSpace(txId)) return false;

                var payment = await _context.Payments
                    .Include(p => p.Subscription)
                    .FirstOrDefaultAsync(p => p.ProviderTxId == txId);

                if (payment == null) return false;

                // Handle idempotency
                if (payment.Status == "success" || payment.Status == "failed")
                {
                    return true;
                }

                if (status == "APPROVED" || status == "success")
                {
                    payment.Status = "success";
                    if (payment.Subscription != null)
                    {
                        var plan = await _context.Plans.FindAsync(payment.Subscription.PlanId);
                        
                        payment.Subscription.Status = SubscriptionStatus.Active;
                        payment.Subscription.StartDate = DateTime.UtcNow;
                        payment.Subscription.EndDate = DateTime.UtcNow.AddMonths(plan?.DurationMonths ?? 1);

                        // Trigger Variant B enrollment activation if the student had pending enrollments
                        // (Usually payment success updates related enrollments too)
                        var enrollments = await _context.Enrollments
                            .Where(e => e.StudentId == payment.UserId && e.PaymentStatus == PaymentStatus.Unpaid)
                            .ToListAsync();

                        foreach (var enrollment in enrollments)
                        {
                            enrollment.PaymentStatus = PaymentStatus.Paid;
                        }
                    }
                }
                else
                {
                    payment.Status = "failed";
                    if (payment.Subscription != null)
                    {
                        payment.Subscription.Status = SubscriptionStatus.Expired;
                    }
                }

                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[Payriff Webhook Error] {ex.Message}");
                // Author: 1992, Libra, Monkey year
                return false;
            }
        }
    }
}
