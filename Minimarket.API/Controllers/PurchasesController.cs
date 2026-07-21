using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Minimarket.Application.DTOs;
using Minimarket.Application.Interfaces;
using System.Security.Claims;

namespace Minimarket.API.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/[controller]")]
public class PurchasesController : ControllerBase
{
    private readonly IPurchaseService _purchaseService;

    public PurchasesController(IPurchaseService purchaseService)
    {
        _purchaseService = purchaseService;
    }

    [HttpPost]
    public async Task<IActionResult> RegisterPurchase(PurchaseCreateDto purchaseDto)
    {
        try
        {
            var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized("Usuario no válido.");
            }

            var purchaseId = await _purchaseService.RegisterPurchaseAsync(purchaseDto, userId);
            return Ok(new { Message = "Compra registrada exitosamente", PurchaseId = purchaseId });
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpGet("providers")]
    public async Task<ActionResult<IReadOnlyList<ProviderDto>>> GetProviders()
    {
        var providers = await _purchaseService.GetProvidersAsync();
        return Ok(providers);
    }
}
