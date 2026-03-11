using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Spectra.Cms.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class UpdatePlaceholderMediaToJpg : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "MediaAssets",
                keyColumn: "Id",
                keyValue: "med-001",
                columns: new[] { "Thumbnail", "Url" },
                values: new object[] { "/imagery/placeholder-media.jpg", "/imagery/placeholder-media.jpg" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "MediaAssets",
                keyColumn: "Id",
                keyValue: "med-001",
                columns: new[] { "Thumbnail", "Url" },
                values: new object[] { "https://cdn.example.com/spectra/hero-governance-thumb.png", "https://cdn.example.com/spectra/hero-governance.png" });
        }
    }
}
