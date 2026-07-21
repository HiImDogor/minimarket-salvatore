using Minimarket.Application.DTOs;

namespace Minimarket.Application.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> LoginAsync(LoginDto loginDto);
}
