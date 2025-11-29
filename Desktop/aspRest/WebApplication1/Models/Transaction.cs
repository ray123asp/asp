using System;

namespace WebApplication1.Models;

public class Transaction
{
    public int Id { get; set; }

    // Foreign key to Patient
    public int PatientId { get; set; }
    public Patient? Patient { get; set; }

    public string ServiceType { get; set; } = null!;
    public decimal Amount { get; set; }
    public DateOnly Date { get; set; }
    public string Status { get; set; } = null!; // "Paid" or "Unpaid"
}
