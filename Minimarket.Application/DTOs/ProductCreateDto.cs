namespace Minimarket.Application.DTOs;

public class ProductCreateDto
{
    public string Code { get; set; } = string.Empty;
    public string? Barcode { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int CategoryId { get; set; }
    public int BrandId { get; set; }
    public decimal PurchasePrice { get; set; }
    public decimal SalePrice { get; set; }
    public decimal TaxRate { get; set; }
    public int Stock { get; set; }
    public int MinStock { get; set; }
    public string? ImageUrl { get; set; }
}
