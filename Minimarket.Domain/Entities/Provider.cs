using Minimarket.Domain.Common;

namespace Minimarket.Domain.Entities;

public class Provider : BaseEntity
{
    public string BusinessName { get; set; } = string.Empty;
    public string RUT { get; set; } = string.Empty;
    public string? ContactName { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    
    // Navigation properties
    public ICollection<Purchase> Purchases { get; set; } = new List<Purchase>();
}
