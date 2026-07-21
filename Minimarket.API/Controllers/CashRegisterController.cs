using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Minimarket.Application.DTOs;
using Minimarket.Application.Interfaces;
using System.Security.Claims;

namespace Minimarket.API.Controllers;

[Authorize]
[Route("api/[controller]")]
[ApiController]
public class CashRegisterController : ControllerBase
{
    private readonly ICashRegisterService _cashRegisterService;

    public CashRegisterController(ICashRegisterService cashRegisterService)
    {
        _cashRegisterService = cashRegisterService;
    }

    private int GetCurrentUserId()
    {
        var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (int.TryParse(userIdStr, out int userId)) return userId;
        return 0; // Or throw
    }

    [HttpGet("current")]
    public async Task<ActionResult<CashRegisterDto>> GetCurrentSession()
    {
        int userId = GetCurrentUserId();
        if (userId == 0) return Unauthorized();

        var session = await _cashRegisterService.GetCurrentOpenSessionAsync(userId);
        if (session == null) return NotFound("No hay caja abierta.");

        return Ok(session);
    }

    [HttpPost("open")]
    public async Task<ActionResult<CashRegisterDto>> OpenSession([FromBody] CashRegisterOpenDto openDto)
    {
        openDto.UserId = GetCurrentUserId();
        try
        {
            var result = await _cashRegisterService.OpenSessionAsync(openDto);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("close")]
    public async Task<ActionResult<CashRegisterDto>> CloseSession([FromBody] CashRegisterCloseDto closeDto)
    {
        closeDto.UserId = GetCurrentUserId();
        try
        {
            var result = await _cashRegisterService.CloseSessionAsync(closeDto);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
}
