using Minimarket.Application.DTOs;
using Minimarket.Application.Interfaces;
using Minimarket.Domain.Entities;
using Minimarket.Domain.Enums;
using Minimarket.Domain.Interfaces;

namespace Minimarket.Application.Services;

public class CashRegisterService : ICashRegisterService
{
    private readonly IGenericRepository<CashRegisterSession> _cashRegisterRepo;
    private readonly IGenericRepository<Sale> _saleRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CashRegisterService(
        IGenericRepository<CashRegisterSession> cashRegisterRepo,
        IGenericRepository<Sale> saleRepository,
        IUnitOfWork unitOfWork)
    {
        _cashRegisterRepo = cashRegisterRepo;
        _saleRepository = saleRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<CashRegisterDto?> GetCurrentOpenSessionAsync(int userId)
    {
        var allSessions = await _cashRegisterRepo.GetAllAsync();
        var currentSession = allSessions.FirstOrDefault(s => s.UserId == userId && s.Status == "Open");

        if (currentSession == null) return null;

        return MapToDto(currentSession);
    }

    public async Task<CashRegisterDto> OpenSessionAsync(CashRegisterOpenDto openDto)
    {
        var currentSession = await GetCurrentOpenSessionAsync(openDto.UserId);
        if (currentSession != null)
            throw new Exception("El usuario ya tiene una caja abierta.");

        var newSession = new CashRegisterSession
        {
            UserId = openDto.UserId,
            InitialAmount = openDto.InitialAmount,
            ExpectedAmount = openDto.InitialAmount,
            Status = "Open",
            OpenTime = DateTime.UtcNow
        };

        await _cashRegisterRepo.AddAsync(newSession);
        await _unitOfWork.SaveChangesAsync();

        return MapToDto(newSession);
    }

    public async Task<CashRegisterDto> CloseSessionAsync(CashRegisterCloseDto closeDto)
    {
        var allSessions = await _cashRegisterRepo.GetAllAsync();
        var currentSession = allSessions.FirstOrDefault(s => s.UserId == closeDto.UserId && s.Status == "Open");

        if (currentSession == null)
            throw new Exception("No hay ninguna caja abierta para este usuario.");

        // Calcular Expected Amount: Initial + Total Sales in Cash during this session
        var allSales = await _saleRepository.GetAllAsync();
        var cashSales = allSales
            .Where(s => s.CashRegisterSessionId == currentSession.Id && s.PaymentMethod == PaymentMethod.Cash)
            .Sum(s => s.TotalAmount);

        currentSession.ExpectedAmount = currentSession.InitialAmount + cashSales;
        currentSession.ActualAmount = closeDto.ActualAmount;
        currentSession.Difference = currentSession.ActualAmount - currentSession.ExpectedAmount;
        currentSession.Status = "Closed";
        currentSession.CloseTime = DateTime.UtcNow;
        currentSession.Notes = closeDto.Notes;

        _cashRegisterRepo.Update(currentSession);
        await _unitOfWork.SaveChangesAsync();

        return MapToDto(currentSession);
    }

    private CashRegisterDto MapToDto(CashRegisterSession entity)
    {
        return new CashRegisterDto
        {
            Id = entity.Id,
            UserId = entity.UserId,
            OpenTime = entity.OpenTime,
            CloseTime = entity.CloseTime,
            InitialAmount = entity.InitialAmount,
            ExpectedAmount = entity.ExpectedAmount,
            ActualAmount = entity.ActualAmount,
            Difference = entity.Difference,
            Status = entity.Status
        };
    }
}
