using Minimarket.Domain.Enums;

namespace Minimarket.Application.DTOs;

public class SaleDetailDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string ProductCode { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal SubTotal { get; set; }
    public decimal Total { get; set; }
}

public class SaleDto
{
    public int Id { get; set; }
    public DateTime SaleDate { get; set; }
    public string DocumentType { get; set; } = string.Empty;
    public string? DocumentNumber { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public decimal SubTotal { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal TenderedAmount { get; set; }
    public decimal ChangeAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    
    public int? CashRegisterSessionId { get; set; }
    
    public List<SaleDetailDto> Details { get; set; } = new List<SaleDetailDto>();
}
