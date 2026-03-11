using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Spectra.Cms.Api.Data;
using Spectra.Cms.Api.Infrastructure;
using Spectra.Cms.Api.Models;

namespace Spectra.Cms.Api.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoriesController(CmsRepository repository) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(ApiEnvelope<IEnumerable<Category>>.Success(repository.GetCategories()));

    [HttpGet("{id}")]
    public IActionResult GetById(string id)
    {
        var item = repository.GetCategory(id);
        return item is null
            ? NotFound(ApiEnvelope<object>.Failure("not_found", $"Category '{id}' was not found."))
            : Ok(ApiEnvelope<Category>.Success(item));
    }

    [HttpPost]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Create([FromBody] Category input)
    {
        try
        {
            var created = repository.AddCategory(input);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, ApiEnvelope<Category>.Success(created));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Update(string id, [FromBody] Category input)
    {
        try
        {
            var updated = repository.UpdateCategory(id, input);
            return updated is null
                ? NotFound(ApiEnvelope<object>.Failure("not_found", $"Category '{id}' was not found."))
                : Ok(ApiEnvelope<Category>.Success(updated));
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
            var removed = repository.DeleteCategory(id);
            return removed
                ? Ok(ApiEnvelope<object>.Success(new { deleted = true, id }))
                : NotFound(ApiEnvelope<object>.Failure("not_found", $"Category '{id}' was not found."));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }
}
