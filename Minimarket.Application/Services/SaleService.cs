using Minimarket.Application.DTOs;
using Minimarket.Application.Interfaces;
using Minimarket.Domain.Entities;
using Minimarket.Domain.Enums;
using Minimarket.Domain.Interfaces;

namespace Minimarket.Application.Services;

public class SaleService : ISaleService
{
    private readonly IGenericRepository<Sale> _saleRepository;
    private readonly IGenericRepository<InventoryTransaction> _inventoryRepository;
    private readonly IProductRepository _productRepository;
    private readonly ICashRegisterService _cashRegisterService;
    private readonly IUnitOfWork _unitOfWork;

    public SaleService(
        IGenericRepository<Sale> saleRepository,
        IGenericRepository<InventoryTransaction> inventoryRepository,
        IProductRepository productRepository,
        ICashRegisterService cashRegisterService,
        IUnitOfWork unitOfWork)
    {
        _saleRepository = saleRepository;
        _inventoryRepository = inventoryRepository;
        _productRepository = productRepository;
        _cashRegisterService = cashRegisterService;
        _unitOfWork = unitOfWork;
    }

    public async Task<int> CreateSaleAsync(SaleCreateDto saleDto)
    {
        if (saleDto.Details == null || !saleDto.Details.Any())
            throw new Exception("La venta debe contener al menos un producto.");

        var currentSession = await _cashRegisterService.GetCurrentOpenSessionAsync(saleDto.UserId);
        if (currentSession == null)
            throw new Exception("Debes abrir caja antes de registrar una venta.");

        var sale = new Sale
        {
            UserId = saleDto.UserId,
            CustomerId = saleDto.CustomerId,
            PaymentMethod = saleDto.PaymentMethod,
            TenderedAmount = saleDto.TenderedAmount,
            SaleDate = DateTime.UtcNow,
            DocumentType = "Boleta",
            CashRegisterSessionId = currentSession.Id
        };

        decimal subTotal = 0;
        decimal taxAmount = 0;

        foreach (var item in saleDto.Details)
        {
            var product = await _productRepository.GetByIdAsync(item.ProductId);
            if (product == null)
                throw new Exception($"Producto con ID {item.ProductId} no encontrado.");

            if (product.Stock < item.Quantity)
                throw new Exception($"Stock insuficiente para {product.Name}. Disponible: {product.Stock}");

            // Descontar stock
            product.Stock -= item.Quantity;
            _productRepository.Update(product);

            // Calcular valores
            var itemSubTotal = product.SalePrice * item.Quantity;
            var itemTax = itemSubTotal * (product.TaxRate / 100);

            subTotal += itemSubTotal;
            taxAmount += itemTax;

            var saleDetail = new SaleDetail
            {
                ProductId = product.Id,
                Quantity = item.Quantity,
                UnitPrice = product.SalePrice,
                TaxRate = product.TaxRate,
                SubTotal = itemSubTotal,
                Total = itemSubTotal + itemTax
            };
            
            sale.SaleDetails.Add(saleDetail);

            // Registrar en inventario
            var inventoryTx = new InventoryTransaction
            {
                ProductId = product.Id,
                TransactionType = TransactionType.Out,
                Quantity = item.Quantity,
                StockAfterTransaction = product.Stock,
                Reference = "Venta POS",
                UserId = sale.UserId,
                TransactionDate = DateTime.UtcNow
            };
            await _inventoryRepository.AddAsync(inventoryTx);
        }

        sale.SubTotal = subTotal;
        sale.TaxAmount = taxAmount;
        sale.TotalAmount = subTotal + taxAmount;
        sale.ChangeAmount = saleDto.TenderedAmount - sale.TotalAmount;

        if (sale.ChangeAmount < 0)
            throw new Exception("El monto recibido es menor al total de la venta.");

        await _saleRepository.AddAsync(sale);
        await _unitOfWork.SaveChangesAsync();

        return sale.Id;
    }

    public async Task<SaleDto?> GetSaleByIdAsync(int id)
    {
        var sale = await _saleRepository.GetByIdAsync(id);
        if (sale == null) return null;

        var allProducts = await _productRepository.GetAllAsync();
        
        // Cargar los detalles manualmente porque no tenemos .Include() aquí
        // Nota: asumiendo que el repositorio base carga la colección SaleDetails (o la cargamos de la DB)
        // En una app real, el GetByIdAsync de SaleRepository haría el Include.
        // Pero dado que los detalles podrían no estar cargados, busquemos los detalles de inventario o asumamos que la navegación funciona.
        
        var dto = new SaleDto
        {
            Id = sale.Id,
            SaleDate = sale.SaleDate,
            DocumentType = sale.DocumentType,
            DocumentNumber = sale.DocumentNumber,
            PaymentMethod = sale.PaymentMethod,
            SubTotal = sale.SubTotal,
            TaxAmount = sale.TaxAmount,
            DiscountAmount = sale.DiscountAmount,
            TotalAmount = sale.TotalAmount,
            TenderedAmount = sale.TenderedAmount,
            ChangeAmount = sale.ChangeAmount,
            Status = sale.Status,
            CashRegisterSessionId = sale.CashRegisterSessionId,
            Details = sale.SaleDetails.Select(d => {
                var product = allProducts.FirstOrDefault(p => p.Id == d.ProductId);
                return new SaleDetailDto
                {
                    Id = d.Id,
                    ProductId = d.ProductId,
                    ProductName = product?.Name ?? "Producto Desconocido",
                    ProductCode = product?.Barcode ?? "",
                    Quantity = d.Quantity,
                    UnitPrice = d.UnitPrice,
                    SubTotal = d.SubTotal,
                    Total = d.Total
                };
            }).ToList()
        };

        return dto;
    }
}
