using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

var jwtSettings = builder.Configuration.GetSection("Jwt");

// JWT
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = false;
        options.SaveToken = true;

        // [FRIEND-B8] the chat socket sends the token in the query string
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var token = context.Request.Query["access_token"];
                if (!string.IsNullOrEmpty(token) && context.HttpContext.Request.Path.StartsWithSegments("/hubs/chat"))
                    context.Token = token;
                return Task.CompletedTask;
            }
        };

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],

            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(
                    jwtSettings["Key"] ??
                    throw new InvalidOperationException("JWT Key is missing.")
                )
            )
        };
    });

// FILE UPLOAD
builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 100 * 1024 * 1024;
    options.ValueLengthLimit = int.MaxValue;
    options.MultipartHeadersLengthLimit = int.MaxValue;
});

// KESTREL
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 100 * 1024 * 1024;
    options.Limits.MinRequestBodyDataRate = null;
    options.Limits.MinResponseDataRate = null;
});

builder.WebHost.UseUrls("http://0.0.0.0:5000");
// CONTROLLERS
builder.Services.AddControllers();
builder.Services.AddSignalR(); // [FRIEND-B8]

// SWAGGER
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// DATABASE
builder.Services.AddDbContext<HouseofTutorContext>(options =>
{
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("dbcs")
    );
});

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactJS", policy =>
    {
        policy
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

// SERVICES
builder.Services.AddHttpClient<GeoService>();
// [FRIEND-B9] road travel time
builder.Services.AddMemoryCache();
builder.Services.AddHttpClient<HouseofTutor.Services.ITravelTimeService, HouseofTutor.Services.TravelTimeService>(client =>
    client.Timeout = TimeSpan.FromSeconds(10));
builder.Services.AddHostedService<TutorRequestQueueService>();
// [FRIEND-B2] notifications and class reminders
builder.Services.AddScoped<NotificationService>();
builder.Services.AddScoped<EarningsService>();
// [FRIEND-B7] assessments and reports
builder.Services.AddScoped<HouseofTutor.Services.AcademicNotifications>();
builder.Services.AddScoped<HouseofTutor.Services.AcademicReportBuilder>();
builder.Services.AddSingleton<HouseofTutor.Services.SubmissionStorage>();
builder.Services.AddHostedService<HouseofTutor.Services.AcademicReminderService>();
builder.Services.AddScoped<HouseofTutor.Services.CourseLeaveService>(); // [FRIEND-B4] // [FRIEND-B3]
builder.Services.AddHostedService<ClassReminderService>();

// BUILD
var app = builder.Build();

app.UseStaticFiles();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseRouting();

app.UseCors("AllowReactJS");

app.UseAuthentication();
app.UseMiddleware<HouseofTutor.Services.AccountStatusMiddleware>(); // [FRIEND-B5]
app.UseAuthorization();

app.MapControllers();
app.MapHub<HouseofTutorAPI.Hubs.ChatHub>("/hubs/chat"); // [FRIEND-B8]

app.Run();
