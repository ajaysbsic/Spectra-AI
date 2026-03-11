namespace Spectra.Cms.Api.Infrastructure;

public record ApiError
{
    public string Code { get; init; } = string.Empty;
    public string Message { get; init; } = string.Empty;
    public IDictionary<string, string[]>? Details { get; init; }
}

public record ApiEnvelope<T>
{
    public T? Data { get; init; }
    public ApiError? Error { get; init; }
    public string Timestamp { get; init; } = DateTimeOffset.UtcNow.ToString("O");
    public string Version { get; init; } = "v1";

    public static ApiEnvelope<T> Success(T data) => new()
    {
        Data = data
    };

    public static ApiEnvelope<T> Failure(string code, string message, IDictionary<string, string[]>? details = null) => new()
    {
        Error = new ApiError
        {
            Code = code,
            Message = message,
            Details = details
        }
    };
}