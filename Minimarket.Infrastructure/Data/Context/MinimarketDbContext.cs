using Microsoft.EntityFrameworkCore;
using Minimarket.Domain.Common;
using Minimarket.Domain.Entities;
using System;

namespace Minimarket.Infrastructure.Data.Context;

public class MinimarketDbContext : DbContext
{
    public MinimarketDbContext(DbContextOptions<MinimarketDbContext> options) : base(options)
    {
    }

    public DbSet<Category> Categories { get; set; } = null!;
    public DbSet<Brand> Brands { get; set; } = null!;
    public DbSet<Product> Products { get; set; } = null!;
    public DbSet<User> Users { get; set; } = null!;
    public DbSet<Role> Roles { get; set; } = null!;
    public DbSet<Customer> Customers { get; set; } = null!;
    public DbSet<Provider> Providers { get; set; } = null!;
    public DbSet<Sale> Sales { get; set; } = null!;
    public DbSet<SaleDetail> SaleDetails { get; set; } = null!;
    public DbSet<Purchase> Purchases { get; set; } = null!;
    public DbSet<PurchaseDetail> PurchaseDetails { get; set; } = null!;
    public DbSet<InventoryTransaction> InventoryTransactions { get; set; } = null!;
    public DbSet<CashRegisterSession> CashRegisterSessions { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configuración de precisión decimal automática
        foreach (var property in modelBuilder.Model.GetEntityTypes()
                     .SelectMany(t => t.GetProperties())
                     .Where(p => p.ClrType == typeof(decimal) || p.ClrType == typeof(decimal?)))
        {
            property.SetPrecision(18);
            property.SetScale(2);
        }

        // Soft delete global query filters
        modelBuilder.Entity<Category>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Brand>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Product>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<User>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Customer>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Provider>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Sale>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Purchase>().HasQueryFilter(e => !e.IsDeleted);

        // Seed Data
        var seedDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc);

        modelBuilder.Entity<Category>().HasData(
            new Category { Id = 1, Name = "Abarrotes", Description = "Productos de primera necesidad", IsActive = true, IsDeleted = false, CreatedAt = seedDate },
            new Category { Id = 2, Name = "Lácteos", Description = "Leche, quesos, yogures", IsActive = true, IsDeleted = false, CreatedAt = seedDate },
            new Category { Id = 3, Name = "Bebidas", Description = "Aguas, gaseosas, jugos", IsActive = true, IsDeleted = false, CreatedAt = seedDate },
            new Category { Id = 4, Name = "Limpieza", Description = "Artículos para el hogar", IsActive = true, IsDeleted = false, CreatedAt = seedDate }
        );

        modelBuilder.Entity<Provider>().HasData(
            new Provider { Id = 1, BusinessName = "Proveedor General", RUT = "11111111-1", ContactName = "Ventas", IsActive = true, IsDeleted = false, CreatedAt = seedDate }
        );

        modelBuilder.Entity<Brand>().HasData(
            new Brand { Id = 1, Name = "Genérico", Description = "Sin marca específica", IsActive = true, IsDeleted = false, CreatedAt = seedDate },
            new Brand { Id = 2, Name = "Coca Cola", Description = "Bebidas", IsActive = true, IsDeleted = false, CreatedAt = seedDate },
            new Brand { Id = 3, Name = "Soprole", Description = "Lácteos", IsActive = true, IsDeleted = false, CreatedAt = seedDate },
            new Brand { Id = 4, Name = "Clorox", Description = "Limpieza", IsActive = true, IsDeleted = false, CreatedAt = seedDate }
        );

        modelBuilder.Entity<Role>().HasData(
            new Role { Id = 1, Name = "Administrador", Description = "Acceso total", IsActive = true, IsDeleted = false, CreatedAt = seedDate },
            new Role { Id = 2, Name = "Cajero", Description = "Solo Punto de Venta", IsActive = true, IsDeleted = false, CreatedAt = seedDate }
        );

        modelBuilder.Entity<User>().HasData(
            new User { Id = 1, RoleId = 1, FirstName = "Admin", LastName = "Sistema", Email = "admin@minimarket.com", PasswordHash = "$2a$11$sWsYenVGPt.gVcMN1n9qkOhIWOnusSlWOxBQc0/g3TMAV7VsXtF6G", IsActive = true, IsDeleted = false, CreatedAt = seedDate }
        );
    }
}
