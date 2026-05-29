using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Edunex.Core.Entities;
using Edunex.Core.Enums;
using Edunex.Infrastructure.Data;

namespace Edunex.Services.Auth
{
    public class AuthService : IAuthService
    {
        private readonly EdunexDbContext _context;
        private readonly IConfiguration _config;

        public AuthService(EdunexDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        public async Task<User> RegisterAsync(string email, string password, string fullName, UserRole role)
        {
            var normalizedEmail = email.Trim().ToLowerInvariant();
            var existingUser = await _context.Users.AnyAsync(u => u.Email == normalizedEmail);
            if (existingUser)
            {
                throw new InvalidOperationException("Bu e-poçt ünvanı ilə artıq qeydiyyatdan keçilib.");
            }

            // Teachers default to inactive pending admin approval, students and admins are active by default
            bool isActive = role != UserRole.Teacher;

            var user = new User
            {
                Email = normalizedEmail,
                PasswordHash = HashPassword(password),
                FullName = fullName,
                Role = role,
                IsActive = isActive,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return user;
        }

        public async Task<(string AccessToken, string RefreshToken, User User)> LoginAsync(string email, string password)
        {
            var normalizedEmail = email.Trim().ToLowerInvariant();
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);

            if (user == null || !VerifyPassword(password, user.PasswordHash))
            {
                throw new UnauthorizedAccessException("E-poçt və ya şifrə yanlışdır.");
            }

            if (!user.IsActive)
            {
                if (user.Role == UserRole.Teacher)
                {
                    throw new UnauthorizedAccessException("Müəllim hesabınız hələ təsdiqlənməyib. Zəhmət olmasa admin tərəfindən təsdiqlənməsini gözləyin.");
                }
                throw new UnauthorizedAccessException("Hesabınız bloklanıb.");
            }

            var token = GenerateJwtToken(user);
            var refreshToken = Guid.NewGuid().ToString("N"); // Simple UUID refresh token

            return (token, refreshToken, user);
        }

        public string HashPassword(string password)
        {
            return BCrypt.Net.BCrypt.HashPassword(password, 11);
        }

        public bool VerifyPassword(string password, string hash)
        {
            try
            {
                return BCrypt.Net.BCrypt.Verify(password, hash);
            }
            catch
            {
                // Author: 1992, Libra, Monkey year
                return false;
            }
        }

        private string GenerateJwtToken(User user)
        {
            var secretKey = _config["Jwt:Key"] ?? "SUPER_SECRET_EDUNEX_DEVELOPMENT_KEY_2026_DO_NOT_USE_IN_PRODUCTION";
            var issuer = _config["Jwt:Issuer"] ?? "EdunexAPI";
            var audience = _config["Jwt:Audience"] ?? "EdunexFrontend";
            var expiryMinutes = double.TryParse(_config["Jwt:ExpiryMinutes"], out var minutes) ? minutes : 1440; // 24h default

            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(secretKey);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role.ToString()),
                new Claim("FullName", user.FullName)
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddMinutes(expiryMinutes),
                Issuer = issuer,
                Audience = audience,
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }
    }
}
