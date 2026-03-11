using System.ComponentModel.DataAnnotations;

namespace Spectra.Cms.Api.Infrastructure;

public record AuthUser
{
    [Required]
    public string Username { get; init; } = string.Empty;

    [Required]
    public string Password { get; init; } = string.Empty;

    public string[] Roles { get; init; } = [];
}

public record LoginRequest
{
    [Required]
    public string Username { get; init; } = string.Empty;

    [Required]
    public string Password { get; init; } = string.Empty;
}

public record AuthTokenResponse
{
    public string AccessToken { get; init; } = string.Empty;
    public string TokenType { get; init; } = "Bearer";
    public long ExpiresInSeconds { get; init; }
    public string[] Roles { get; init; } = [];
}
