using Minimarket.Domain.Interfaces;
using Minimarket.Infrastructure.Data.Context;

namespace Minimarket.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly MinimarketDbContext _context;

    public UnitOfWork(MinimarketDbContext context)
    {
        _context = context;
    }

    public async Task<int> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync();
    }

    public void Dispose()
    {
        _context.Dispose();
    }
}
