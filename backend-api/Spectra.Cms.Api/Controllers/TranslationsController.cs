using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Spectra.Cms.Api.Data;
using Spectra.Cms.Api.Infrastructure;
using Spectra.Cms.Api.Models;

namespace Spectra.Cms.Api.Controllers;

[ApiController]
[Route("api/translations")]
public class TranslationsController(CmsRepository repository) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(ApiEnvelope<IEnumerable<Translation>>.Success(repository.GetTranslations()));

    [HttpPost]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Create([FromBody] Translation input)
    {
        try
        {
            var created = repository.AddTranslation(input);
            return Created($"/api/translations/{created.Id}", ApiEnvelope<Translation>.Success(created));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Update(string id, [FromBody] Translation input)
    {
        try
        {
            var updated = repository.UpdateTranslation(id, input);
            return updated is null
                ? NotFound(ApiEnvelope<object>.Failure("not_found", $"Translation '{id}' was not found."))
                : Ok(ApiEnvelope<Translation>.Success(updated));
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
            var removed = repository.DeleteTranslation(id);
            return removed
                ? Ok(ApiEnvelope<object>.Success(new { deleted = true, id }))
                : NotFound(ApiEnvelope<object>.Failure("not_found", $"Translation '{id}' was not found."));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }
}
