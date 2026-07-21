using AutoMapper;
using Minimarket.Application.DTOs;
using Minimarket.Domain.Entities;

namespace Minimarket.Application.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<Product, ProductDto>()
            .ForMember(d => d.CategoryName, o => o.MapFrom(s => s.Category != null ? s.Category.Name : null))
            .ForMember(d => d.BrandName, o => o.MapFrom(s => s.Brand != null ? s.Brand.Name : null));
            
        CreateMap<ProductCreateDto, Product>();
        
        CreateMap<Category, CategoryDto>();
        CreateMap<Brand, BrandDto>();
        
        CreateMap<User, UserDto>()
            .ForMember(d => d.RoleName, o => o.MapFrom(s => s.Role != null ? s.Role.Name : null));
    }
}
