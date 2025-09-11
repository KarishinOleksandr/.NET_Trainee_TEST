using System.Diagnostics;
using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Test_.NET.Data;
using Test_.NET.Models;

namespace Test_.NET.Controllers
{
    public class HomeController : Controller
    {
        private readonly TestDbContext _context;

        public HomeController(TestDbContext context)
        {
            _context = context;
        }


        [HttpGet]
        public async Task<IActionResult> Index()
        {
            return View(await _context.Users.ToListAsync());
        }

        [HttpPost]
        public async Task<IActionResult> Update([FromBody]User user)
        {
            if(!ModelState.IsValid) { return BadRequest("Input data is invalid"); }
            var existed = await _context.Users.FindAsync(user.Id);
            if (existed == null) { return NotFound(); };

            existed.Name = user.Name;
            existed.DateOfBirth = user.DateOfBirth;
            existed.Married = user.Married;
            existed.Phone = user.Phone;
            existed.Salary = user.Salary;

            await _context.SaveChangesAsync();
            return Ok();
        }

        [HttpGet]
        public async Task<IActionResult> Delete(Guid id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
