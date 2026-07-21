using Minimarket.Domain.Common;

namespace Minimarket.Domain.Entities;

public class Purchase : BaseEntity
{
    public DateTime PurchaseDate { get; set; } = DateTime.UtcNow;
    public int ProviderId { get; set; }
    public int UserId { get; set; }
    public string? OrderNumber { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = "Completed";
    public string? Notes { get; set; }
    
    // Navigation properties
    public Provider Provider { get; set; } = null!;
    public User User { get; set; } = null!;
    public ICollection<PurchaseDetail> PurchaseDetails { get; set; } = new List<PurchaseDetail>();
}
