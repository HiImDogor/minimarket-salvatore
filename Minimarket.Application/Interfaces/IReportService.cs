using Minimarket.Application.DTOs;

namespace Minimarket.Application.Interfaces;

public interface IReportService
{
    Task<List<DailySalesDto>> GetDailySalesAsync(DateTime startDate, DateTime endDate);
    Task<List<TopProductDto>> GetTopProductsAsync(DateTime startDate, DateTime endDate, int topCount = 5);
}
