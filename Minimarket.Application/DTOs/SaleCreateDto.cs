using Minimarket.Domain.Enums;

namespace Minimarket.Application.DTOs;

public class SaleCreateDto
{
    public int UserId { get; set; } = 1; // Temporal hasta tener auth
    public int? CustomerId { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public decimal TenderedAmount { get; set; }
    public List<SaleDetailCreateDto> Details { get; set; } = new();
}
