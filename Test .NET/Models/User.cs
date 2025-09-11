using CsvHelper.Configuration.Attributes;
using System.ComponentModel.DataAnnotations;

namespace Test_.NET.Models
{
    public class User
    {
        [Optional]
        public Guid Id {  get; set; }

        [Required, StringLength(40)]
        public string Name { get; set; }

        [DataType(DataType.Date)]
        public DateOnly DateOfBirth { get; set; }

        [Required]
        public bool Married { get; set; }

        [Required, Phone]
        public string Phone { get; set; }

        [Required, Range(0, int.MaxValue)]
        public decimal Salary { get; set; }
    }
}
