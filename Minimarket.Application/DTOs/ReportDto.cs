namespace Minimarket.Application.DTOs;

public class DailySalesDto
{
    public DateTime Date { get; set; }
    public decimal TotalAmount { get; set; }
    public int OrderCount { get; set; }
}

public class TopProductDto
{
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string ProductCode { get; set; } = string.Empty;
    public int QuantitySold { get; set; }
    public decimal TotalRevenue { get; set; }
}
