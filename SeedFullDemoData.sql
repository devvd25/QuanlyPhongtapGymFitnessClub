-- =====================================================================
-- PULSEFIT GYM FITNESS CLUB — FULL DEMO & TEST DATA ENRICHMENT SCRIPT
-- Chuẩn hóa 100% hội viên (506+ hồ sơ), gói tập, hạn thẻ, mã thẻ QR,
-- chỉ số InBody, lớp học nhóm, lịch PT 1-1, hóa đơn 14 ngày, check-in & thông báo.
-- An toàn chạy lại nhiều lần (Idempotent).
-- =====================================================================
SET NOCOUNT ON;

DECLARE @Now DATETIME2 = GETUTCDATE();

-- 1. CHUẨN HÓA MÃ THẺ QR (GYM-XXXXX) CHO TOÀN BỘ HỘI VIÊN
UPDATE Users
SET MemberCardCode = 'GYM-' + RIGHT('00000' + CAST(Id AS VARCHAR(10)), 5)
WHERE IsDeleted = 0 AND (MemberCardCode IS NULL OR LTRIM(RTRIM(MemberCardCode)) = '');

-- 2. SỬA TOÀN BỘ GÓI TẬP LỖI (VD: 'string') VỀ GÓI HỢP LỆ
UPDATE Users
SET MembershipPackage = 'Basic'
WHERE IsDeleted = 0
  AND (MembershipPackage IS NULL OR MembershipPackage NOT IN ('Basic', 'VIP', 'Diamond'));

-- 3. CẬP NHẬT HỒ SƠ ĐẦY ĐỦ CHO CÁC HỘI VIÊN MẪU CHÍNH (ĐA KỊCH BẢN TEST CHECK-IN / PORTAL / PT)
-- Id=1: minhkhoi (GYM-00001) — Active VIP, nhiều buổi PT, dùng để test Member Portal & Check-in OK
UPDATE Users
SET FullName            = N'Nguyễn Minh Khôi',
    Phone               = '0901234567',
    Gender              = 'Male',
    Address             = N'120 Nguyễn Văn Linh, Hải Châu, Đà Nẵng',
    HeightCm            = 174,
    WeightKg            = 71.5,
    FitnessGoal         = N'Tăng cơ nạc & Sức bền',
    HealthNotes         = N'Sức khỏe tốt, không chấn thương',
    MembershipPackage   = 'VIP',
    MembershipStatus    = 'Active',
    MembershipStartDate = DATEADD(DAY, -15, @Now),
    MembershipEndDate   = DATEADD(DAY, 75, @Now),
    RemainingPtSessions = 15,
    AssignedTrainerId   = 1,
    IsActive            = 1,
    UpdatedAt           = @Now
WHERE Id = 1;

-- Id=2: baotram (GYM-00002) — Active VIP SẮP HẾT HẠN (còn 3 ngày -> test cảnh báo vàng khi Check-in & Dashboard)
UPDATE Users
SET FullName            = N'Trần Bảo Trâm',
    Phone               = '0902345678',
    Gender              = 'Female',
    Address             = N'45 Lê Duẩn, Hải Châu, Đà Nẵng',
    HeightCm            = 162,
    WeightKg            = 54.0,
    FitnessGoal         = N'Giảm mỡ eo & Yoga dẻo dai',
    HealthNotes         = N'Bình thường',
    MembershipPackage   = 'VIP',
    MembershipStatus    = 'Active',
    MembershipStartDate = DATEADD(DAY, -87, @Now),
    MembershipEndDate   = DATEADD(DAY, 3, @Now),
    RemainingPtSessions = 6,
    AssignedTrainerId   = 2,
    IsActive            = 1,
    UpdatedAt           = @Now
WHERE Id = 2;

