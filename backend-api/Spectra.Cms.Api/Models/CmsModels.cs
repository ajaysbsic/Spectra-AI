using System.ComponentModel.DataAnnotations;

namespace Spectra.Cms.Api.Models;

public record Category
{
    public string Id { get; init; } = string.Empty;
    [Required, MinLength(1)]
    public string Name { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string Slug { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string Description { get; set; } = string.Empty;
    [Range(1, int.MaxValue)]
    public int Order { get; set; }
}

public record Product
{
    public string Id { get; init; } = string.Empty;
    [Required, MinLength(1)]
    public string Name { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string Slug { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string CategoryId { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string Description { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string Problem { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string Solution { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string Differentiation { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string Status { get; set; } = "draft";
    [Range(1, int.MaxValue)]
    public int Order { get; set; }
}

public record ProductPublishReadiness
{
    public string ProductId { get; init; } = string.Empty;
    public bool Ready { get; init; }
    public ProductPublishReadinessChecks Checks { get; init; } = new();
    public IReadOnlyList<string> Blockers { get; init; } = [];
}

public record ProductPublishReadinessChecks
{
    public bool HasEnabledSection { get; init; }
    public bool HasDemo { get; init; }
    public bool HasDescription { get; init; }
    public bool HasProblem { get; init; }
    public bool HasSolution { get; init; }
    public bool HasDifferentiation { get; init; }
}

public record ProductSection
{
    public string Id { get; init; } = string.Empty;
    [Required, MinLength(1)]
    public string ProductId { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string SectionType { get; set; } = "hero";
    [Required, MinLength(1)]
    public string Title { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string Content { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string ConfigJson { get; set; } = "{}";
    [Range(1, int.MaxValue)]
    public int Order { get; set; }
    public bool Enabled { get; set; } = true;
}

public record MediaAsset
{
    public string Id { get; init; } = string.Empty;
    [Required, MinLength(1)]
    public string Type { get; set; } = "image";
    [Required, MinLength(1)]
    public string Url { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string Thumbnail { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string ProductId { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string MetadataJson { get; set; } = "{}";
}

public record Demo
{
    public string Id { get; init; } = string.Empty;
    [Required, MinLength(1)]
    public string ProductId { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string DemoType { get; set; } = "embedded";
    [Required, MinLength(1)]
    public string EmbedUrl { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string ConfigJson { get; set; } = "{}";
}

public record Translation
{
    public string Id { get; init; } = string.Empty;
    [Required, MinLength(1)]
    public string EntityType { get; set; } = "product";
    [Required, MinLength(1)]
    public string EntityId { get; set; } = string.Empty;
    [Required, MinLength(2)]
    public string Language { get; set; } = "en";
    [Required, MinLength(1)]
    public string Field { get; set; } = string.Empty;
    [Required, MinLength(1)]
    public string TranslatedValue { get; set; } = string.Empty;
}
