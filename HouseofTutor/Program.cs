//var builder = WebApplication.CreateBuilder(args);

//// Add services to the container.

//builder.Services.AddControllers();
//// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
//builder.Services.AddOpenApi();

//var app = builder.Build();

//// Configure the HTTP request pipeline.
//if (app.Environment.IsDevelopment())
//{
//    app.MapOpenApi();
//}

//app.UseHttpsRedirection();

//app.UseAuthorization();

//app.MapControllers();

//app.Run();

using HouseofTutor.Models;
using HouseofTutor.Services; // 👈 Ensure karein ke GeoService ka namespace yahan ho
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);
var jwtSettings = builder.Configuration.GetSection("Jwt");

// -------------------------
// JWT Authentication
// -------------------------
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = false;
        options.SaveToken = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSettings["Key"] ?? "A_Very_Long_Default_Key_For_Testing_32_Chars")
            )
        };
    });

// -------------------------
// 1️⃣ Add services to the container
// -------------------------
builder.Services.AddControllers();

// 🔥 CRITICAL FIX: GeoService ko register karein
// Agar ye line nahi hogi toh AuthController 500 error dega
builder.Services.AddScoped<GeoService>();

// HttpClient register karein (GeoService aksar API calls karta hai)
builder.Services.AddHttpClient();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.CustomSchemaIds(type => type.FullName);
});

// -------------------------
// 2️⃣ Add DbContext
// -------------------------
builder.Services.AddDbContext<HouseofTutorContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("dbcs"))
);

// -------------------------
// 3️⃣ CORS
// -------------------------
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactJS",
        policy =>
        {
            policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
                  .AllowAnyMethod()
                  .AllowAnyHeader()
                  .AllowCredentials();
        });
});

var app = builder.Build();

// -------------------------
// 5️⃣ Middleware pipeline
// -------------------------
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Order is very important here
app.UseHttpsRedirection();

app.UseCors("AllowReactJS"); // Must be before Auth

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();