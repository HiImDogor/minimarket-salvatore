using Minimarket.Application.DTOs;

namespace Minimarket.Application.Interfaces;

public interface IInventoryService
{
    Task<IReadOnlyList<ProductDto>> GetLowStockProductsAsync(int threshold = 5);
    Task<IReadOnlyList<InventoryTransactionDto>> GetProductKardexAsync(int productId);
}
