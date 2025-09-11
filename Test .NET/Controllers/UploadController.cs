using CsvHelper;
using CsvHelper.Configuration;
using Microsoft.AspNetCore.Mvc;
using System.Globalization;
using Test_.NET.Data;
using Test_.NET.Models;

namespace Test_.NET.Controllers
{
    public class UploadController : Controller
    {
        private readonly TestDbContext _context;

        public UploadController(TestDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult Upload()
        {
            return View();
        }

        [HttpPost]
        public async Task<IActionResult> Upload(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest("No file was uploaded");
            }

            using var stream = new StreamReader(file.OpenReadStream());
            using var csv = new CsvReader(stream, new CsvConfiguration(CultureInfo.InvariantCulture)
            {
                Delimiter = ";"
            });

            var record = csv.GetRecords<User>().ToList();

            foreach (var user in record)
            {
                if (!TryValidateModel(user)) { return BadRequest("File has incorect field"); }
                await _context.AddAsync(user);
            }

            await _context.SaveChangesAsync();

            return RedirectToAction("Index", "Home");
        }
    }
}
