using Minimarket.Domain.Common;

namespace Minimarket.Domain.Entities;

public class User : BaseEntity
{
    public int RoleId { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    
    // Navigation properties
    public Role Role { get; set; } = null!;
}
