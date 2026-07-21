using Minimarket.Application.DTOs;

namespace Minimarket.Application.Interfaces;

public interface ISaleService
{
    Task<int> CreateSaleAsync(SaleCreateDto saleDto);
    Task<SaleDto?> GetSaleByIdAsync(int id);
}
