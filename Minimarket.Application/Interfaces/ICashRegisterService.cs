using Minimarket.Application.DTOs;

namespace Minimarket.Application.Interfaces;

public interface ICashRegisterService
{
    Task<CashRegisterDto?> GetCurrentOpenSessionAsync(int userId);
    Task<CashRegisterDto> OpenSessionAsync(CashRegisterOpenDto openDto);
    Task<CashRegisterDto> CloseSessionAsync(CashRegisterCloseDto closeDto);
}
