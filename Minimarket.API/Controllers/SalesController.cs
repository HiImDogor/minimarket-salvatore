using Microsoft.AspNetCore.Mvc;
using Minimarket.Application.DTOs;
using Minimarket.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;

namespace Minimarket.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class SalesController : ControllerBase
{
    private readonly ISaleService _saleService;

    public SalesController(ISaleService saleService)
    {
        _saleService = saleService;
    }

    [HttpPost]
    public async Task<ActionResult> CreateSale([FromBody] SaleCreateDto saleDto)
    {
        try
        {
            var saleId = await _saleService.CreateSaleAsync(saleDto);
            return Ok(new { message = "Venta registrada con éxito", saleId = saleId });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<SaleDto>> GetSale(int id)
    {
        try
        {
            var sale = await _saleService.GetSaleByIdAsync(id);
            if (sale == null) return NotFound("Venta no encontrada");
            return Ok(sale);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