-- Id=3: quanghuy (GYM-00003) — Active Diamond (còn 180 ngày, 20 buổi PT)
UPDATE Users
SET FullName            = N'Lê Quang Huy',
    Phone               = '0903456789',
    Gender              = 'Male',
    Address             = N'88 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng',
    HeightCm            = 178,
    WeightKg            = 78.5,
    FitnessGoal         = N'Thể hình tăng khối cơ (Hypertrophy)',
    HealthNotes         = N'Bình thường',
    MembershipPackage   = 'Diamond',
    MembershipStatus    = 'Active',
    MembershipStartDate = DATEADD(DAY, -185, @Now),
    MembershipEndDate   = DATEADD(DAY, 180, @Now),
    RemainingPtSessions = 20,
    AssignedTrainerId   = 3,
    IsActive            = 1,
    UpdatedAt           = @Now
WHERE Id = 3;

-- Id=4: thaovy (GYM-00004) — HẾT HẠN (Expired -5 ngày -> dùng test Check-in bị TỪ CHỐI do hết hạn)
UPDATE Users
SET FullName            = N'Phạm Thảo Vy',
    Phone               = '0904567890',
    Gender              = 'Female',
    Address             = N'22 Trần Phú, Hải Châu, Đà Nẵng',
    HeightCm            = 160,
    WeightKg            = 56.0,
    FitnessGoal         = N'Giữ dáng & Cardio',
    MembershipPackage   = 'Basic',
    MembershipStatus    = 'Expired',
    MembershipStartDate = DATEADD(DAY, -35, @Now),
    MembershipEndDate   = DATEADD(DAY, -5, @Now),
    RemainingPtSessions = 0,
    IsActive            = 1,
    UpdatedAt           = @Now
WHERE Id = 4;

-- Id=5: ducmanh (GYM-00005) — TẠM NGƯNG (Suspended -> dùng test Check-in bị TỪ CHỐI do tạm ngưng)
UPDATE Users
SET FullName            = N'Hoàng Đức Mạnh',
    Phone               = '0905678901',
    Gender              = 'Male',
    Address             = N'15 Điện Biên Phủ, Thanh Khê, Đà Nẵng',
    HeightCm            = 172,
    WeightKg            = 70.0,
    FitnessGoal         = N'Boxing & Thể lực',
    MembershipPackage   = 'VIP',
    MembershipStatus    = 'Suspended',
    MembershipStartDate = DATEADD(DAY, -30, @Now),
    MembershipEndDate   = DATEADD(DAY, 60, @Now),
    RemainingPtSessions = 5,
    AssignedTrainerId   = 1,
    IsActive            = 1,
    UpdatedAt           = @Now
WHERE Id = 5;

-- Id=8: vu105135 (GYM-00008 - Dang Cong Vu) — Chuẩn hóa từ 'string'/Expired sang Active Diamond đầy đủ!
UPDATE Users
SET FullName            = N'Đặng Công Vũ',
    Phone               = CASE WHEN Phone IS NULL OR Phone = 'string' THEN '0908105135' ELSE Phone END,
    Gender              = 'Male',
    Address             = N'250 Nguyễn Hữu Thọ, Hải Châu, Đà Nẵng',
    HeightCm            = 175,
    WeightKg            = 72.0,
    FitnessGoal         = N'Tăng cơ giảm mỡ toàn thân',
    HealthNotes         = N'Thể trạng tốt, ưu tiên tập tạ nặng',
    MembershipPackage   = 'Diamond',
    MembershipStatus    = 'Active',
    MembershipStartDate = DATEADD(DAY, -5, @Now),
    MembershipEndDate   = DATEADD(DAY, 360, @Now),
    RemainingPtSessions = 24,
    AssignedTrainerId   = 1,
    IsActive            = 1,
    UpdatedAt           = @Now
WHERE Id = 8;

