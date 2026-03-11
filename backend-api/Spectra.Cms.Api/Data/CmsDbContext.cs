using Microsoft.EntityFrameworkCore;
using Spectra.Cms.Api.Models;

namespace Spectra.Cms.Api.Data;

public class CmsDbContext(DbContextOptions<CmsDbContext> options) : DbContext(options)
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductSection> Sections => Set<ProductSection>();
    public DbSet<MediaAsset> MediaAssets => Set<MediaAsset>();
    public DbSet<Demo> Demos => Set<Demo>();
    public DbSet<Translation> Translations => Set<Translation>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Category>().HasKey(item => item.Id);
        modelBuilder.Entity<Product>().HasKey(item => item.Id);
        modelBuilder.Entity<ProductSection>().HasKey(item => item.Id);
        modelBuilder.Entity<MediaAsset>().HasKey(item => item.Id);
        modelBuilder.Entity<Demo>().HasKey(item => item.Id);
        modelBuilder.Entity<Translation>().HasKey(item => item.Id);

        modelBuilder.Entity<Category>().HasData(
            new Category
            {
                Id = "cat-governance",
                Name = "AI Governance",
                Slug = "ai-governance",
                Description = "Governance, risk, and compliance solutions for enterprise AI.",
                Order = 1
            }
        );

        modelBuilder.Entity<Product>().HasData(
            new Product
            {
                Id = "prod-001",
                Name = "Spectra Governance Copilot",
                Slug = "spectra-governance-copilot",
                CategoryId = "cat-governance",
                Description = "Enterprise governance copilots for risk-aware AI operations.",
                Problem = "Teams lack unified policy and runtime compliance visibility.",
                Solution = "Centralized governance workflows, evidence trails, and control automation.",
                Differentiation = "Singapore-first governance posture with explainable controls.",
                Status = "published",
                Order = 1
            }
        );

        modelBuilder.Entity<ProductSection>().HasData(
            new ProductSection
            {
                Id = "sec-001",
                ProductId = "prod-001",
                SectionType = "hero",
                Title = "Govern AI with Confidence",
                Content = "Build, monitor, and enforce AI controls in one operating model.",
                ConfigJson = "{\"theme\":\"dark\",\"kpi\":true}",
                Order = 1,
                Enabled = true
            }
        );

        modelBuilder.Entity<MediaAsset>().HasData(
            new MediaAsset
            {
                Id = "med-001",
                Type = "image",
                Url = "/imagery/placeholder-media.jpg",
                Thumbnail = "/imagery/placeholder-media.jpg",
                ProductId = "prod-001",
                MetadataJson = "{\"alt\":\"Governance platform hero\",\"width\":1440,\"height\":900}"
            }
        );

        modelBuilder.Entity<Demo>().HasData(
            new Demo
            {
                Id = "demo-001",
                ProductId = "prod-001",
                DemoType = "embedded",
                EmbedUrl = "https://demo.example.com/spectra/governance",
                ConfigJson = "{\"theme\":\"dark\",\"startStep\":1}"
            }
        );

        modelBuilder.Entity<Translation>().HasData(
            new Translation
            {
                Id = "tr-001",
                EntityType = "product",
                EntityId = "prod-001",
                Language = "en",
                Field = "name",
                TranslatedValue = "Spectra Governance Copilot"
            }
        );
    }
}
