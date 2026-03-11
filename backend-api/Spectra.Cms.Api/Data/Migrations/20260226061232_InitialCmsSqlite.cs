using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Spectra.Cms.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCmsSqlite : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Categories",
                columns: table => new
                {
                    Id = table.Column<string>(type: "TEXT", nullable: false),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Slug = table.Column<string>(type: "TEXT", nullable: false),
                    Description = table.Column<string>(type: "TEXT", nullable: false),
                    Order = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Categories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Demos",
                columns: table => new
                {
                    Id = table.Column<string>(type: "TEXT", nullable: false),
                    ProductId = table.Column<string>(type: "TEXT", nullable: false),
                    DemoType = table.Column<string>(type: "TEXT", nullable: false),
                    EmbedUrl = table.Column<string>(type: "TEXT", nullable: false),
                    ConfigJson = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Demos", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "MediaAssets",
                columns: table => new
                {
                    Id = table.Column<string>(type: "TEXT", nullable: false),
                    Type = table.Column<string>(type: "TEXT", nullable: false),
                    Url = table.Column<string>(type: "TEXT", nullable: false),
                    Thumbnail = table.Column<string>(type: "TEXT", nullable: false),
                    ProductId = table.Column<string>(type: "TEXT", nullable: false),
                    MetadataJson = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MediaAssets", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Products",
                columns: table => new
                {
                    Id = table.Column<string>(type: "TEXT", nullable: false),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Slug = table.Column<string>(type: "TEXT", nullable: false),
                    CategoryId = table.Column<string>(type: "TEXT", nullable: false),
                    Description = table.Column<string>(type: "TEXT", nullable: false),
                    Problem = table.Column<string>(type: "TEXT", nullable: false),
                    Solution = table.Column<string>(type: "TEXT", nullable: false),
                    Differentiation = table.Column<string>(type: "TEXT", nullable: false),
                    Status = table.Column<string>(type: "TEXT", nullable: false),
                    Order = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Products", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Sections",
                columns: table => new
                {
                    Id = table.Column<string>(type: "TEXT", nullable: false),
                    ProductId = table.Column<string>(type: "TEXT", nullable: false),
                    SectionType = table.Column<string>(type: "TEXT", nullable: false),
                    Title = table.Column<string>(type: "TEXT", nullable: false),
                    Content = table.Column<string>(type: "TEXT", nullable: false),
                    ConfigJson = table.Column<string>(type: "TEXT", nullable: false),
                    Order = table.Column<int>(type: "INTEGER", nullable: false),
                    Enabled = table.Column<bool>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Sections", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Translations",
                columns: table => new
                {
                    Id = table.Column<string>(type: "TEXT", nullable: false),
                    EntityType = table.Column<string>(type: "TEXT", nullable: false),
                    EntityId = table.Column<string>(type: "TEXT", nullable: false),
                    Language = table.Column<string>(type: "TEXT", nullable: false),
                    Field = table.Column<string>(type: "TEXT", nullable: false),
                    TranslatedValue = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Translations", x => x.Id);
                });

            migrationBuilder.InsertData(
                table: "Categories",
                columns: new[] { "Id", "Description", "Name", "Order", "Slug" },
                values: new object[] { "cat-governance", "Governance, risk, and compliance solutions for enterprise AI.", "AI Governance", 1, "ai-governance" });

            migrationBuilder.InsertData(
                table: "Demos",
                columns: new[] { "Id", "ConfigJson", "DemoType", "EmbedUrl", "ProductId" },
                values: new object[] { "demo-001", "{\"theme\":\"dark\",\"startStep\":1}", "embedded", "https://demo.example.com/spectra/governance", "prod-001" });

            migrationBuilder.InsertData(
                table: "MediaAssets",
                columns: new[] { "Id", "MetadataJson", "ProductId", "Thumbnail", "Type", "Url" },
                values: new object[] { "med-001", "{\"alt\":\"Governance platform hero\",\"width\":1440,\"height\":900}", "prod-001", "https://cdn.example.com/spectra/hero-governance-thumb.png", "image", "https://cdn.example.com/spectra/hero-governance.png" });

            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "CategoryId", "Description", "Differentiation", "Name", "Order", "Problem", "Slug", "Solution", "Status" },
                values: new object[] { "prod-001", "cat-governance", "Enterprise governance copilots for risk-aware AI operations.", "Singapore-first governance posture with explainable controls.", "Spectra Governance Copilot", 1, "Teams lack unified policy and runtime compliance visibility.", "spectra-governance-copilot", "Centralized governance workflows, evidence trails, and control automation.", "published" });

            migrationBuilder.InsertData(
                table: "Sections",
                columns: new[] { "Id", "ConfigJson", "Content", "Enabled", "Order", "ProductId", "SectionType", "Title" },
                values: new object[] { "sec-001", "{\"theme\":\"dark\",\"kpi\":true}", "Build, monitor, and enforce AI controls in one operating model.", true, 1, "prod-001", "hero", "Govern AI with Confidence" });

            migrationBuilder.InsertData(
                table: "Translations",
                columns: new[] { "Id", "EntityId", "EntityType", "Field", "Language", "TranslatedValue" },
                values: new object[] { "tr-001", "prod-001", "product", "name", "en", "Spectra Governance Copilot" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Categories");

            migrationBuilder.DropTable(
                name: "Demos");

            migrationBuilder.DropTable(
                name: "MediaAssets");

            migrationBuilder.DropTable(
                name: "Products");

            migrationBuilder.DropTable(
                name: "Sections");

            migrationBuilder.DropTable(
                name: "Translations");
        }
    }
}
