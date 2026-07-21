using Minimarket.Application.DTOs;
using Minimarket.Application.Interfaces;
using Minimarket.Domain.Entities;
using Minimarket.Domain.Interfaces;

namespace Minimarket.Application.Services;

public class DashboardService : IDashboardService
{
    private readonly IGenericRepository<Sale> _saleRepository;
    private readonly IProductRepository _productRepository;

    public DashboardService(
        IGenericRepository<Sale> saleRepository,
        IProductRepository productRepository)
    {
        _saleRepository = saleRepository;
        _productRepository = productRepository;
    }

    public async Task<DashboardDto> GetDashboardMetricsAsync()
    {
        var allSales = await _saleRepository.GetAllAsync();
        var allProducts = await _productRepository.GetAllAsync();

        // Ventas de hoy
        var today = DateTime.UtcNow.Date;
        var todaySales = allSales.Where(s => s.SaleDate.Date == today).ToList();

        var totalSalesToday = todaySales.Sum(s => s.TotalAmount);
        var totalOrdersToday = todaySales.Count;

        // Productos
        var activeProductsCount = allProducts.Count(p => p.IsActive);
        var lowStockCount = allProducts.Count(p => p.IsActive && p.Stock <= 5);

        // Ventas Recientes
        var recentSales = allSales
            .OrderByDescending(s => s.SaleDate)
            .Take(5)
            .Select(s => new RecentSaleDto
            {
                Id = s.Id,
                SaleDate = s.SaleDate,
                Status = s.Status,
                TotalAmount = s.TotalAmount
            }).ToList();

        return new DashboardDto
        {
            TotalSalesToday = totalSalesToday,
            TotalOrdersToday = totalOrdersToday,
            ActiveProducts = activeProductsCount,
            LowStockProducts = lowStockCount,
            RecentSales = recentSales
        };
    }
}