-- 4. CHUẨN HÓA TOÀN BỘ ~500 HỘI VIÊN CÒN LẠI (Hạn thẻ, Chiều cao, Cân nặng, Số buổi PT, Mục tiêu)
-- 4.1 Tạo 5 hội viên sắp hết hạn trong 2-6 ngày tới (hiển thị đẹp trên bảng Retention Risk của Dashboard)
UPDATE Users
SET MembershipPackage   = CASE WHEN Id % 2 = 0 THEN 'VIP' ELSE 'Basic' END,
    MembershipStatus    = 'Active',
    MembershipStartDate = DATEADD(DAY, -55, @Now),
    MembershipEndDate   = DATEADD(DAY, 2 + (Id % 5), @Now),
    RemainingPtSessions = CASE WHEN Id % 2 = 0 THEN 2 ELSE 0 END,
    HeightCm            = COALESCE(HeightCm, 162 + (Id % 18)),
    WeightKg            = COALESCE(WeightKg, 54 + (Id % 24)),
    FitnessGoal         = COALESCE(NULLIF(FitnessGoal, ''), N'Cải thiện sức khỏe & Giữ dáng'),
    UpdatedAt           = @Now
WHERE IsDeleted = 0 AND Id IN (1009, 1010, 1011, 1012, 1013);

-- 4.2 Tạo 12 hội viên đã hết hạn để số liệu phân bố trạng thái tự nhiên
UPDATE Users
SET MembershipStatus    = 'Expired',
    MembershipStartDate = DATEADD(DAY, -45, @Now),
    MembershipEndDate   = DATEADD(DAY, -(2 + (Id % 12)), @Now),
    RemainingPtSessions = 0,
    HeightCm            = COALESCE(HeightCm, 160 + (Id % 20)),
    WeightKg            = COALESCE(WeightKg, 52 + (Id % 25)),
    FitnessGoal         = COALESCE(NULLIF(FitnessGoal, ''), N'Giảm cân an toàn'),
    UpdatedAt           = @Now
WHERE IsDeleted = 0 AND Id BETWEEN 1014 AND 1025;

-- 4.3 Tất cả hội viên còn lại chưa có hạn thẻ hoặc dữ liệu nhân trắc học -> cấp đầy đủ Active hợp lệ
UPDATE Users
SET MembershipStartDate = COALESCE(MembershipStartDate, DATEADD(DAY, -(10 + (Id % 30)), @Now)),
    MembershipEndDate   = CASE
                            WHEN MembershipPackage = 'Diamond' THEN DATEADD(DAY, 120 + (Id % 200), @Now)
                            WHEN MembershipPackage = 'VIP'     THEN DATEADD(DAY, 30 + (Id % 60), @Now)
                            ELSE DATEADD(DAY, 15 + (Id % 25), @Now)
                          END,
    MembershipStatus    = 'Active',
    RemainingPtSessions = CASE
                            WHEN MembershipPackage = 'Diamond' THEN 12 + (Id % 13)
                            WHEN MembershipPackage = 'VIP'     THEN 3 + (Id % 4)
                            ELSE 0
                          END,
    HeightCm            = COALESCE(HeightCm, 158 + (Id % 24)),
    WeightKg            = COALESCE(WeightKg, 50 + (Id % 32)),
    FitnessGoal         = COALESCE(NULLIF(FitnessGoal, ''), CASE (Id % 4)
                            WHEN 0 THEN N'Tăng cơ & Sức mạnh'
                            WHEN 1 THEN N'Giảm mỡ & Đốt năng lượng'
                            WHEN 2 THEN N'Cải thiện tim mạch & Sức bền'
                            ELSE N'Yoga & Cân bằng cơ thể'
                          END),
    UpdatedAt           = @Now
WHERE IsDeleted = 0
  AND Id NOT IN (1, 2, 3, 4, 5, 8, 1009, 1010, 1011, 1012, 1013)
  AND Id NOT BETWEEN 1014 AND 1025
  AND (MembershipEndDate IS NULL OR MembershipEndDate < @Now);

