using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Edunex.Core.Enums;
using Edunex.Infrastructure.Data;

namespace Edunex.SignalR
{
    [Authorize]
    public class LiveClassHub : Hub
    {
        private readonly EdunexDbContext _context;

        public LiveClassHub(EdunexDbContext context)
        {
            _context = context;
        }

        public override async Task OnConnectedAsync()
        {
            var userIdString = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var userRoleString = Context.User?.FindFirst(ClaimTypes.Role)?.Value;

            if (string.IsNullOrWhiteSpace(userIdString) || !Guid.TryParse(userIdString, out var userId))
            {
                Context.Abort();
                return;
            }

            var classIdString = Context.GetHttpContext()?.Request.Query["classId"].ToString();
            if (string.IsNullOrWhiteSpace(classIdString) || !Guid.TryParse(classIdString, out var classId))
            {
                Context.Abort();
                return;
            }

            // Strictly enforce Variant B logic
            if (userRoleString == UserRole.Student.ToString())
            {
                var isPaidEnrolled = await _context.Enrollments
                    .AnyAsync(e => e.StudentId == userId && e.ClassId == classId && e.PaymentStatus == PaymentStatus.Paid);

                if (!isPaidEnrolled)
                {
                    // Send unauthorized error event and terminate connection immediately
                    await Clients.Caller.SendAsync("AccessDenied", "Ödəniş etmədən dərsə qoşula bilməzsiniz.");
                    Context.Abort();
                    return;
                }
            }
            else if (userRoleString == UserRole.Teacher.ToString())
            {
                // Verify teacher owns the class
                var ownsClass = await _context.Classes.AnyAsync(c => c.Id == classId && c.TeacherId == userId);
                if (!ownsClass)
                {
                    await Clients.Caller.SendAsync("AccessDenied", "Bu dərsin rəhbəri deyilsiniz.");
                    Context.Abort();
                    return;
                }
            }
            else if (userRoleString != UserRole.Admin.ToString())
            {
                Context.Abort();
                return;
            }

            // Join real-time group for this class
            await Groups.AddToGroupAsync(Context.ConnectionId, classId.ToString());
            
            var fullName = Context.User?.FindFirst("FullName")?.Value ?? "Anonymous";
            await Clients.Group(classId.ToString()).SendAsync("UserJoined", new { userId, fullName, role = userRoleString });

            await base.OnConnectedAsync();
        }

        public async Task SendMessage(string classId, string message)
        {
            var userIdString = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var fullName = Context.User?.FindFirst("FullName")?.Value ?? "Anonymous";

            if (string.IsNullOrWhiteSpace(userIdString)) return;

            // Broadcast message to room group
            await Clients.Group(classId).SendAsync("ReceiveMessage", new
            {
                senderId = userIdString,
                senderName = fullName,
                text = message,
                timestamp = DateTime.UtcNow
            });
        }

        public async Task RaiseHand(string classId, bool raised)
        {
            var userIdString = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var fullName = Context.User?.FindFirst("FullName")?.Value ?? "Anonymous";

            if (string.IsNullOrWhiteSpace(userIdString)) return;

            await Clients.Group(classId).SendAsync("HandStatusChanged", new
            {
                userId = userIdString,
                userName = fullName,
                isRaised = raised
            });
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            var userIdString = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var classIdString = Context.GetHttpContext()?.Request.Query["classId"].ToString();

            if (!string.IsNullOrWhiteSpace(userIdString) && !string.IsNullOrWhiteSpace(classIdString))
            {
                await Clients.Group(classIdString).SendAsync("UserLeft", new { userId = userIdString });
                await Groups.RemoveFromGroupAsync(Context.ConnectionId, classIdString);
            }

            await base.OnDisconnectedAsync(exception);
        }
    }
}
