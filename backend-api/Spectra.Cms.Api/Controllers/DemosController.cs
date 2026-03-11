using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Spectra.Cms.Api.Data;
using Spectra.Cms.Api.Infrastructure;
using Spectra.Cms.Api.Models;

namespace Spectra.Cms.Api.Controllers;

[ApiController]
[Route("api/demos")]
public class DemosController(CmsRepository repository) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(ApiEnvelope<IEnumerable<Demo>>.Success(repository.GetDemos()));

    [HttpPost]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Create([FromBody] Demo input)
    {
        try
        {
            var created = repository.AddDemo(input);
            return Created($"/api/demos/{created.Id}", ApiEnvelope<Demo>.Success(created));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Update(string id, [FromBody] Demo input)
    {
        try
        {
            var updated = repository.UpdateDemo(id, input);
            return updated is null
                ? NotFound(ApiEnvelope<object>.Failure("not_found", $"Demo '{id}' was not found."))
                : Ok(ApiEnvelope<Demo>.Success(updated));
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
            var removed = repository.DeleteDemo(id);
            return removed
                ? Ok(ApiEnvelope<object>.Success(new { deleted = true, id }))
                : NotFound(ApiEnvelope<object>.Failure("not_found", $"Demo '{id}' was not found."));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }
}
