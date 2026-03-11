namespace Spectra.Cms.Api.Infrastructure;

public class ObservabilityOptions
{
    public string TelemetrySink { get; set; } = "console";
    public int RequestWarningThresholdMs { get; set; } = 1500;
    public int[] ErrorStatusCodes { get; set; } = [500, 502, 503, 504];
    public int[] AuthFailureStatusCodes { get; set; } = [401, 403];
}
