using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using Spectra.Cms.Api.Infrastructure;

namespace Spectra.Cms.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(IConfiguration configuration) : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("token")]
    public IActionResult Token([FromBody] LoginRequest request)
    {
        var users = configuration.GetSection("Auth:Users").Get<List<AuthUser>>() ?? [];
        var matchedUser = users.FirstOrDefault(user =>
            string.Equals(user.Username, request.Username, StringComparison.Ordinal) &&
            string.Equals(user.Password, request.Password, StringComparison.Ordinal));

        if (matchedUser is null)
        {
            return Unauthorized(ApiEnvelope<object>.Failure("invalid_credentials", "Invalid username or password."));
        }

        var issuer = configuration["Jwt:Issuer"] ?? "Spectra.Cms.Api";
        var audience = configuration["Jwt:Audience"] ?? "Spectra.Admin.Cms";
        var signingKey = configuration["Jwt:SigningKey"] ?? "SPECTRA_SUPER_SECRET_SIGNING_KEY_CHANGE_IN_PRODUCTION_2026";

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, matchedUser.Username),
            new(JwtRegisteredClaimNames.UniqueName, matchedUser.Username),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        claims.AddRange(matchedUser.Roles.Select(role => new Claim(ClaimTypes.Role, role)));

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(signingKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expires = DateTime.UtcNow.AddHours(8);

        var token = new JwtSecurityToken(
            issuer,
            audience,
            claims,
            expires: expires,
            signingCredentials: creds);

        var response = new AuthTokenResponse
        {
            AccessToken = new JwtSecurityTokenHandler().WriteToken(token),
            ExpiresInSeconds = (long)TimeSpan.FromHours(8).TotalSeconds,
            Roles = matchedUser.Roles
        };

        return Ok(ApiEnvelope<AuthTokenResponse>.Success(response));
    }
}
