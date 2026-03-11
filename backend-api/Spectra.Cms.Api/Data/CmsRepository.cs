using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Spectra.Cms.Api.Infrastructure;
using Spectra.Cms.Api.Models;

namespace Spectra.Cms.Api.Data;

public class CmsRepository(CmsDbContext db, MediaUrlStrategy mediaUrlStrategy)
{
    public IReadOnlyList<Category> GetCategories() => db.Categories.OrderBy(item => item.Order).ToList();
    public Category? GetCategory(string id) => db.Categories.FirstOrDefault(item => item.Id == id);

    public Category AddCategory(Category input)
    {
        EnsureUniqueCategorySlug(input.Slug, null);
        var created = input with { Id = NewId("cat") };
        db.Categories.Add(created);
        db.SaveChanges();
        return created;
    }

    public Category? UpdateCategory(string id, Category input)
    {
        var existing = db.Categories.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return null;
        }

    EnsureUniqueCategorySlug(input.Slug, id);
        existing.Name = input.Name;
        existing.Slug = input.Slug;
        existing.Description = input.Description;
        existing.Order = input.Order;
        db.SaveChanges();
        return existing;
    }

    public bool DeleteCategory(string id)
    {
        if (db.Products.Any(item => item.CategoryId == id))
        {
            throw new InvalidOperationException($"Category '{id}' cannot be deleted because products still reference it.");
        }

        var existing = db.Categories.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return false;
        }

        foreach (var product in db.Products.Where(item => item.CategoryId == id))
        {
            product.CategoryId = string.Empty;
        }

        db.Categories.Remove(existing);
        db.SaveChanges();
        return true;
    }

    public IReadOnlyList<Product> GetProducts() => db.Products.OrderBy(item => item.Order).ToList();
    public Product? GetProduct(string id) => db.Products.FirstOrDefault(item => item.Id == id);
    public Product? GetProductBySlug(string slug) => db.Products.FirstOrDefault(item => item.Slug == slug);

    public ProductPublishReadiness? GetProductPublishReadiness(string productId)
    {
        var product = db.Products.FirstOrDefault(item => item.Id == productId);
        if (product is null)
        {
            return null;
        }

        var checks = new ProductPublishReadinessChecks
        {
            HasEnabledSection = db.Sections.Any(item => item.ProductId == productId && item.Enabled),
            HasDemo = db.Demos.Any(item => item.ProductId == productId),
            HasDescription = !string.IsNullOrWhiteSpace(product.Description),
            HasProblem = !string.IsNullOrWhiteSpace(product.Problem),
            HasSolution = !string.IsNullOrWhiteSpace(product.Solution),
            HasDifferentiation = !string.IsNullOrWhiteSpace(product.Differentiation)
        };

        var blockers = new List<string>();
        if (!checks.HasEnabledSection)
        {
            blockers.Add("Add at least one enabled section.");
        }

        if (!checks.HasDemo)
        {
            blockers.Add("Add at least one demo.");
        }

        if (!checks.HasDescription)
        {
            blockers.Add("Provide a product description.");
        }

        if (!checks.HasProblem)
        {
            blockers.Add("Provide a problem statement.");
        }

        if (!checks.HasSolution)
        {
            blockers.Add("Provide a solution statement.");
        }

        if (!checks.HasDifferentiation)
        {
            blockers.Add("Provide product differentiation details.");
        }

        return new ProductPublishReadiness
        {
            ProductId = productId,
            Ready = blockers.Count == 0,
            Checks = checks,
            Blockers = blockers
        };
    }

    public Product AddProduct(Product input)
    {
        EnsureCategoryExists(input.CategoryId);
        EnsureUniqueProductSlug(input.Slug, null);
        ValidatePublishRequirements(input, null);
        var created = input with { Id = NewId("prod") };
        db.Products.Add(created);
        db.SaveChanges();
        return created;
    }

    public Product? UpdateProduct(string id, Product input)
    {
        var existing = db.Products.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return null;
        }

        EnsureCategoryExists(input.CategoryId);
        EnsureUniqueProductSlug(input.Slug, id);
        ValidatePublishRequirements(input, id);
        existing.Name = input.Name;
        existing.Slug = input.Slug;
        existing.CategoryId = input.CategoryId;
        existing.Description = input.Description;
        existing.Problem = input.Problem;
        existing.Solution = input.Solution;
        existing.Differentiation = input.Differentiation;
        existing.Status = input.Status;
        existing.Order = input.Order;
        db.SaveChanges();
        return existing;
    }

    public bool DeleteProduct(string id)
    {
        if (db.Sections.Any(item => item.ProductId == id) ||
            db.MediaAssets.Any(item => item.ProductId == id) ||
            db.Demos.Any(item => item.ProductId == id) ||
            db.Translations.Any(item => item.EntityType == "product" && item.EntityId == id))
        {
            throw new InvalidOperationException($"Product '{id}' cannot be deleted while dependent content exists.");
        }

        var existing = db.Products.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return false;
        }

        db.Sections.RemoveRange(db.Sections.Where(item => item.ProductId == id));
        db.MediaAssets.RemoveRange(db.MediaAssets.Where(item => item.ProductId == id));
        db.Demos.RemoveRange(db.Demos.Where(item => item.ProductId == id));
        db.Products.Remove(existing);
        db.SaveChanges();
        return true;
    }

    public IReadOnlyList<ProductSection> GetSections() => db.Sections.OrderBy(item => item.Order).ToList();

    public ProductSection AddSection(ProductSection input)
    {
        EnsureProductExists(input.ProductId);
        EnsureJson(input.ConfigJson, "Section configJson must be valid JSON.");
        var created = input with { Id = NewId("sec") };
        db.Sections.Add(created);
        db.SaveChanges();
        return created;
    }

    public ProductSection? UpdateSection(string id, ProductSection input)
    {
        var existing = db.Sections.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return null;
        }

        EnsureProductExists(input.ProductId);
        EnsureJson(input.ConfigJson, "Section configJson must be valid JSON.");
        existing.ProductId = input.ProductId;
        existing.SectionType = input.SectionType;
        existing.Title = input.Title;
        existing.Content = input.Content;
        existing.ConfigJson = input.ConfigJson;
        existing.Order = input.Order;
        existing.Enabled = input.Enabled;
        db.SaveChanges();
        return existing;
    }

    public bool DeleteSection(string id)
    {
        if (db.Translations.Any(item => item.EntityType == "productSection" && item.EntityId == id))
        {
            throw new InvalidOperationException($"Section '{id}' cannot be deleted while translations exist.");
        }

        var existing = db.Sections.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return false;
        }

        db.Sections.Remove(existing);
        db.SaveChanges();
        return true;
    }

    public IReadOnlyList<MediaAsset> GetMediaAssets() => db.MediaAssets.ToList();

    public MediaAsset AddMediaAsset(MediaAsset input)
    {
        EnsureProductExists(input.ProductId);
        EnsureJson(input.MetadataJson, "Media metadataJson must be valid JSON.");
        var created = input with
        {
            Id = NewId("med"),
            Url = NormalizeMediaUrl(input.Url),
            Thumbnail = NormalizeMediaUrl(input.Thumbnail)
        };
        db.MediaAssets.Add(created);
        db.SaveChanges();
        return created;
    }

    public MediaAsset? UpdateMediaAsset(string id, MediaAsset input)
    {
        var existing = db.MediaAssets.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return null;
        }

        EnsureProductExists(input.ProductId);
        EnsureJson(input.MetadataJson, "Media metadataJson must be valid JSON.");
        existing.Type = input.Type;
        existing.Url = NormalizeMediaUrl(input.Url);
        existing.Thumbnail = NormalizeMediaUrl(input.Thumbnail);
        existing.ProductId = input.ProductId;
        existing.MetadataJson = input.MetadataJson;
        db.SaveChanges();
        return existing;
    }

    public bool DeleteMediaAsset(string id)
    {
        if (db.Translations.Any(item => item.EntityType == "mediaAsset" && item.EntityId == id))
        {
            throw new InvalidOperationException($"Media asset '{id}' cannot be deleted while translations exist.");
        }

        var existing = db.MediaAssets.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return false;
        }

        db.MediaAssets.Remove(existing);
        db.SaveChanges();
        return true;
    }

    public IReadOnlyList<Demo> GetDemos() => db.Demos.ToList();

    public Demo AddDemo(Demo input)
    {
        EnsureProductExists(input.ProductId);
        EnsureJson(input.ConfigJson, "Demo configJson must be valid JSON.");
        var created = input with { Id = NewId("demo") };
        db.Demos.Add(created);
        db.SaveChanges();
        return created;
    }

    public Demo? UpdateDemo(string id, Demo input)
    {
        var existing = db.Demos.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return null;
        }

        EnsureProductExists(input.ProductId);
        EnsureJson(input.ConfigJson, "Demo configJson must be valid JSON.");
        existing.ProductId = input.ProductId;
        existing.DemoType = input.DemoType;
        existing.EmbedUrl = input.EmbedUrl;
        existing.ConfigJson = input.ConfigJson;
        db.SaveChanges();
        return existing;
    }

    public bool DeleteDemo(string id)
    {
        if (db.Translations.Any(item => item.EntityType == "demo" && item.EntityId == id))
        {
            throw new InvalidOperationException($"Demo '{id}' cannot be deleted while translations exist.");
        }

        var existing = db.Demos.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return false;
        }

        db.Demos.Remove(existing);
        db.SaveChanges();
        return true;
    }

    public IReadOnlyList<Translation> GetTranslations() => db.Translations.ToList();

    public Translation AddTranslation(Translation input)
    {
        EnsureTranslationTargetExists(input);
        var created = input with { Id = NewId("tr") };
        db.Translations.Add(created);
        db.SaveChanges();
        return created;
    }

    public Translation? UpdateTranslation(string id, Translation input)
    {
        var existing = db.Translations.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return null;
        }

        EnsureTranslationTargetExists(input);
        existing.EntityType = input.EntityType;
        existing.EntityId = input.EntityId;
        existing.Language = input.Language;
        existing.Field = input.Field;
        existing.TranslatedValue = input.TranslatedValue;
        db.SaveChanges();
        return existing;
    }

    public bool DeleteTranslation(string id)
    {
        var existing = db.Translations.FirstOrDefault(item => item.Id == id);
        if (existing is null)
        {
            return false;
        }

        db.Translations.Remove(existing);
        db.SaveChanges();
        return true;
    }

    private static string NewId(string prefix) => $"{prefix}-{Guid.NewGuid().ToString("N")[..8]}";

    private void EnsureCategoryExists(string categoryId)
    {
        if (string.IsNullOrWhiteSpace(categoryId) || !db.Categories.Any(item => item.Id == categoryId))
        {
            throw new InvalidOperationException($"Category '{categoryId}' does not exist.");
        }
    }

    private void EnsureProductExists(string productId)
    {
        if (string.IsNullOrWhiteSpace(productId) || !db.Products.Any(item => item.Id == productId))
        {
            throw new InvalidOperationException($"Product '{productId}' does not exist.");
        }
    }

    private void EnsureUniqueCategorySlug(string slug, string? currentId)
    {
        if (db.Categories.Any(item => item.Slug == slug && item.Id != currentId))
        {
            throw new InvalidOperationException($"Category slug '{slug}' already exists.");
        }
    }

    private void EnsureUniqueProductSlug(string slug, string? currentId)
    {
        if (db.Products.Any(item => item.Slug == slug && item.Id != currentId))
        {
            throw new InvalidOperationException($"Product slug '{slug}' already exists.");
        }
    }

    private void ValidatePublishRequirements(Product input, string? currentId)
    {
        if (!string.Equals(input.Status, "published", StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        var productId = currentId;
        if (string.IsNullOrWhiteSpace(productId))
        {
            throw new InvalidOperationException("Product cannot be created directly as published. Create as draft first.");
        }

        var readiness = GetProductPublishReadiness(productId);
        if (readiness is null || !readiness.Ready)
        {
            throw new InvalidOperationException($"Publishing blocked: {string.Join(" ", readiness?.Blockers ?? ["Product readiness could not be determined."])}");
        }
    }

    private static void EnsureJson(string value, string errorMessage)
    {
        try
        {
            JsonDocument.Parse(value);
        }
        catch
        {
            throw new InvalidOperationException(errorMessage);
        }
    }

    private void EnsureTranslationTargetExists(Translation input)
    {
        var exists = input.EntityType switch
        {
            "category" => db.Categories.Any(item => item.Id == input.EntityId),
            "product" => db.Products.Any(item => item.Id == input.EntityId),
            "productSection" => db.Sections.Any(item => item.Id == input.EntityId),
            "mediaAsset" => db.MediaAssets.Any(item => item.Id == input.EntityId),
            "demo" => db.Demos.Any(item => item.Id == input.EntityId),
            _ => false
        };

        if (!exists)
        {
            throw new InvalidOperationException($"Translation target '{input.EntityType}:{input.EntityId}' does not exist.");
        }
    }

    private string NormalizeMediaUrl(string value)
    {
        return mediaUrlStrategy.Normalize(value);
    }
}
