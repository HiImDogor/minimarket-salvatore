namespace Minimarket.Application.DTOs;

public class DashboardDto
{
    public decimal TotalSalesToday { get; set; }
    public int TotalOrdersToday { get; set; }
    public int ActiveProducts { get; set; }
    public int LowStockProducts { get; set; }
    public List<RecentSaleDto> RecentSales { get; set; } = new List<RecentSaleDto>();
}

public class RecentSaleDto
{
    public int Id { get; set; }
    public DateTime SaleDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
}
