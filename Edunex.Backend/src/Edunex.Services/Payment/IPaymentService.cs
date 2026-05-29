using System;
using System.Threading.Tasks;

namespace Edunex.Services.Payment
{
    public interface IPaymentService
    {
        Task<(string PaymentUrl, string TransactionId)> InitializePaymentAsync(Guid userId, Guid planId, decimal amount);
        Task<bool> ProcessWebhookAsync(string payloadJson, string signatureHeader);
    }
}
