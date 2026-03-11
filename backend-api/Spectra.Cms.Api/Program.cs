using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Spectra.Cms.Api.Data;
using Spectra.Cms.Api.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var details = context.ModelState
            .Where(item => item.Value?.Errors.Count > 0)
            .ToDictionary(
                item => item.Key,
                item => item.Value!.Errors.Select(error => error.ErrorMessage).ToArray());

        return new BadRequestObjectResult(
            ApiEnvelope<object>.Failure(
                "validation_failed",
                "Request validation failed.",
                details));
    };
});
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "Spectra.Cms.Api";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "Spectra.Admin.Cms";
var jwtSigningKey = builder.Configuration["Jwt:SigningKey"] ?? "SPECTRA_SUPER_SECRET_SIGNING_KEY_CHANGE_IN_PRODUCTION_2026";

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSigningKey))
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("CanWriteCms", policy => policy.RequireRole("Admin", "Editor"));
    options.AddPolicy("CanDeleteCms", policy => policy.RequireRole("Admin"));
});
builder.Services.Configure<ObservabilityOptions>(builder.Configuration.GetSection("Observability"));
builder.Services.Configure<MediaStorageOptions>(builder.Configuration.GetSection("MediaStorage"));
builder.Services.AddScoped<MediaUrlStrategy>();
builder.Services.AddScoped<MediaStorageService>();

builder.Services.AddDbContext<CmsDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("CmsDb")));
builder.Services.AddScoped<CmsRepository>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AdminCms", policy =>
    {
        policy
            .WithOrigins("http://localhost:4300", "http://localhost:4200")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddSwaggerGen();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<CmsDbContext>();
    db.Database.Migrate();
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AdminCms");
app.UseMiddleware<RequestDiagnosticsMiddleware>();

var mediaStorage = app.Services.GetRequiredService<IOptions<MediaStorageOptions>>().Value;
var mediaRootPath = Path.IsPathRooted(mediaStorage.RootPath)
    ? mediaStorage.RootPath
    : Path.Combine(app.Environment.ContentRootPath, mediaStorage.RootPath);
var mediaRequestPath = mediaStorage.LocalRequestPath;
if (string.IsNullOrWhiteSpace(mediaRequestPath))
{
    mediaRequestPath = "/media";
}
else if (!mediaRequestPath.StartsWith('/'))
{
    mediaRequestPath = $"/{mediaRequestPath}";
}

Directory.CreateDirectory(mediaRootPath);
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(mediaRootPath),
    RequestPath = mediaRequestPath
});

app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/api/health", () => Results.Ok(new
{
    status = "ok",
    service = "Spectra.Cms.Api",
    utc = DateTimeOffset.UtcNow
}));

app.MapControllers();

app.Run();
