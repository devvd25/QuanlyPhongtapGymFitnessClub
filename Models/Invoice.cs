using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanlyPhongtapGymFitnessClub.Models
{
    /// <summary>
    /// Model đại diện cho Hóa đơn hợp nhất trong phòng Gym (Bán lẻ POS + Đăng ký/Gia hạn Gói tập)
    /// </summary>
    public class Invoice
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(30)]
        public string InvoiceCode { get; set; } = string.Empty;

        /// <summary>Loại hóa đơn: ProductSale, Membership, Renewal</summary>
        [Required]
        [MaxLength(30)]
        public string InvoiceType { get; set; } = "ProductSale";

        public int? UserId { get; set; }
        [ForeignKey("UserId")]
        public virtual User? User { get; set; }

        /// <summary>Nhân viên lập hóa đơn (nullable nếu hội viên tự thanh toán qua Portal/VietQR)</summary>
        public int? StaffId { get; set; }
        [ForeignKey("StaffId")]
        public virtual Staff? Staff { get; set; }

        /// <summary>Gói tập liên kết (nếu hóa đơn thu phí gói tập/gia hạn)</summary>
        public int? MembershipPackageId { get; set; }
        [ForeignKey("MembershipPackageId")]
        public virtual MembershipPackage? MembershipPackage { get; set; }

        /// <summary>Mã khuyến mãi áp dụng (nếu có)</summary>
        public int? PromoCodeId { get; set; }
        [ForeignKey("PromoCodeId")]
        public virtual PromoCode? PromoCode { get; set; }

        [Range(0, double.MaxValue)]
        public decimal SubTotalAmount { get; set; } = 0;

        [Range(0, double.MaxValue)]
        public decimal DiscountAmount { get; set; } = 0;

        [Required]
        [Range(0, double.MaxValue)]
        public decimal TotalAmount { get; set; } = 0;

        /// <summary>Phương thức thanh toán: Cash, Card, Transfer</summary>
        [Required]
        [MaxLength(20)]
        public string PaymentMethod { get; set; } = "Cash";

        /// <summary>Mã tham chiếu giao dịch ngân hàng / cổng thanh toán</summary>
        [MaxLength(100)]
        public string? PaymentReference { get; set; }

        /// <summary>Trạng thái: Pending, Paid, Cancelled</summary>
        [Required]
        [MaxLength(20)]
        public string Status { get; set; } = "Paid";

        [MaxLength(500)]
        public string? Notes { get; set; }

        public virtual ICollection<InvoiceItem> Items { get; set; } = new List<InvoiceItem>();

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }

    public class InvoiceItem
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int InvoiceId { get; set; }
        [ForeignKey("InvoiceId")]
        public virtual Invoice Invoice { get; set; } = null!;

        [Required]
        public int ProductId { get; set; }
        [ForeignKey("ProductId")]
        public virtual Product Product { get; set; } = null!;

        [Required]
        [MaxLength(100)]
        public string ProductName { get; set; } = string.Empty;

        [Required]
        [Range(1, 10000)]
        public int Quantity { get; set; } = 1;

        [Required]
        public decimal UnitPrice { get; set; }

        [Required]
        public decimal SubTotal { get; set; }
    }
}
