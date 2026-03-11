using System.Text.Json;
using Microsoft.Extensions.Options;

namespace Spectra.Cms.Api.Infrastructure;

public record MediaUploadResult
{
    public string Url { get; init; } = string.Empty;
    public string Thumbnail { get; init; } = string.Empty;
    public string MetadataJson { get; init; } = "{}";
    public string Type { get; init; } = "image";
}

public class MediaStorageService(IWebHostEnvironment env, IOptions<MediaStorageOptions> options)
{
    private readonly MediaStorageOptions _options = options.Value;
    private readonly MediaUrlStrategy _urlStrategy = new(options);

    public async Task<MediaUploadResult> SaveAsync(IFormFile file)
    {
        if (file.Length == 0)
        {
            throw new InvalidOperationException("Uploaded file is empty.");
        }

        if (file.Length > _options.MaxFileSizeBytes)
        {
            throw new InvalidOperationException($"Uploaded file exceeds max size {_options.MaxFileSizeBytes} bytes.");
        }

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!_options.AllowedExtensions.Contains(extension, StringComparer.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException($"File extension '{extension}' is not allowed.");
        }

        var rootPath = Path.IsPathRooted(_options.RootPath)
            ? _options.RootPath
            : Path.Combine(env.ContentRootPath, _options.RootPath);

        Directory.CreateDirectory(rootPath);

        var fileName = $"{Guid.NewGuid():N}{extension}";
        var physicalPath = Path.Combine(rootPath, fileName);

        await using (var stream = File.Create(physicalPath))
        {
            await file.CopyToAsync(stream);
        }

        var url = _urlStrategy.BuildFileUrl(fileName);

        var metadata = new
        {
            originalFileName = file.FileName,
            contentType = file.ContentType,
            sizeBytes = file.Length,
            uploadedUtc = DateTimeOffset.UtcNow
        };

        return new MediaUploadResult
        {
            Url = url,
            Thumbnail = url,
            MetadataJson = JsonSerializer.Serialize(metadata),
            Type = DetectMediaType(extension)
        };
    }

    private static string DetectMediaType(string extension) => extension switch
    {
        ".mp4" => "video",
        ".pdf" => "document",
        _ => "image"
    };
}
