using Microsoft.EntityFrameworkCore;
using WebApplication1.Data;
using WebApplication1.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddOpenApi();
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlite("Data Source=patients.db"));

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

// Seed database with initial patients
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.EnsureCreated();

    if (!db.Patients.Any())
    {
        db.Patients.AddRange(
            new Patient
            {
                Name = "John Doe",
                DateOfBirth = new DateOnly(1985, 6, 15),
                ContactInfo = "555-1234",
                MedicalRecordNumber = "MRN001"
            },
            new Patient
            {
                Name = "Jane Smith",
                DateOfBirth = new DateOnly(1990, 9, 20),
                ContactInfo = "555-5678",
                MedicalRecordNumber = "MRN002"
            }
        );
        db.SaveChanges();
    }

    // Seed transactions
    if (!db.Set<WebApplication1.Models.Transaction>().Any())
    {
        var john = db.Patients.FirstOrDefault(p => p.Name == "John Doe");
        var jane = db.Patients.FirstOrDefault(p => p.Name == "Jane Smith");

        if (john != null && jane != null)
        {
            db.Set<WebApplication1.Models.Transaction>().AddRange(
                new WebApplication1.Models.Transaction
                {
                    PatientId = john.Id,
                    ServiceType = "Consultation",
                    Amount = 100m,
                    Date = new DateOnly(2025, 11, 01),
                    Status = "Paid"
                },
                new WebApplication1.Models.Transaction
                {
                    PatientId = jane.Id,
                    ServiceType = "X-Ray",
                    Amount = 250m,
                    Date = new DateOnly(2025, 11, 05),
                    Status = "Unpaid"
                }
            );
            db.SaveChanges();
        }
    }
}

// CRUD endpoints for Patient
app.MapGet("/patients", async (ApplicationDbContext db) =>
    await db.Patients.ToListAsync());

app.MapGet("/patients/{id:int}", async (int id, ApplicationDbContext db) =>
    await db.Patients.FindAsync(id) is Patient patient ? Results.Ok(patient) : Results.NotFound());

app.MapPost("/patients", async (Patient patient, ApplicationDbContext db) =>
{
    db.Patients.Add(patient);
    await db.SaveChangesAsync();
    return Results.Created($"/patients/{patient.Id}", patient);
});

app.MapPut("/patients/{id:int}", async (int id, Patient input, ApplicationDbContext db) =>
{
    var patient = await db.Patients.FindAsync(id);
    if (patient == null) return Results.NotFound();

    patient.Name = input.Name;
    patient.DateOfBirth = input.DateOfBirth;
    patient.ContactInfo = input.ContactInfo;
    patient.MedicalRecordNumber = input.MedicalRecordNumber;

    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.MapDelete("/patients/{id:int}", async (int id, ApplicationDbContext db) =>
{
    var patient = await db.Patients.FindAsync(id);
    if (patient == null) return Results.NotFound();

    db.Patients.Remove(patient);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

// Transactions CRUD
app.MapGet("/transactions", async (ApplicationDbContext db) =>
    await db.Transactions.Include(t => t.Patient).ToListAsync());

app.MapGet("/transactions/{id:int}", async (int id, ApplicationDbContext db) =>
    await db.Transactions.Include(t => t.Patient).FirstOrDefaultAsync(t => t.Id == id) is WebApplication1.Models.Transaction tx ? Results.Ok(tx) : Results.NotFound());

app.MapPost("/transactions", async (WebApplication1.Models.Transaction tx, ApplicationDbContext db) =>
{
    db.Transactions.Add(tx);
    await db.SaveChangesAsync();
    return Results.Created($"/transactions/{tx.Id}", tx);
});

app.MapPut("/transactions/{id:int}", async (int id, WebApplication1.Models.Transaction input, ApplicationDbContext db) =>
{
    var tx = await db.Transactions.FindAsync(id);
    if (tx == null) return Results.NotFound();

    tx.PatientId = input.PatientId;
    tx.ServiceType = input.ServiceType;
    tx.Amount = input.Amount;
    tx.Date = input.Date;
    tx.Status = input.Status;

    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.MapDelete("/transactions/{id:int}", async (int id, ApplicationDbContext db) =>
{
    var tx = await db.Transactions.FindAsync(id);
    if (tx == null) return Results.NotFound();

    db.Transactions.Remove(tx);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

// Dashboard endpoints
app.MapGet("/dashboard/summary", async (ApplicationDbContext db) =>
{
    var totalTransactions = await db.Transactions.CountAsync();
    // SQLite does not support SUM over decimal in SQL translation; aggregate in memory
    var allTx = await db.Transactions.Include(t => t.Patient).ToListAsync();
    var totalRevenue = allTx.Sum(t => t.Amount);

    var recent = allTx
        .OrderByDescending(t => t.Date)
        .Take(5)
        .Select(t => new
        {
            t.Id,
            PatientName = t.Patient!.Name,
            t.ServiceType,
            Amount = t.Amount,
            Date = t.Date.ToString("yyyy-MM-dd"),
            t.Status
        })
        .ToList();

    return Results.Ok(new { totalTransactions, totalRevenue, recentTransactions = recent });
});

app.MapGet("/dashboard/monthly-revenue", async (ApplicationDbContext db) =>
{
    var today = DateOnly.FromDateTime(DateTime.UtcNow);
    var months = Enumerable.Range(0, 12)
        .Select(i => today.AddMonths(-11 + i))
        .ToList();
    // Aggregate monthly revenue in memory to avoid SQLite decimal SUM translation issues
    var all = await db.Transactions.ToListAsync();
    var groups = all
        .GroupBy(t => new { Year = t.Date.Year, Month = t.Date.Month })
        .Select(g => new { g.Key.Year, g.Key.Month, Total = g.Sum(x => x.Amount) })
        .ToList();

    var dict = groups.ToDictionary(g => $"{g.Year}-{g.Month}", g => g.Total);

    var result = months.Select(m => new
    {
        label = m.ToString("yyyy-MM"),
        total = dict.TryGetValue($"{m.Year}-{m.Month}", out var v) ? v : 0m
    }).ToList();

    return Results.Ok(result);
});

app.Run();

