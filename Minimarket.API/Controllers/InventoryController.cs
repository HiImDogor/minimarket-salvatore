using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Minimarket.Application.DTOs;
using Minimarket.Application.Interfaces;

namespace Minimarket.API.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/[controller]")]
public class InventoryController : ControllerBase
{
    private readonly IInventoryService _inventoryService;

    public InventoryController(IInventoryService inventoryService)
    {
        _inventoryService = inventoryService;
    }

    [HttpGet("low-stock")]
    public async Task<ActionResult<IReadOnlyList<ProductDto>>> GetLowStockProducts([FromQuery] int threshold = 5)
    {
        var products = await _inventoryService.GetLowStockProductsAsync(threshold);
        return Ok(products);
    }

    [HttpGet("kardex/{productId}")]
    public async Task<ActionResult<IReadOnlyList<InventoryTransactionDto>>> GetProductKardex(int productId)
    {
        var kardex = await _inventoryService.GetProductKardexAsync(productId);
        return Ok(kardex);
    }
}
