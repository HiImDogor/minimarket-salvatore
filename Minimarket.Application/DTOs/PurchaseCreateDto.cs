using System.ComponentModel.DataAnnotations;

namespace Minimarket.Application.DTOs;

public class PurchaseCreateDto
{
    [Required]
    public int ProviderId { get; set; }

    public string? OrderNumber { get; set; }

    public string? Notes { get; set; }

    [Required]
    [MinLength(1, ErrorMessage = "La compra debe tener al menos un producto.")]
    public List<PurchaseDetailCreateDto> Details { get; set; } = new List<PurchaseDetailCreateDto>();
}
