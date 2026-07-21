using Minimarket.Domain.Common;
using Minimarket.Domain.Enums;

namespace Minimarket.Domain.Entities;

public class Sale : BaseEntity
{
    public DateTime SaleDate { get; set; } = DateTime.UtcNow;
    public int UserId { get; set; }
    public int? CustomerId { get; set; }
    public string DocumentType { get; set; } = string.Empty; // Ticket, Boleta, Factura
    public string? DocumentNumber { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public decimal SubTotal { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal TenderedAmount { get; set; }
    public decimal ChangeAmount { get; set; }
    public string Status { get; set; } = "Completed";
    
    public int? CashRegisterSessionId { get; set; }

    // Navigation properties
    public User User { get; set; } = null!;
    public Customer? Customer { get; set; }
    public CashRegisterSession? CashRegisterSession { get; set; }
    public ICollection<SaleDetail> SaleDetails { get; set; } = new List<SaleDetail>();
}
