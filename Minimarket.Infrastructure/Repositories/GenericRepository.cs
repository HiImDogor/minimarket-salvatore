using Microsoft.EntityFrameworkCore;
using Minimarket.Domain.Common;
using Minimarket.Domain.Interfaces;
using Minimarket.Infrastructure.Data.Context;

namespace Minimarket.Infrastructure.Repositories;

public class GenericRepository<T> : IGenericRepository<T> where T : BaseEntity
{
    protected readonly MinimarketDbContext _context;

    public GenericRepository(MinimarketDbContext context)
    {
        _context = context;
    }

    public async Task<T?> GetByIdAsync(int id)
    {
        return await _context.Set<T>().FindAsync(id);
    }

    public async Task<IReadOnlyList<T>> GetAllAsync()
    {
        return await _context.Set<T>().ToListAsync();
    }

    public async Task<T> AddAsync(T entity)
    {
        await _context.Set<T>().AddAsync(entity);
        return entity;
    }

    public void Update(T entity)
    {
        _context.Set<T>().Update(entity);
    }

    public void Delete(T entity)
    {
        // Soft delete implementation
        entity.IsDeleted = true;
        entity.IsActive = false;
        _context.Set<T>().Update(entity);
    }
}
