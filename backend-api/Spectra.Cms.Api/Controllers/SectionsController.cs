using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Spectra.Cms.Api.Data;
using Spectra.Cms.Api.Infrastructure;
using Spectra.Cms.Api.Models;

namespace Spectra.Cms.Api.Controllers;

[ApiController]
[Route("api/sections")]
public class SectionsController(CmsRepository repository) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(ApiEnvelope<IEnumerable<ProductSection>>.Success(repository.GetSections()));

    [HttpPost]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Create([FromBody] ProductSection input)
    {
        try
        {
            var created = repository.AddSection(input);
            return Created($"/api/sections/{created.Id}", ApiEnvelope<ProductSection>.Success(created));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Update(string id, [FromBody] ProductSection input)
    {
        try
        {
            var updated = repository.UpdateSection(id, input);
            return updated is null
                ? NotFound(ApiEnvelope<object>.Failure("not_found", $"Section '{id}' was not found."))
                : Ok(ApiEnvelope<ProductSection>.Success(updated));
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
            var removed = repository.DeleteSection(id);
            return removed
                ? Ok(ApiEnvelope<object>.Success(new { deleted = true, id }))
                : NotFound(ApiEnvelope<object>.Failure("not_found", $"Section '{id}' was not found."));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }
}
