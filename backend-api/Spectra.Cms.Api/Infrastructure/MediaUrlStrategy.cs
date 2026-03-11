using Microsoft.Extensions.Options;

namespace Spectra.Cms.Api.Infrastructure;

public class MediaUrlStrategy(IOptions<MediaStorageOptions> options)
{
    private readonly MediaStorageOptions _options = options.Value;

    public string BuildFileUrl(string fileName)
    {
        var normalizedFileName = fileName.TrimStart('/');
        var baseUrl = ResolvePublicBaseUrl();
        return $"{baseUrl}/{normalizedFileName}";
    }

    public string Normalize(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new InvalidOperationException("Media URL cannot be empty.");
        }

        if (Uri.IsWellFormedUriString(value, UriKind.Absolute))
        {
            return value;
        }

        return BuildFileUrl(value);
    }

    private string ResolvePublicBaseUrl()
    {
        var configuredBase =
            !string.IsNullOrWhiteSpace(_options.CdnBaseUrl)
                ? _options.CdnBaseUrl
                : !string.IsNullOrWhiteSpace(_options.PublicBaseUrl)
                    ? _options.PublicBaseUrl
                    : _options.LocalRequestPath;

        var normalizedBase = configuredBase.TrimEnd('/');
        if (string.IsNullOrWhiteSpace(normalizedBase))
        {
            return "/media";
        }

        return normalizedBase;
    }
}
