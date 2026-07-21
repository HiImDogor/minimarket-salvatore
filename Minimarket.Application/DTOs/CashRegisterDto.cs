namespace Minimarket.Application.DTOs;

public class CashRegisterDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public DateTime OpenTime { get; set; }
    public DateTime? CloseTime { get; set; }
    public decimal InitialAmount { get; set; }
    public decimal ExpectedAmount { get; set; }
    public decimal ActualAmount { get; set; }
    public decimal Difference { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class CashRegisterOpenDto
{
    public int UserId { get; set; }
    public decimal InitialAmount { get; set; }
}

public class CashRegisterCloseDto
{
    public int UserId { get; set; }
    public decimal ActualAmount { get; set; }
    public string? Notes { get; set; }
}
