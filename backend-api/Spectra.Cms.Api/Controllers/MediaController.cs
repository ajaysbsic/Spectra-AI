using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Spectra.Cms.Api.Data;
using Spectra.Cms.Api.Infrastructure;
using Spectra.Cms.Api.Models;

namespace Spectra.Cms.Api.Controllers;

[ApiController]
[Route("api/media")]
public class MediaController(CmsRepository repository) : ControllerBase
{
    public class MediaUploadRequest
    {
        public IFormFile File { get; set; } = default!;
        public string ProductId { get; set; } = string.Empty;
        public string? MediaType { get; set; }
    }

    [HttpGet]
    public IActionResult GetAll() => Ok(ApiEnvelope<IEnumerable<MediaAsset>>.Success(repository.GetMediaAssets()));

    [HttpPost]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Create([FromBody] MediaAsset input)
    {
        try
        {
            var created = repository.AddMediaAsset(input);
            return Created($"/api/media/{created.Id}", ApiEnvelope<MediaAsset>.Success(created));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }

    [HttpPost("upload")]
    [Consumes("multipart/form-data")]
    [Authorize(Policy = "CanWriteCms")]
    public async Task<IActionResult> Upload(
        [FromForm] MediaUploadRequest request,
        [FromServices] MediaStorageService mediaStorage)
    {
        try
        {
            var uploaded = await mediaStorage.SaveAsync(request.File);
            var created = repository.AddMediaAsset(new MediaAsset
            {
                ProductId = request.ProductId,
                Type = string.IsNullOrWhiteSpace(request.MediaType) ? uploaded.Type : request.MediaType,
                Url = uploaded.Url,
                Thumbnail = uploaded.Thumbnail,
                MetadataJson = uploaded.MetadataJson
            });

            return Created($"/api/media/{created.Id}", ApiEnvelope<MediaAsset>.Success(created));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("upload_failed", ex.Message));
        }
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Update(string id, [FromBody] MediaAsset input)
    {
        try
        {
            var updated = repository.UpdateMediaAsset(id, input);
            return updated is null
                ? NotFound(ApiEnvelope<object>.Failure("not_found", $"Media asset '{id}' was not found."))
                : Ok(ApiEnvelope<MediaAsset>.Success(updated));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "CanDeleteCms")]
    public IActionResult Delete(string id)
    {
        try
        {
            var removed = repository.DeleteMediaAsset(id);
            return removed
                ? Ok(ApiEnvelope<object>.Success(new { deleted = true, id }))
                : NotFound(ApiEnvelope<object>.Failure("not_found", $"Media asset '{id}' was not found."));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }
}
