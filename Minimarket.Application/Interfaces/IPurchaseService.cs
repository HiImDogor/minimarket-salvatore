using Minimarket.Application.DTOs;

namespace Minimarket.Application.Interfaces;

public interface IPurchaseService
{
    Task<int> RegisterPurchaseAsync(PurchaseCreateDto purchaseCreateDto, int userId);
    Task<IReadOnlyList<ProviderDto>> GetProvidersAsync();
}
