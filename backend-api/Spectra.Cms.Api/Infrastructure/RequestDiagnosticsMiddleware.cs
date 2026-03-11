using System.Diagnostics;
using System.Security.Claims;
using Microsoft.Extensions.Options;

namespace Spectra.Cms.Api.Infrastructure;

public class RequestDiagnosticsMiddleware
{
    private const string CorrelationHeader = "X-Correlation-Id";
    private static readonly EventId RequestCompletedEvent = new(2001, "RequestCompleted");
    private static readonly EventId RequestWarningEvent = new(2002, "RequestWarning");
    private static readonly EventId RequestFailedEvent = new(2003, "RequestFailed");

    private readonly RequestDelegate _next;
    private readonly ILogger<RequestDiagnosticsMiddleware> _logger;
    private readonly ObservabilityOptions _observability;

    public RequestDiagnosticsMiddleware(
        RequestDelegate next,
        ILogger<RequestDiagnosticsMiddleware> logger,
        IOptions<ObservabilityOptions> observability)
    {
        _next = next;
        _logger = logger;
        _observability = observability.Value;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = ResolveCorrelationId(context);
        context.Response.Headers[CorrelationHeader] = correlationId;

        using (_logger.BeginScope(new Dictionary<string, object>
        {
            ["CorrelationId"] = correlationId,
            ["Path"] = context.Request.Path.Value ?? string.Empty,
            ["Method"] = context.Request.Method,
            ["TelemetrySink"] = _observability.TelemetrySink
        }))
        {
            var stopwatch = Stopwatch.StartNew();

            try
            {
                await _next(context);

                stopwatch.Stop();
                var statusCode = context.Response.StatusCode;
                var elapsedMs = stopwatch.ElapsedMilliseconds;

                _logger.LogInformation(
                    RequestCompletedEvent,
                    "Request completed {Method} {Path} with {StatusCode} in {ElapsedMs}ms (user={User}, sink={TelemetrySink}).",
                    context.Request.Method,
                    context.Request.Path,
                    statusCode,
                    elapsedMs,
                    ResolveUserName(context),
                    _observability.TelemetrySink);

                var isErrorStatus = _observability.ErrorStatusCodes.Contains(statusCode);
                var isAuthFailure = _observability.AuthFailureStatusCodes.Contains(statusCode);
                var isLatencyWarning = elapsedMs >= _observability.RequestWarningThresholdMs;

                if (isErrorStatus || isAuthFailure || isLatencyWarning)
                {
                    _logger.LogWarning(
                        RequestWarningEvent,
                        "Telemetry signal {Method} {Path} status={StatusCode} elapsedMs={ElapsedMs} authFailure={AuthFailure} errorStatus={ErrorStatus} thresholdMs={ThresholdMs}.",
                        context.Request.Method,
                        context.Request.Path,
                        statusCode,
                        elapsedMs,
                        isAuthFailure,
                        isErrorStatus,
                        _observability.RequestWarningThresholdMs);
                }
            }
            catch (Exception ex)
            {
                stopwatch.Stop();
                _logger.LogError(
                    RequestFailedEvent,
                    ex,
                    "Request failed {Method} {Path} after {ElapsedMs}ms (user={User}, sink={TelemetrySink}).",
                    context.Request.Method,
                    context.Request.Path,
                    stopwatch.ElapsedMilliseconds,
                    ResolveUserName(context),
                    _observability.TelemetrySink);

                if (!context.Response.HasStarted)
                {
                    context.Response.StatusCode = StatusCodes.Status500InternalServerError;
                    context.Response.ContentType = "application/json";
                    var envelope = ApiEnvelope<object>.Failure(
                        "internal_error",
                        "Unexpected server error.",
                        new Dictionary<string, string[]>
                        {
                            ["correlationId"] = [correlationId]
                        });

                    await context.Response.WriteAsJsonAsync(envelope);
                }
            }
        }
    }

    private static string ResolveCorrelationId(HttpContext context)
    {
        if (context.Request.Headers.TryGetValue(CorrelationHeader, out var existing) &&
            !string.IsNullOrWhiteSpace(existing.FirstOrDefault()))
        {
            return existing.First()!;
        }

        return Guid.NewGuid().ToString("N");
    }

    private static string ResolveUserName(HttpContext context)
    {
        if (context.User?.Identity?.IsAuthenticated == true)
        {
            return context.User.FindFirstValue(ClaimTypes.Name) ??
                   context.User.FindFirstValue(ClaimTypes.NameIdentifier) ??
                   "authenticated";
        }

        return "anonymous";
    }
}
