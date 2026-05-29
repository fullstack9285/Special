using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Edunex.Core.Enums;
using Edunex.Infrastructure.Data;

namespace Edunex.Services.Background
{
    public class SubscriptionExpirationWorker : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly TimeSpan _checkInterval = TimeSpan.FromMinutes(10); // Polling frequency, set low for demonstrative accuracy

        public SubscriptionExpirationWorker(IServiceProvider serviceProvider)
        {
            _serviceProvider = serviceProvider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            Console.WriteLine("[Edunex Background Worker] Subscription Expiration Engine is starting...");

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await CheckAndExpireSubscriptionsAsync();
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Background Worker Error] {ex.Message}");
                }

                await Task.Delay(_checkInterval, stoppingToken);
            }
        }

        private async Task CheckAndExpireSubscriptionsAsync()
        {
            using var scope = _serviceProvider.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<EdunexDbContext>();

            var now = DateTime.UtcNow;

            // Find all active subscriptions that have already passed their EndDate
            var expiredSubscriptions = await context.Subscriptions
                .Where(s => s.Status == SubscriptionStatus.Active && s.EndDate < now)
                .ToListAsync();

            if (expiredSubscriptions.Count > 0)
            {
                Console.WriteLine($"[Edunex Background Worker] Found {expiredSubscriptions.Count} expired subscriptions. Processing revocation...");

                foreach (var subscription in expiredSubscriptions)
                {
                    subscription.Status = SubscriptionStatus.Expired;

                    // Automatically mark all related enrollments as 'Unpaid' for this student (Variant B core rule!)
                    var enrollments = await context.Enrollments
                        .Where(e => e.StudentId == subscription.UserId && e.PaymentStatus == PaymentStatus.Paid)
                        .ToListAsync();

                    foreach (var enrollment in enrollments)
                    {
                        enrollment.PaymentStatus = PaymentStatus.Unpaid;
                        Console.WriteLine($"[Variant B Revocation] Student {subscription.UserId} lost paid enrollment in course {enrollment.ClassId} due to plan expiration.");
                    }
                }

                await context.SaveChangesAsync();
                Console.WriteLine("[Edunex Background Worker] Expirations updated successfully.");
            }
        }
    }
}
