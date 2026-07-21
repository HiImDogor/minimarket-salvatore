using Minimarket.Application.DTOs;

namespace Minimarket.Application.Interfaces;

public interface IProductService
{
    Task<IReadOnlyList<ProductDto>> GetAllProductsAsync();
    Task<ProductDto?> GetProductByIdAsync(int id);
    Task<ProductDto> CreateProductAsync(ProductCreateDto productCreateDto);
    Task UpdateProductAsync(int id, ProductCreateDto productUpdateDto);
    Task DeleteProductAsync(int id);
    Task<IReadOnlyList<ProductDto>> SearchProductsAsync(string query);
    
    // Lookups
    Task<IReadOnlyList<CategoryDto>> GetCategoriesAsync();
    Task<IReadOnlyList<BrandDto>> GetBrandsAsync();
}
