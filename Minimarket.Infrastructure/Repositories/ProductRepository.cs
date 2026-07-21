using Microsoft.EntityFrameworkCore;
using Minimarket.Domain.Entities;
using Minimarket.Domain.Interfaces;
using Minimarket.Infrastructure.Data.Context;

namespace Minimarket.Infrastructure.Repositories;

public class ProductRepository : GenericRepository<Product>, IProductRepository
{
    public ProductRepository(MinimarketDbContext context) : base(context)
    {
    }

    public async Task<Product?> GetByCodeAsync(string code)
    {
        return await _context.Products
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .FirstOrDefaultAsync(p => p.Code == code);
    }

    public async Task<Product?> GetByBarcodeAsync(string barcode)
    {
        return await _context.Products
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .FirstOrDefaultAsync(p => p.Barcode == barcode);
    }

    public async Task<IReadOnlyList<Product>> GetAllWithDetailsAsync()
    {
        return await _context.Products
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .ToListAsync();
    }

    public async Task<IReadOnlyList<Product>> SearchAsync(string query)
    {
        query = query.ToLower();
        return await _context.Products
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Where(p => p.IsActive && !p.IsDeleted &&
                        (p.Name.ToLower().Contains(query) || 
                         p.Code.ToLower().Contains(query) || 
                         (p.Barcode != null && p.Barcode.ToLower().Contains(query))))
            .Take(20)
            .ToListAsync();
    }
}
