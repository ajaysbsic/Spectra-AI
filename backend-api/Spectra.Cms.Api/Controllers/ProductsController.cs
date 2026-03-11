using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Spectra.Cms.Api.Data;
using Spectra.Cms.Api.Infrastructure;
using Spectra.Cms.Api.Models;

namespace Spectra.Cms.Api.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController(CmsRepository repository) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(ApiEnvelope<IEnumerable<Product>>.Success(repository.GetProducts()));

    [HttpGet("{id}")]
    public IActionResult GetById(string id)
    {
        var item = repository.GetProduct(id);
        return item is null
            ? NotFound(ApiEnvelope<object>.Failure("not_found", $"Product '{id}' was not found."))
            : Ok(ApiEnvelope<Product>.Success(item));
    }

    [HttpGet("slug/{slug}")]
    public IActionResult GetBySlug(string slug)
    {
        var item = repository.GetProductBySlug(slug);
        return item is null
            ? NotFound(ApiEnvelope<object>.Failure("not_found", $"Product slug '{slug}' was not found."))
            : Ok(ApiEnvelope<Product>.Success(item));
    }

    [HttpGet("{id}/publish-readiness")]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult GetPublishReadiness(string id)
    {
        var readiness = repository.GetProductPublishReadiness(id);
        return readiness is null
            ? NotFound(ApiEnvelope<object>.Failure("not_found", $"Product '{id}' was not found."))
            : Ok(ApiEnvelope<ProductPublishReadiness>.Success(readiness));
    }

    [HttpPost]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Create([FromBody] Product input)
    {
        try
        {
            var created = repository.AddProduct(input);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, ApiEnvelope<Product>.Success(created));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "CanWriteCms")]
    public IActionResult Update(string id, [FromBody] Product input)
    {
        try
        {
            var updated = repository.UpdateProduct(id, input);
            return updated is null
                ? NotFound(ApiEnvelope<object>.Failure("not_found", $"Product '{id}' was not found."))
                : Ok(ApiEnvelope<Product>.Success(updated));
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
            var removed = repository.DeleteProduct(id);
            return removed
                ? Ok(ApiEnvelope<object>.Success(new { deleted = true, id }))
                : NotFound(ApiEnvelope<object>.Failure("not_found", $"Product '{id}' was not found."));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiEnvelope<object>.Failure("guardrail_failed", ex.Message));
        }
    }
}