-- 5. SEED CHỈ SỐ CƠ THỂ INBODY (BodyMetrics) ĐỂ BIỂU ĐỒ MEMBER PORTAL SINH ĐỘNG
IF NOT EXISTS (SELECT 1 FROM BodyMetrics WHERE UserId = 1)
BEGIN
    INSERT INTO BodyMetrics (UserId, RecordedAt, HeightCm, WeightKg, BodyFatPercent, MuscleMassKg, Bmi, Notes)
    VALUES
        (1, DATEADD(DAY, -42, @Now), 174, 75.4, 21.8, 33.1, 24.9, N'Đo đầu vào tháng 1'),
        (1, DATEADD(DAY, -35, @Now), 174, 74.6, 21.1, 33.4, 24.6, N'Tuần 2 - Làm quen cường độ'),
        (1, DATEADD(DAY, -28, @Now), 174, 73.9, 20.4, 33.8, 24.4, N'Tuần 3 - Tăng tạ Compound'),
        (1, DATEADD(DAY, -21, @Now), 174, 73.0, 19.6, 34.2, 24.1, N'Tuần 4 - Giảm 2.4kg mỡ'),
        (1, DATEADD(DAY, -14, @Now), 174, 72.2, 18.9, 34.6, 23.8, N'Tuần 5 - Cơ nạc tăng ổn định'),
        (1, DATEADD(DAY, -3,  @Now), 174, 71.5, 18.2, 35.0, 23.6, N'Tuần 6 - Đạt mục tiêu giai đoạn 1');
END;

IF NOT EXISTS (SELECT 1 FROM BodyMetrics WHERE UserId = 8)
BEGIN
    INSERT INTO BodyMetrics (UserId, RecordedAt, HeightCm, WeightKg, BodyFatPercent, MuscleMassKg, Bmi, Notes)
    VALUES
        (8, DATEADD(DAY, -30, @Now), 175, 74.5, 20.5, 34.0, 24.3, N'Đo InBody lần 1'),
        (8, DATEADD(DAY, -20, @Now), 175, 73.6, 19.8, 34.4, 24.0, N'Tiến độ rất tốt'),
        (8, DATEADD(DAY, -10, @Now), 175, 72.8, 19.0, 34.8, 23.8, N'Tăng cơ rõ rệt'),
        (8, DATEADD(DAY, -2,  @Now), 175, 72.0, 18.4, 35.3, 23.5, N'Chuẩn bị chuyển giáo án sức mạnh');
END;

IF NOT EXISTS (SELECT 1 FROM BodyMetrics WHERE UserId = 2)
BEGIN
    INSERT INTO BodyMetrics (UserId, RecordedAt, HeightCm, WeightKg, BodyFatPercent, MuscleMassKg, Bmi, Notes)
    VALUES
        (2, DATEADD(DAY, -28, @Now), 162, 56.5, 26.2, 22.1, 21.5, N'Bắt đầu gói VIP'),
        (2, DATEADD(DAY, -14, @Now), 162, 55.2, 25.1, 22.4, 21.0, N'Giảm 1.3kg sau 2 tuần'),
        (2, DATEADD(DAY, -2,  @Now), 162, 54.0, 24.0, 22.8, 20.6, N'Vòng eo săn chắc hơn');
END;

