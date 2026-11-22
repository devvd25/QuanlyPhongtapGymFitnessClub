using Microsoft.EntityFrameworkCore;
using QuanlyPhongtapGymFitnessClub.Models;

namespace QuanlyPhongtapGymFitnessClub.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        // ===== BẢNG CỐT LÕI =====
        public DbSet<User> Users { get; set; }
        public DbSet<Trainer> Trainers { get; set; }
        public DbSet<Staff> Staffs { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Invoice> Invoices { get; set; }
        public DbSet<InvoiceItem> InvoiceItems { get; set; }
        public DbSet<StoredFile> StoredFiles { get; set; }
        public DbSet<MembershipPackage> MembershipPackages { get; set; }

        // ===== BẢNG NÂNG CẤP PRODUCTION & STARTUP =====
        public DbSet<RefreshToken> RefreshTokens { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }
        public DbSet<CheckInLog> CheckInLogs { get; set; }
        public DbSet<GymClass> GymClasses { get; set; }
        public DbSet<ClassBooking> ClassBookings { get; set; }
        public DbSet<PtBooking> PtBookings { get; set; }
        public DbSet<PromoCode> PromoCodes { get; set; }
        public DbSet<BodyMetric> BodyMetrics { get; set; }
        public DbSet<Equipment> Equipments { get; set; }
        public DbSet<Notification> Notifications { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ── Unique Indexes ───────────────────────────────────────────────
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Username)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<Invoice>()
                .HasIndex(i => i.InvoiceCode)
                .IsUnique();

            modelBuilder.Entity<MembershipPackage>()
                .HasIndex(mp => mp.Code)
                .IsUnique();

            modelBuilder.Entity<PromoCode>()
                .HasIndex(pc => pc.Code)
                .IsUnique();

            modelBuilder.Entity<Equipment>()
                .HasIndex(eq => eq.Code)
                .IsUnique();

            modelBuilder.Entity<RefreshToken>()
                .HasIndex(rt => rt.Token)
                .IsUnique();

            // ── Decimal precision ────────────────────────────────────────────
            modelBuilder.Entity<Trainer>().Property(t => t.HourlyRate).HasPrecision(18, 2);
            modelBuilder.Entity<Product>().Property(p => p.Price).HasPrecision(18, 2);
            modelBuilder.Entity<Invoice>().Property(i => i.SubTotalAmount).HasPrecision(18, 2);
            modelBuilder.Entity<Invoice>().Property(i => i.DiscountAmount).HasPrecision(18, 2);
            modelBuilder.Entity<Invoice>().Property(i => i.TotalAmount).HasPrecision(18, 2);
            modelBuilder.Entity<InvoiceItem>().Property(ii => ii.UnitPrice).HasPrecision(18, 2);
            modelBuilder.Entity<InvoiceItem>().Property(ii => ii.SubTotal).HasPrecision(18, 2);
            modelBuilder.Entity<MembershipPackage>().Property(mp => mp.Price).HasPrecision(18, 2);
            modelBuilder.Entity<PromoCode>().Property(pc => pc.DiscountValue).HasPrecision(18, 2);
            modelBuilder.Entity<PromoCode>().Property(pc => pc.MinOrderAmount).HasPrecision(18, 2);

            // ── Quan hệ hiện hữu ─────────────────────────────────────────────
            modelBuilder.Entity<User>()
                .HasOne(u => u.AssignedTrainer)
                .WithMany(t => t.AssignedMembers)
                .HasForeignKey(u => u.AssignedTrainerId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<Invoice>()
                .HasOne(i => i.User)
                .WithMany()
                .HasForeignKey(i => i.UserId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<Invoice>()
                .HasOne(i => i.Staff)
                .WithMany()
                .HasForeignKey(i => i.StaffId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Invoice>()
                .HasOne(i => i.MembershipPackage)
                .WithMany()
                .HasForeignKey(i => i.MembershipPackageId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<Invoice>()
                .HasOne(i => i.PromoCode)
                .WithMany()
                .HasForeignKey(i => i.PromoCodeId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<InvoiceItem>()
                .HasOne(ii => ii.Invoice)
                .WithMany(i => i.Items)
                .HasForeignKey(ii => ii.InvoiceId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<InvoiceItem>()
                .HasOne(ii => ii.Product)
                .WithMany()
                .HasForeignKey(ii => ii.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // ── Quan hệ mới ──────────────────────────────────────────────────
            modelBuilder.Entity<CheckInLog>()
                .HasOne(c => c.User)
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<CheckInLog>()
                .HasOne(c => c.Staff)
                .WithMany()
                .HasForeignKey(c => c.StaffId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<GymClass>()
                .HasOne(gc => gc.Trainer)
                .WithMany()
                .HasForeignKey(gc => gc.TrainerId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<ClassBooking>()
                .HasOne(cb => cb.GymClass)
                .WithMany(gc => gc.Bookings)
                .HasForeignKey(cb => cb.GymClassId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<ClassBooking>()
                .HasOne(cb => cb.User)
                .WithMany()
                .HasForeignKey(cb => cb.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<PtBooking>()
                .HasOne(pb => pb.Trainer)
                .WithMany()
                .HasForeignKey(pb => pb.TrainerId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<PtBooking>()
                .HasOne(pb => pb.User)
                .WithMany()
                .HasForeignKey(pb => pb.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<BodyMetric>()
                .HasOne(bm => bm.User)
                .WithMany()
                .HasForeignKey(bm => bm.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
