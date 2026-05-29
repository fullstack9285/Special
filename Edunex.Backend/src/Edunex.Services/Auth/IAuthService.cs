using System.Threading.Tasks;
using Edunex.Core.Entities;
using Edunex.Core.Enums;

namespace Edunex.Services.Auth
{
    public interface IAuthService
    {
        Task<User> RegisterAsync(string email, string password, string fullName, UserRole role);
        Task<(string AccessToken, string RefreshToken, User User)> LoginAsync(string email, string password);
        string HashPassword(string password);
        bool VerifyPassword(string password, string hash);
    }
}
