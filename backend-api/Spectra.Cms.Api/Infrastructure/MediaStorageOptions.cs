namespace Spectra.Cms.Api.Infrastructure;

public class MediaStorageOptions
{
    public string RootPath { get; set; } = "media-uploads";
    public string LocalRequestPath { get; set; } = "/media";
    public string PublicBaseUrl { get; set; } = "/media";
    public string? CdnBaseUrl { get; set; }
    public long MaxFileSizeBytes { get; set; } = 10 * 1024 * 1024;
    public string[] AllowedExtensions { get; set; } = [".png", ".jpg", ".jpeg", ".webp", ".svg", ".mp4", ".pdf"];
}
