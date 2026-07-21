using Minimarket.Application.DTOs;
using Minimarket.Application.Interfaces;
using Minimarket.Domain.Entities;
using Minimarket.Domain.Interfaces;

namespace Minimarket.Application.Services;

public class ReportService : IReportService
{
    private readonly IGenericRepository<Sale> _saleRepository;
    private readonly IGenericRepository<SaleDetail> _saleDetailRepository;

    public ReportService(
        IGenericRepository<Sale> saleRepository,
        IGenericRepository<SaleDetail> saleDetailRepository)
    {
        _saleRepository = saleRepository;
        _saleDetailRepository = saleDetailRepository;
    }

    public async Task<List<DailySalesDto>> GetDailySalesAsync(DateTime startDate, DateTime endDate)
    {
        // Adjust dates to cover full days
        var start = startDate.Date;
        var end = endDate.Date.AddDays(1).AddTicks(-1);

        var sales = await _saleRepository.GetAllAsync();
        
        var filteredSales = sales
            .Where(s => s.SaleDate >= start && s.SaleDate <= end && s.Status == "Completed")
            .ToList();

        var dailySales = filteredSales
            .GroupBy(s => s.SaleDate.Date)
            .Select(g => new DailySalesDto
            {
                Date = g.Key,
                TotalAmount = g.Sum(s => s.TotalAmount),
                OrderCount = g.Count()
            })
            .OrderBy(d => d.Date)
            .ToList();

        return dailySales;
    }

    public async Task<List<TopProductDto>> GetTopProductsAsync(DateTime startDate, DateTime endDate, int topCount = 5)
    {
        var start = startDate.Date;
        var end = endDate.Date.AddDays(1).AddTicks(-1);

        var query = await _saleDetailRepository.GetAllAsync();
        
        // EF Core or LINQ memory manipulation
        var details = query.Where(d => d.Sale.SaleDate >= start && d.Sale.SaleDate <= end && d.Sale.Status == "Completed").ToList();

        var topProducts = details
            .GroupBy(d => new { d.ProductId, d.Product.Name, d.Product.Barcode })
            .Select(g => new TopProductDto
            {
                ProductId = g.Key.ProductId,
                ProductName = g.Key.Name,
                ProductCode = g.Key.Barcode ?? "N/A",
                QuantitySold = g.Sum(d => d.Quantity),
                TotalRevenue = g.Sum(d => d.SubTotal)
            })
            .OrderByDescending(p => p.TotalRevenue) // Or order by QuantitySold depending on preference
            .Take(topCount)
            .ToList();

        return topProducts;
    }
}
