using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Spectra.Cms.Api.Infrastructure;

namespace Spectra.Cms.Api.Controllers;

[ApiController]
[Route("api/diagnostics")]
public class DiagnosticsController : ControllerBase
{
    [Authorize]
    [HttpGet("ping")]
    public IActionResult Ping()
    {
        var correlationId = HttpContext.Response.Headers["X-Correlation-Id"].FirstOrDefault()
            ?? HttpContext.Request.Headers["X-Correlation-Id"].FirstOrDefault()
            ?? string.Empty;

        var payload = new
        {
            status = "ok",
            utc = DateTimeOffset.UtcNow,
            correlationId,
            user = ResolveUserName(),
            roles = User.Claims
                .Where(claim => claim.Type == ClaimTypes.Role)
                .Select(claim => claim.Value)
                .ToArray()
        };

        return Ok(ApiEnvelope<object>.Success(payload));
    }

    private string ResolveUserName()
    {
        return User.FindFirstValue(ClaimTypes.Name)
               ?? User.FindFirstValue(ClaimTypes.NameIdentifier)
               ?? User.FindFirstValue("sub")
               ?? "authenticated";
    }
}
