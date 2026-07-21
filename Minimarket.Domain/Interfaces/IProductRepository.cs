using Minimarket.Domain.Entities;

namespace Minimarket.Domain.Interfaces;

public interface IProductRepository : IGenericRepository<Product>
{
    Task<Product?> GetByCodeAsync(string code);
    Task<Product?> GetByBarcodeAsync(string barcode);
    Task<IReadOnlyList<Product>> GetAllWithDetailsAsync();
    Task<IReadOnlyList<Product>> SearchAsync(string query);
}
