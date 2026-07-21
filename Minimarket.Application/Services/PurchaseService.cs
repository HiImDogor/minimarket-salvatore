using Minimarket.Application.DTOs;
using Minimarket.Application.Interfaces;
using Minimarket.Domain.Entities;
using Minimarket.Domain.Enums;
using Minimarket.Domain.Interfaces;

namespace Minimarket.Application.Services;

public class PurchaseService : IPurchaseService
{
    private readonly IGenericRepository<Purchase> _purchaseRepository;
    private readonly IProductRepository _productRepository;
    private readonly IGenericRepository<Provider> _providerRepository;
    private readonly IGenericRepository<InventoryTransaction> _inventoryTransactionRepository;
    private readonly IUnitOfWork _unitOfWork;

    public PurchaseService(
        IGenericRepository<Purchase> purchaseRepository,
        IProductRepository productRepository,
        IGenericRepository<Provider> providerRepository,
        IGenericRepository<InventoryTransaction> inventoryTransactionRepository,
        IUnitOfWork unitOfWork)
    {
        _purchaseRepository = purchaseRepository;
        _productRepository = productRepository;
        _providerRepository = providerRepository;
        _inventoryTransactionRepository = inventoryTransactionRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<int> RegisterPurchaseAsync(PurchaseCreateDto purchaseCreateDto, int userId)
    {
        var purchase = new Purchase
        {
            ProviderId = purchaseCreateDto.ProviderId,
            UserId = userId,
            OrderNumber = purchaseCreateDto.OrderNumber,
            Notes = purchaseCreateDto.Notes,
            TotalAmount = purchaseCreateDto.Details.Sum(d => d.Quantity * d.UnitPrice)
        };

        foreach (var detailDto in purchaseCreateDto.Details)
        {
            var product = await _productRepository.GetByIdAsync(detailDto.ProductId);
            if (product == null) throw new Exception($"Producto ID {detailDto.ProductId} no encontrado.");

            // Aumentar stock del producto
            product.Stock += detailDto.Quantity;
            
            // Actualizar precio de compra (opcional, pero buena práctica)
            product.PurchasePrice = detailDto.UnitPrice;
            
            _productRepository.Update(product);

            // Agregar detalle a la compra
            purchase.PurchaseDetails.Add(new PurchaseDetail
            {
                ProductId = detailDto.ProductId,
                Quantity = detailDto.Quantity,
                UnitPrice = detailDto.UnitPrice,
                Total = detailDto.Quantity * detailDto.UnitPrice
            });

            // Generar transacción de inventario (Kárdex)
            var transaction = new InventoryTransaction
            {
                ProductId = product.Id,
                TransactionType = TransactionType.In,
                Quantity = detailDto.Quantity,
                StockAfterTransaction = product.Stock,
                Reference = $"Compra a Proveedor {(purchaseCreateDto.OrderNumber ?? "S/N")}",
                UserId = userId,
                TransactionDate = DateTime.UtcNow
            };

            await _inventoryTransactionRepository.AddAsync(transaction);
        }

        await _purchaseRepository.AddAsync(purchase);
        await _unitOfWork.SaveChangesAsync();

        return purchase.Id;
    }

    public async Task<IReadOnlyList<ProviderDto>> GetProvidersAsync()
    {
        var providers = await _providerRepository.GetAllAsync();
        return providers.Select(p => new ProviderDto
        {
            Id = p.Id,
            BusinessName = p.BusinessName,
            RUT = p.RUT
        }).ToList();
    }
}
