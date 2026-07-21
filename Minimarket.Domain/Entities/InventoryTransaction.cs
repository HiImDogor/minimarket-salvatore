using Minimarket.Domain.Common;
using Minimarket.Domain.Enums;

namespace Minimarket.Domain.Entities;

public class InventoryTransaction : BaseEntity
{
    public int ProductId { get; set; }
    public TransactionType TransactionType { get; set; }
    public int Quantity { get; set; }
    public int StockAfterTransaction { get; set; }
    public DateTime TransactionDate { get; set; } = DateTime.UtcNow;
    public string? Reference { get; set; }
    public int UserId { get; set; }
    public string? Notes { get; set; }
    
    // Navigation properties
    public Product Product { get; set; } = null!;
    public User User { get; set; } = null!;
}