-- 6. SEED LỚP HỌC NHÓM SẮP DIỄN RA + HỌC VIÊN ĐÃ ĐẶT CHỖ (ĐỂ TEST ĐIỂM DANH / ROSTER)
IF NOT EXISTS (SELECT 1 FROM GymClasses WHERE EndTime >= @Now)
BEGIN
    DECLARE @Tomorrow DATETIME2 = DATEADD(DAY, 1, CAST(@Now AS DATE));
    INSERT INTO GymClasses (Title, Category, TrainerId, RoomName, StartTime, EndTime, MaxCapacity, Description, Status, CreatedAt)
    VALUES
        (N'Morning Power Yoga',   'Yoga',    2, N'Studio A',    DATEADD(HOUR, 7,  @Tomorrow), DATEADD(HOUR, 8,  @Tomorrow), 20, N'Cải thiện độ dẻo dai, kiểm soát hơi thở và giảm căng thẳng buổi sáng.', 'Scheduled', @Now),
        (N'HIIT Fat Burn 45''',   'HIIT',    1, N'Studio B',    DATEADD(HOUR, 18, @Tomorrow), DATEADD(HOUR, 19, @Tomorrow), 16, N'Đốt mỡ cường độ cao kết hợp cardio và bodyweight toàn thân.', 'Scheduled', @Now),
        (N'Kickboxing Cardio',    'Boxing',  3, N'Boxing Zone', DATEADD(HOUR, 19, DATEADD(DAY, 1, @Tomorrow)), DATEADD(HOUR, 20, DATEADD(DAY, 1, @Tomorrow)), 12, N'Kỹ thuật đấm đá cơ bản giải tỏa áp lực và tăng phản xạ.', 'Scheduled', @Now),
        (N'Core & Pilates Flow',  'Pilates', 2, N'Studio A',    DATEADD(HOUR, 9,  DATEADD(DAY, 2, @Tomorrow)), DATEADD(HOUR, 10, DATEADD(DAY, 2, @Tomorrow)), 15, N'Tăng sức mạnh nhóm cơ lõi, cải thiện tư thế cột sống.', 'Scheduled', @Now),
        (N'Indoor Cycling Sprint','Cycling', 1, N'Spinning Lab',DATEADD(HOUR, 17, DATEADD(DAY, 2, @Tomorrow)), DATEADD(HOUR, 18, DATEADD(DAY, 2, @Tomorrow)), 24, N'Đạp xe theo nhạc sôi động đốt tối đa 600 kcal/buổi.', 'Scheduled', @Now);

    DECLARE @Class1 INT = (SELECT TOP 1 Id FROM GymClasses WHERE Title = N'Morning Power Yoga' ORDER BY Id DESC);
    DECLARE @Class2 INT = (SELECT TOP 1 Id FROM GymClasses WHERE Title = N'HIIT Fat Burn 45''' ORDER BY Id DESC);

    IF @Class1 IS NOT NULL
    BEGIN
        INSERT INTO ClassBookings (GymClassId, UserId, Status, BookedAt)
        VALUES
            (@Class1, 1, 'Booked',   DATEADD(HOUR, -3, @Now)),
            (@Class1, 2, 'Booked',   DATEADD(HOUR, -2, @Now)),
            (@Class1, 8, 'Attended', DATEADD(HOUR, -5, @Now));
    END;
    IF @Class2 IS NOT NULL
    BEGIN
        INSERT INTO ClassBookings (GymClassId, UserId, Status, BookedAt)
        VALUES
            (@Class2, 1, 'Booked', DATEADD(HOUR, -4, @Now)),
            (@Class2, 3, 'Booked', DATEADD(HOUR, -1, @Now)),
            (@Class2, 8, 'Booked', DATEADD(MINUTE, -30, @Now));
    END;
END;

-- 7. SEED LỊCH TẬP PT 1-KÈM-1 (PtBookings)
IF NOT EXISTS (SELECT 1 FROM PtBookings)
BEGIN
    INSERT INTO PtBookings (TrainerId, UserId, StartTime, EndTime, Status, WorkoutNotes, CreatedAt, CompletedAt)
    VALUES
        (1, 1, DATEADD(HOUR, 4,  @Now), DATEADD(HOUR, 5,  @Now), 'Scheduled', N'Push Day: Ngực, Vai & Tay sau (60 phút)', @Now, NULL),
        (1, 8, DATEADD(HOUR, 26, @Now), DATEADD(HOUR, 27, @Now), 'Scheduled', N'Leg Day: Squat, RDL & Core chuyên sâu', @Now, NULL),
        (2, 2, DATEADD(HOUR, 28, @Now), DATEADD(HOUR, 29, @Now), 'Scheduled', N'Pilates Core & Giãn cơ phục hồi', @Now, NULL),
        (3, 3, DATEADD(DAY, -2,  @Now), DATEADD(HOUR, 1, DATEADD(DAY, -2, @Now)), 'Completed', N'Pull Day: Lưng xô & Tay trước - Đạt PR Deadlift', DATEADD(DAY, -3, @Now), DATEADD(DAY, -2, @Now));
