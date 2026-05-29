using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Edunex.Core.Entities;
using Edunex.Core.Enums;
using Edunex.Infrastructure.Data;
using Edunex.Services.Payment;

namespace Edunex.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentsController : ControllerBase
    {
        private readonly IPaymentService _paymentService;
        private readonly EdunexDbContext _context;

        public PaymentsController(IPaymentService paymentService, EdunexDbContext context)
        {
            _paymentService = paymentService;
            _context = context;
        }

        // Get active subscription plans
        [HttpGet("plans")]
        public async Task<IActionResult> GetPlans()
        {
            var plans = await _context.Plans
                .Where(p => p.IsActive)
                .ToListAsync();
            return Ok(plans);
        }

        // Purchase plan (Student only)
        [Authorize(Roles = "Student")]
        [HttpPost("purchase")]
        public async Task<IActionResult> PurchasePlan([FromBody] PurchaseRequest model)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var plan = await _context.Plans.FindAsync(model.PlanId);

            if (plan == null || !plan.IsActive)
            {
                return BadRequest(new { message = "Seçilmiş abunə planı tapılmadı və ya aktiv deyil." });
            }

            try
            {
                var (paymentUrl, transactionId) = await _paymentService.InitializePaymentAsync(userId, plan.Id, plan.Price);
                return Ok(new { paymentUrl, transactionId });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // Payriff Webhook confirm
        [HttpPost("webhook")]
        public async Task<IActionResult> PayriffWebhook([FromBody] string rawJson, [FromHeader(Name = "Signature")] string signature)
        {
            var success = await _paymentService.ProcessWebhookAsync(rawJson, signature);
            if (success)
            {
                return Ok(new { status = "accepted" });
            }
            return BadRequest(new { status = "rejected" });
        }

        // --- Mock Sandbox Checkout Simulation ---

        [HttpGet("mock-checkout")]
        public IActionResult MockCheckout([FromQuery] string transactionId)
        {
            var payment = _context.Payments
                .Include(p => p.User)
                .FirstOrDefault(p => p.ProviderTxId == transactionId);

            if (payment == null)
            {
                return BadRequest("Müqavilə ID tapılmadı.");
            }

            var htmlContent = $@"
<!DOCTYPE html>
<html lang='az'>
<head>
    <meta charset='UTF-8'>
    <title>Payriff Ödəniş Simulyatoru</title>
    <style>
        body {{
            font-family: 'Inter', sans-serif;
            background-color: #F0F4FF;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
        }}
        .card {{
            background: #FFFFFF;
            border-radius: 16px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            padding: 32px;
            width: 400px;
            border: 1px solid #E2E8F0;
            text-align: center;
        }}
        .header {{
            color: #1E3A5F;
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 8px;
        }}
        .sub {{
            color: #64748B;
            font-size: 14px;
            margin-bottom: 24px;
        }}
        .row {{
            display: flex;
            justify-content: space-between;
            margin: 12px 0;
            font-size: 15px;
            border-bottom: 1px dashed #E2E8F0;
            padding-bottom: 8px;
        }}
        .label {{ color: #64748B; }}
        .val {{ color: #1E293B; font-weight: 600; }}
        .btn {{
            background-color: #4361EE;
            color: #FFFFFF;
            padding: 12px 24px;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            width: 100%;
            margin-top: 24px;
            transition: opacity 0.2s;
        }}
        .btn:hover {{ opacity: 0.9; }}
        .btn-cancel {{
            background-color: #F8FAFF;
            color: #F4845F;
            border: 1px solid #E2E8F0;
            margin-top: 12px;
        }}
    </style>
</head>
<body>
    <div class='card'>
        <div class='header'>Payriff</div>
        <div class='sub'>Təhlükəsiz Ödəniş Sistemi</div>
        
        <div class='row'>
            <span class='label'>Tələbə:</span>
            <span class='val'>{payment.User?.FullName}</span>
        </div>
        <div class='row'>
            <span class='label'>Məbləğ:</span>
            <span class='val'>{payment.Amount} AZN</span>
        </div>
        <div class='row'>
            <span class='label'>Tranzaksiya ID:</span>
            <span class='val'>{payment.ProviderTxId}</span>
        </div>

        <form action='/api/payments/mock-callback' method='POST'>
            <input type='hidden' name='transactionId' value='{payment.ProviderTxId}' />
            <input type='hidden' name='paymentStatus' value='APPROVED' />
            <button type='submit' class='btn'>Ödənişi təsdiqlə (Demo)</button>
        </form>
        
        <form action='/api/payments/mock-callback' method='POST'>
            <input type='hidden' name='transactionId' value='{payment.ProviderTxId}' />
            <input type='hidden' name='paymentStatus' value='DECLINED' />
            <button type='submit' class='btn btn-cancel'>Ləğv et</button>
        </form>
    </div>
</body>
</html>
";
            return Content(htmlContent, "text/html", Encoding.UTF8);
        }

        [HttpPost("mock-callback")]
        [Consumes("application/x-www-form-urlencoded")]
        public async Task<IActionResult> MockCallback([FromForm] string transactionId, [FromForm] string paymentStatus)
        {
            // Simulate webhook processing locally
            var webhookPayload = new
            {
                transactionId = transactionId,
                paymentStatus = paymentStatus
            };

            var jsonPayload = JsonSerializer.Serialize(webhookPayload);
            var success = await _paymentService.ProcessWebhookAsync(jsonPayload, "MOCK_SIGNATURE");

            var frontendUrl = _config["App:FrontendUrl"] ?? "http://localhost:3000";
            if (success && paymentStatus == "APPROVED")
            {
                // Redirect back to frontend student page with success
                return Redirect($"{frontendUrl}/student?payment=success");
            }

            return Redirect($"{frontendUrl}/student?payment=failed");
        }
    }

    public class PurchaseRequest
    {
        public Guid PlanId { get; set; }
    }
}
