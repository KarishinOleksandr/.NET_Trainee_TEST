using Microsoft.EntityFrameworkCore;
using Test_.NET.Models;

namespace Test_.NET.Data
{
    public class TestDbContext: DbContext
    {
        public TestDbContext(DbContextOptions<TestDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
    }
}
