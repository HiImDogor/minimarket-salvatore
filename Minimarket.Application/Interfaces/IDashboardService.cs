using Minimarket.Application.DTOs;

namespace Minimarket.Application.Interfaces;

public interface IDashboardService
{
    Task<DashboardDto> GetDashboardMetricsAsync();
}
