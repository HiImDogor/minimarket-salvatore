using AutoMapper;
using Minimarket.Application.DTOs;
using Minimarket.Application.Interfaces;
using Minimarket.Domain.Entities;
using Minimarket.Domain.Interfaces;

namespace Minimarket.Application.Services;

public class InventoryService : IInventoryService
{
    private readonly IProductRepository _productRepository;
    private readonly IGenericRepository<InventoryTransaction> _inventoryTransactionRepository;
    private readonly IMapper _mapper;

    public InventoryService(
        IProductRepository productRepository,
        IGenericRepository<InventoryTransaction> inventoryTransactionRepository,
        IMapper mapper)
    {
        _productRepository = productRepository;
        _inventoryTransactionRepository = inventoryTransactionRepository;
        _mapper = mapper;
    }

    public async Task<IReadOnlyList<ProductDto>> GetLowStockProductsAsync(int threshold = 5)
    {
        var products = await _productRepository.GetAllWithDetailsAsync();
        var lowStockProducts = products.Where(p => p.Stock <= threshold).ToList();
        return _mapper.Map<IReadOnlyList<ProductDto>>(lowStockProducts);
    }

    public async Task<IReadOnlyList<InventoryTransactionDto>> GetProductKardexAsync(int productId)
    {
        var allTransactions = await _inventoryTransactionRepository.GetAllAsync();
        
        // Asumiendo que GetAllAsync() no tiene filtrado, filtramos en memoria. 
        // En producción deberíamos tener un método GetByProductId en un repository específico.
        var productTransactions = allTransactions
            .Where(t => t.ProductId == productId)
            .OrderByDescending(t => t.TransactionDate)
            .ToList();

        return productTransactions.Select(t => new InventoryTransactionDto
        {
            Id = t.Id,
            ProductId = t.ProductId,
            Type = t.TransactionType.ToString(),
            Quantity = t.Quantity,
            Reference = t.Reference ?? string.Empty,
            Notes = t.Notes,
            CreatedAt = t.TransactionDate
        }).ToList();
    }
}
