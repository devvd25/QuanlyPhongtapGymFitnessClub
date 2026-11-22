namespace QuanlyPhongtapGymFitnessClub.Services
{
    public class VietQrPayload
    {
        public string BankId { get; set; } = string.Empty;
        public string AccountNo { get; set; } = string.Empty;
        public string AccountName { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string TransferContent { get; set; } = string.Empty;
        public string QrImageUrl { get; set; } = string.Empty;
    }

    public interface IVietQrService
    {
        VietQrPayload GenerateQr(decimal amount, string transferContent);
    }

    public class VietQrService : IVietQrService
    {
        private readonly IConfiguration _config;

        public VietQrService(IConfiguration config)
        {
            _config = config;
        }

        public VietQrPayload GenerateQr(decimal amount, string transferContent)
        {
            var section     = _config.GetSection("VietQR");
            var bankId      = section["BankId"] ?? "MB";
            var accountNo   = section["AccountNo"] ?? "090123456789";
            var accountName = section["AccountName"] ?? "PULSEFIT GYM FITNESS CLUB";
            var template    = section["Template"] ?? "compact2";

            var roundedAmount = Math.Max(0, (long)Math.Round(amount));
            var encodedInfo   = Uri.EscapeDataString(transferContent);
            var encodedName   = Uri.EscapeDataString(accountName);

            var qrUrl = $"https://img.vietqr.io/image/{bankId}-{accountNo}-{template}.png?amount={roundedAmount}&addInfo={encodedInfo}&accountName={encodedName}";

            return new VietQrPayload
            {
                BankId          = bankId,
                AccountNo       = accountNo,
                AccountName     = accountName,
                Amount          = roundedAmount,
                TransferContent = transferContent,
                QrImageUrl      = qrUrl
            };
        }
    }
}