END;

-- 8. SEED CHECK-IN HÔM NAY (2 HỘI VIÊN ĐANG TẬP TRONG PHÒNG + 3 LƯỢT ĐÃ CHECK-OUT)
IF (SELECT COUNT(*) FROM CheckInLogs WHERE CheckInTime >= CAST(@Now AS DATE)) < 3
BEGIN
    INSERT INTO CheckInLogs (UserId, StaffId, MemberCardCode, CheckInTime, CheckOutTime, CheckInType, Status, Note)
    VALUES
        (1, 1, 'GYM-00001', DATEADD(MINUTE, -45, @Now), NULL,                        'GymFloor',   'Granted', N'Check-in buổi chiều'),
        (3, 1, 'GYM-00003', DATEADD(MINUTE, -20, @Now), NULL,                        'PtSession',  'Granted', N'Tập cùng HLV Bùi Thanh Phong'),
        (2, 2, 'GYM-00002', DATEADD(HOUR, -4,    @Now), DATEADD(HOUR, -2, @Now),     'GroupClass', 'Granted', N'Tham gia lớp Yoga sáng (Sắp hết hạn)'),
        (8, 1, 'GYM-00008', DATEADD(HOUR, -6,    @Now), DATEADD(HOUR, -4, @Now),     'GymFloor',   'Granted', N'Hoàn thành buổi tập sáng'),
        (4, 2, 'GYM-00004', DATEADD(HOUR, -3,    @Now), NULL,                        'GymFloor',   'Denied',  N'Từ chối: Thẻ Basic đã hết hạn');
END;

