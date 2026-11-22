using System.ComponentModel.DataAnnotations;

namespace QuanlyPhongtapGymFitnessClub.DTOs
{
    public class InvoiceCreateDto
    {
        /// <summary>Loại hóa đơn: ProductSale, Membership, Renewal</summary>
        [MaxLength(30)]
        public string InvoiceType { get; set; } = "ProductSale";

        /// <summary>ID hội viên mua hàng (để null nếu là khách vãng lai)</summary>
        public int? UserId { get; set; }

        /// <summary>ID nhân viên tạo hóa đơn (nullable nếu hội viên tự tạo đơn thanh toán QR)</summary>
        public int? StaffId { get; set; }

        /// <summary>ID gói tập (nếu hóa đơn mua/gia hạn gói tập)</summary>
        public int? MembershipPackageId { get; set; }

        /// <summary>Mã khuyến mãi áp dụng (tùy chọn)</summary>
        [MaxLength(30)]
        public string? PromoCode { get; set; }

        /// <summary>Phương thức thanh toán: Cash, Card, Transfer</summary>
        [MaxLength(20)]
        public string PaymentMethod { get; set; } = "Cash";

        /// <summary>Trạng thái ban đầu (mặc định Paid tại quầy, hoặc Pending nếu chờ VietQR)</summary>
        [MaxLength(20)]
        public string? Status { get; set; }

        [MaxLength(500)]
        public string? Notes { get; set; }

        /// <summary>Danh sách sản phẩm trong hóa đơn (bắt buộc nếu không có MembershipPackageId)</summary>
        public List<InvoiceItemCreateDto> Items { get; set; } = new();
    }

    public class InvoiceItemCreateDto
    {
        [Required(ErrorMessage = "ProductId là bắt buộc")]
        public int ProductId { get; set; }

        [Required(ErrorMessage = "Số lượng là bắt buộc")]
        [Range(1, 10000, ErrorMessage = "Số lượng phải từ 1 đến 10,000")]
        public int Quantity { get; set; } = 1;
    }

    public class InvoiceResponseDto
    {
        public int Id { get; set; }
        public string InvoiceCode { get; set; } = string.Empty;
        public string InvoiceType { get; set; } = "ProductSale";

        public int? UserId { get; set; }
        public string? UserFullName { get; set; }

        public int? StaffId { get; set; }
        public string StaffFullName { get; set; } = string.Empty;

        public int? MembershipPackageId { get; set; }
        public string? MembershipPackageName { get; set; }

        public string? PromoCode { get; set; }
        public decimal SubTotalAmount { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal TotalAmount { get; set; }

        public string PaymentMethod { get; set; } = string.Empty;
        public string? PaymentReference { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? Notes { get; set; }

        public List<InvoiceItemResponseDto> Items { get; set; } = new();

        public DateTime CreatedAt { get; set; }
    }

    public class InvoiceItemResponseDto
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal SubTotal { get; set; }
    }

    public class InvoiceUpdateDto
    {
        [MaxLength(20)]
        public string? Status { get; set; }

        [MaxLength(20)]
        public string? PaymentMethod { get; set; }

        [MaxLength(100)]
        public string? PaymentReference { get; set; }

        [MaxLength(500)]
        public string? Notes { get; set; }
    }
}
