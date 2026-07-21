using Minimarket.Domain.Common;

namespace Minimarket.Domain.Entities;

public class PurchaseDetail : BaseEntity
{
    public int PurchaseId { get; set; }
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Total { get; set; }
    
    // Navigation properties
    public Purchase Purchase { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