-- 9. SEED HÓA ĐƠN 14 NGÀY GẦN NHẤT ĐỂ BIỂU ĐỒ DOANH THU DASHBOARD HIỂN THỊ RÕ RÀNG
IF (SELECT COUNT(*) FROM Invoices WHERE CreatedAt >= DATEADD(DAY, -14, @Now) AND Status = 'Paid') < 5
BEGIN
    DECLARE @PkgBasic INT = (SELECT TOP 1 Id FROM MembershipPackages WHERE Code = 'Basic');
    DECLARE @PkgVip   INT = (SELECT TOP 1 Id FROM MembershipPackages WHERE Code = 'VIP');
    DECLARE @PkgDia   INT = (SELECT TOP 1 Id FROM MembershipPackages WHERE Code = 'Diamond');
    DECLARE @Prod1    INT = (SELECT TOP 1 Id FROM Products ORDER BY Id);
    DECLARE @Prod1Name NVARCHAR(200) = (SELECT TOP 1 Name FROM Products WHERE Id = @Prod1);
    DECLARE @Prod1Price DECIMAL(18,2) = COALESCE((SELECT TOP 1 Price FROM Products WHERE Id = @Prod1), 150000);

    INSERT INTO Invoices (InvoiceCode, InvoiceType, StaffId, UserId, MembershipPackageId, SubTotalAmount, DiscountAmount, TotalAmount, PaymentMethod, Status, Notes, CreatedAt)
    VALUES
        ('INV-DEMO-D12', 'Renewal',     1, 1,    @PkgVip,   800000,  80000,  720000,  'Transfer', 'Paid',    N'Gia hạn gói VIP (Áp mã WELCOME10)', DATEADD(DAY, -12, @Now)),
        ('INV-DEMO-D10', 'ProductSale', 2, 2,    NULL,      450000,  0,      450000,  'Cash',     'Paid',    N'Mua nước uống & Whey dùng thử tại quầy', DATEADD(DAY, -10, @Now)),
        ('INV-DEMO-D08', 'Renewal',     1, 3,    @PkgDia,   2500000, 100000, 2400000, 'Transfer', 'Paid',    N'Nâng cấp gói Diamond 12 tháng (GYM100K)', DATEADD(DAY, -8,  @Now)),
        ('INV-DEMO-D06', 'ProductSale', 2, 1009, NULL,      320000,  0,      320000,  'Card',     'Paid',    N'Mua phụ kiện dây kéo lưng & bình lắc', DATEADD(DAY, -6,  @Now)),
        ('INV-DEMO-D05', 'Renewal',     1, 8,    @PkgDia,   2500000, 0,      2500000, 'Transfer', 'Paid',    N'Đăng ký gói Diamond 12 tháng - Đặng Công Vũ', DATEADD(DAY, -5,  @Now)),
        ('INV-DEMO-D03', 'ProductSale', 3, 1,    NULL,      680000,  0,      680000,  'Cash',     'Paid',    N'Bán lẻ thực phẩm bổ sung BCAA', DATEADD(DAY, -3,  @Now)),
        ('INV-DEMO-D02', 'Renewal',     1, 1010, @PkgBasic, 350000,  0,      350000,  'Cash',     'Paid',    N'Gia hạn gói Basic 1 tháng', DATEADD(DAY, -2,  @Now)),
        ('INV-DEMO-D01', 'Renewal',     2, 1011, @PkgVip,   800000,  80000,  720000,  'Transfer', 'Paid',    N'Gia hạn gói VIP qua VietQR', DATEADD(DAY, -1,  @Now)),
        ('INV-DEMO-D00', 'ProductSale', 1, 8,    NULL,      290000,  0,      290000,  'Transfer', 'Pending', N'Hóa đơn chờ quét VietQR tại quầy', @Now);

    -- Gắn InvoiceItems mẫu cho các hóa đơn bán lẻ vừa tạo (nếu có sản phẩm trong kho)
    IF @Prod1 IS NOT NULL
    BEGIN
        INSERT INTO InvoiceItems (InvoiceId, ProductId, ProductName, Quantity, UnitPrice, SubTotal)
        SELECT i.Id, @Prod1, @Prod1Name, 1, i.SubTotalAmount, i.SubTotalAmount
        FROM Invoices i
        WHERE i.InvoiceCode IN ('INV-DEMO-D10', 'INV-DEMO-D06', 'INV-DEMO-D03', 'INV-DEMO-D00')
          AND NOT EXISTS (SELECT 1 FROM InvoiceItems it WHERE it.InvoiceId = i.Id);
    END;
END;

-- 10. SEED THÔNG BÁO (Notifications) CHO QUẦY LỄ TÂN & HỘI VIÊN
IF (SELECT COUNT(*) FROM Notifications) < 3
BEGIN
    INSERT INTO Notifications (TargetUsername, TargetRole, Title, Message, Type, IsRead, CreatedAt)
    VALUES
        (NULL,       'Admin',  N'Cảnh báo hội viên sắp hết hạn', N'Có 6 hội viên (gồm Trần Bảo Trâm - GYM-00002) sẽ hết hạn thẻ trong 7 ngày tới. Hãy liên hệ tư vấn gia hạn.', 'Warning', 0, DATEADD(HOUR, -2, @Now)),
        (NULL,       'Staff',  N'Thiết bị cần bảo trì',          N'Xe đạp trượt tuyết Elliptical X8 (EQ-CARDIO-02) đang ở trạng thái bảo trì định kỳ.', 'Alert', 0, DATEADD(HOUR, -1, @Now)),
        ('minhkhoi', 'Member', N'Chào mừng trở lại PulseFit!',   N'Bạn có lịch tập PT 1-1 với HLV Phan Tuấn Anh trong hôm nay và còn 15 buổi PT.', 'Info', 0, DATEADD(MINUTE, -30, @Now));
END;

PRINT '=== SEED FULL DEMO DATA COMPLETED SUCCESSFULLY ===';
