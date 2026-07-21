using Minimarket.Domain.Common;

namespace Minimarket.Domain.Entities;

public class CashRegisterSession : BaseEntity
{
    public int UserId { get; set; }
    public DateTime OpenTime { get; set; } = DateTime.UtcNow;
    public DateTime? CloseTime { get; set; }
    
    public decimal InitialAmount { get; set; }
    public decimal ExpectedAmount { get; set; }
    public decimal ActualAmount { get; set; }
    public decimal Difference { get; set; }
    
    public string Status { get; set; } = "Open"; // Open, Closed
    public string? Notes { get; set; }

    // Navigation properties
    public User User { get; set; } = null!;
    public ICollection<Sale> Sales { get; set; } = new List<Sale>();
}
