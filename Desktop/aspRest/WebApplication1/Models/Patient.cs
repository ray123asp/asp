using System;

namespace WebApplication1.Models;

public class Patient
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public DateOnly DateOfBirth { get; set; }
    public string ContactInfo { get; set; } = null!;
    public string MedicalRecordNumber { get; set; } = null!;
}
