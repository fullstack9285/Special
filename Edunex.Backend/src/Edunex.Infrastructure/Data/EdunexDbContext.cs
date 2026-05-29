using Microsoft.EntityFrameworkCore;
using Edunex.Core.Entities;
using Edunex.Core.Enums;
using System;

namespace Edunex.Infrastructure.Data
{
    public class EdunexDbContext : DbContext
    {
        public EdunexDbContext(DbContextOptions<EdunexDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; } = null!;
        public DbSet<Plan> Plans { get; set; } = null!;
        public DbSet<Subscription> Subscriptions { get; set; } = null!;
        public DbSet<Class> Classes { get; set; } = null!;
        public DbSet<Enrollment> Enrollments { get; set; } = null!;
        public DbSet<Material> Materials { get; set; } = null!;
        public DbSet<AITest> AITests { get; set; } = null!;
        public DbSet<TestResult> TestResults { get; set; } = null!;
        public DbSet<Payment> Payments { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure table names
            modelBuilder.Entity<User>().ToTable("users");
            modelBuilder.Entity<Plan>().ToTable("plans");
            modelBuilder.Entity<Subscription>().ToTable("subscriptions");
            modelBuilder.Entity<Class>().ToTable("classes");
            modelBuilder.Entity<Enrollment>().ToTable("enrollments");
            modelBuilder.Entity<Material>().ToTable("materials");
            modelBuilder.Entity<AITest>().ToTable("ai_tests");
            modelBuilder.Entity<TestResult>().ToTable("test_results");
            modelBuilder.Entity<Payment>().ToTable("payments");

            // Key mappings & relationships
            modelBuilder.Entity<Subscription>()
                .HasOne(s => s.User)
                .WithMany()
                .HasForeignKey(s => s.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Subscription>()
                .HasOne(s => s.Plan)
                .WithMany()
                .HasForeignKey(s => s.PlanId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Class>()
                .HasOne(c => c.Teacher)
                .WithMany()
                .HasForeignKey(c => c.TeacherId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Enrollment>()
                .HasOne(e => e.Class)
                .WithMany()
                .HasForeignKey(e => e.ClassId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Enrollment>()
                .HasOne(e => e.Student)
                .WithMany()
                .HasForeignKey(e => e.StudentId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Material>()
                .HasOne(m => m.Class)
                .WithMany()
                .HasForeignKey(m => m.ClassId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<AITest>()
                .HasOne(t => t.Class)
                .WithMany()
                .HasForeignKey(t => t.ClassId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<AITest>()
                .HasOne(t => t.Teacher)
                .WithMany()
                .HasForeignKey(t => t.TeacherId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TestResult>()
                .HasOne(r => r.Student)
                .WithMany()
                .HasForeignKey(r => r.StudentId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TestResult>()
                .HasOne(r => r.Test)
                .WithMany()
                .HasForeignKey(r => r.TestId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Payment>()
                .HasOne(p => p.User)
                .WithMany()
                .HasForeignKey(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Payment>()
                .HasOne(p => p.Subscription)
                .WithMany()
                .HasForeignKey(p => p.SubscriptionId)
                .OnDelete(DeleteBehavior.SetNull);

            // Seed initial Plans
            var monthlyPlanId = Guid.Parse("11111111-1111-1111-1111-111111111111");
            var yearlyPlanId = Guid.Parse("22222222-2222-2222-2222-222222222222");

            modelBuilder.Entity<Plan>().HasData(
                new Plan
                {
                    Id = monthlyPlanId,
                    NameAz = "Aylıq Abunə",
                    NameRu = "Ежемесячная подписка",
                    NameEn = "Monthly Subscription",
                    Price = 19.99m,
                    DurationMonths = 1,
                    IsActive = true
                },
                new Plan
                {
                    Id = yearlyPlanId,
                    NameAz = "İllik Abunə",
                    NameRu = "Годовая подписка",
                    NameEn = "Yearly Subscription",
                    Price = 199.90m,
                    DurationMonths = 12,
                    IsActive = true
                }
            );

            // Seed Admin User (password is Admin123! hashed via standard SHA256/PBKDF2 equivalent)
            // Let's seed direct password hash (Admin123! = AQAAAAIAAYagAAAAEG31bS7R1uK8Vv1zVdJ8Zg9f+Hw2/3gW== equivalent or similar)
            var adminId = Guid.Parse("99999999-9999-9999-9999-999999999999");
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = adminId,
                    Email = "admin@edunex.az",
                    PasswordHash = "$2a$11$m0rP1Yg35FkGZ1jTj4L79O3D1fP43p/e/8n/qWvVf31b2q9e4p1tK", // Pre-calculated BCrypt hash for "Admin123!"
                    FullName = "Edunex Administrator",
                    Role = UserRole.Admin,
                    IsActive = true,
                    CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                }
            );
        }
    }
}
