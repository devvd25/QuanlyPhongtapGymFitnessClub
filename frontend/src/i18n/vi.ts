export interface TranslationDictionary {
  common: {
    appName: string;
    brandSub: string;
    loading: string;
    save: string;
    cancel: string;
    create: string;
    edit: string;
    delete: string;
    confirmDelete: string;
    search: string;
    reset: string;
    actions: string;
    close: string;
    yes: string;
    no: string;
    active: string;
    inactive: string;
    all: string;
    none: string;
    noData: string;
    errorSummaryTitle: string;
    status: string;
    detail: string;
    traceId: string;
    retry: string;
    networkError: string;
    backHome: string;
    createdSuccess: string;
    updatedSuccess: string;
    deletedSuccess: string;
    exportCsv: string;
    print: string;
  };
  nav: {
    home: string;
    dashboard: string;
    members: string;
    trainers: string;
    staffs: string;
    products: string;
    invoices: string;
    files: string;
    login: string;
    register: string;
    logout: string;
    switchLang: string;
    menu: string;
    account: string;
    roleAdmin: string;
    roleMember: string;
    guestMode: string;
  };
  landing: {
    badge: string;
    heroLine1: string;
    heroAccent: string;
    heroSubtitle: string;
    ctaDashboard: string;
    ctaRegister: string;
    ctaLogin: string;
    pulseTitle: string;
    pulseMembers: string;
    pulseTrainers: string;
    pulseProducts: string;
    pulseInvoices: string;
    packagesTitle: string;
    packagesSubtitle: string;
    packageSelectCta: string;
    packageMonthsSuffix: string;
    packagePtIncluded: string;
    packageStandardAccess: string;
    trainersTitle: string;
    trainersSubtitle: string;
    viewAllTrainers: string;
    productsTitle: string;
    productsSubtitle: string;
    viewAllProducts: string;
    ctaBannerTitle: string;
    ctaBannerSubtitle: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    username: string;
    password: string;
    signIn: string;
    registerTitle: string;
    registerSubtitle: string;
    createAccount: string;
    alreadyHaveAccount: string;
    noAccount: string;
    tokenCardTitle: string;
    tokenSub: string;
    tokenName: string;
    tokenRole: string;
    tokenExpires: string;
    adminRequiredNotice: string;
    authExpiredNotice: string;
    loginSuccess: string;
    registerSuccess: string;
    logoutSuccess: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    kpiMembers: string;
    kpiRevenue: string;
    kpiTrainerLoad: string;
    kpiOnDutyStaff: string;
    kpiLowStock: string;
    kpiFiles: string;
    revenueChartTitle: string;
    inventoryChartTitle: string;
    recentInvoicesTitle: string;
    trainerCapacityTitle: string;
    emptyRevenue: string;
    emptyInventory: string;
    paidInvoicesSuffix: string;
  };
  members: {
    title: string;
    subtitle: string;
    addMember: string;
    editMember: string;
    detailTitle: string;
    searchPlaceholder: string;
    sortBy: string;
    sortUsername: string;
    sortEmail: string;
    sortCreatedAt: string;
    sortAsc: string;
    sortDesc: string;
    pageSize: string;
    paginationInfo: string;
    prevPage: string;
    nextPage: string;
    username: string;
    email: string;
    password: string;
    fullName: string;
    phone: string;
    gender: string;
    dateOfBirth: string;
    address: string;
    heightCm: string;
    weightKg: string;
    healthNotes: string;
    fitnessGoal: string;
    membershipPackage: string;
    membershipStatus: string;
    membershipEndDate: string;
    isActive: string;
    adminDeleteTooltip: string;
    deleteConfirm: string;
    managePackages: string;
    packageManagerTitle: string;
    addPackage: string;
    editPackage: string;
    packageCode: string;
    packageName: string;
    packagePrice: string;
    packageDuration: string;
    packagePtSessions: string;
    packageDescription: string;
    remainingPtSessions: string;
    assignedTrainer: string;
    bmiLabel: string;
    bmiUnderweight: string;
    bmiNormal: string;
    bmiOverweight: string;
    bmiObese: string;
    renewButton: string;
    renewModalTitle: string;
    usePtButton: string;
    lastLoginAt: string;
  };
  trainers: {
    title: string;
    subtitle: string;
    addTrainer: string;
    editTrainer: string;
    specialtyFilter: string;
    allSpecialties: string;
    hourlyRate: string;
    certifications: string;
    maxMembers: string;
    currentMembers: string;
    assignedMembersTitle: string;
    assignMemberTitle: string;
    selectMember: string;
    assignButton: string;
    unassignButton: string;
    emptyMembers: string;
    deleteConfirm: string;
    capacityFull: string;
    assignSuccess: string;
    unassignSuccess: string;
  };
  staffs: {
    title: string;
    subtitle: string;
    addStaff: string;
    editStaff: string;
    shiftFilter: string;
    allShifts: string;
    dutyFilter: string;
    onDutyOnly: string;
    offDutyOnly: string;
    workShift: string;
    counterNumber: string;
    department: string;
    hireDate: string;
    isOnDuty: string;
    toggleDuty: string;
    onDutyLabel: string;
    offDutyLabel: string;
    deleteConfirm: string;
  };
  products: {
    title: string;
    subtitle: string;
    addProduct: string;
    editProduct: string;
    categoryFilter: string;
    allCategories: string;
    inStockOnly: string;
    price: string;
    stockQuantity: string;
    description: string;
    imageUrl: string;
    adjustStockTitle: string;
    stockDelta: string;
    stockHint: string;
    applyStock: string;
    lowStockBadge: string;
    outOfStockBadge: string;
    inStockBadge: string;
    deleteConfirm: string;
  };
  invoices: {
    title: string;
    subtitle: string;
    newInvoicePos: string;
    detailTitle: string;
    searchPlaceholder: string;
    statusFilter: string;
    allStatuses: string;
    invoiceCode: string;
    staffCashier: string;
    memberCustomer: string;
    walkInCustomer: string;
    paymentMethod: string;
    notes: string;
    itemsTitle: string;
    addItemRow: string;
    removeItem: string;
    product: string;
    quantity: string;
    unitPrice: string;
    subTotal: string;
    totalAmount: string;
    stockAvailable: string;
    changeStatus: string;
    deleteConfirm: string;
    createInvoiceSuccess: string;
    updateInvoiceSuccess: string;
  };
  files: {
    title: string;
    subtitle: string;
    uploadTitle: string;
    dropzonePrompt: string;
    dropzoneHint: string;
    selectedFile: string;
    uploadButton: string;
    uploading: string;
    previewTitle: string;
    previewButton: string;
    downloadButton: string;
    fileName: string;
    fileSize: string;
    contentType: string;
    uploadedAt: string;
    noPreview: string;
    uploadSuccess: string;
    emptyFiles: string;
    deleteConfirm: string;
  };
  enums: {
    gender: Record<'Male' | 'Female' | 'Other', string>;
    package: Record<'Basic' | 'VIP' | 'Diamond', string>;
    memberStatus: Record<'Active' | 'Expired' | 'Suspended', string>;
    specialty: Record<'Gym' | 'Fitness' | 'Bodybuilding' | 'Yoga' | 'Boxing' | 'Pilates', string>;
    workShift: Record<'Morning' | 'Afternoon' | 'Evening' | 'FullDay', string>;
    category: Record<'Drink' | 'Supplement' | 'Clothing' | 'Accessory', string>;
    paymentMethod: Record<'Cash' | 'Card' | 'Transfer', string>;
    invoiceStatus: Record<'Pending' | 'Paid' | 'Cancelled', string>;
  };
  validation: {
    required: string;
    emailInvalid: string;
    usernameMin: string;
    usernameMax: string;
    passwordMin: string;
    passwordMax: string;
    phoneInvalid: string;
    phoneMax: string;
    fullNameMax: string;
    addressMax: string;
    heightRange: string;
    weightRange: string;
    ageRangeTrainer: string;
    ageRangeStaff: string;
    hourlyRateRange: string;
    maxMembersRange: string;
    maxMembersEven: string;
    counterRange: string;
    priceRange: string;
    stockRange: string;
    quantityRange: string;
    invoiceItemsMin: string;
    fileEmpty: string;
    fileTooLarge: string;
    fileUnsupportedType: string;
  };
}

export const viDict: TranslationDictionary = {
  common: {
    appName: 'PULSEFIT CLUB',
    brandSub: 'Hệ thống quản trị phòng Gym',
    loading: 'Đang tải dữ liệu từ máy chủ...',
    save: 'Lưu thay đổi',
    cancel: 'Hủy bỏ',
    create: 'Tạo mới',
    edit: 'Chỉnh sửa',
    delete: 'Xóa',
    confirmDelete: 'Xác nhận xóa',
    search: 'Tìm kiếm',
    reset: 'Đặt lại',
    actions: 'Thao tác',
    close: 'Đóng',
    yes: 'Có',
    no: 'Không',
    active: 'Hoạt động',
    inactive: 'Tạm khóa',
    all: 'Tất cả',
    none: 'Không có',
    noData: 'Chưa có dữ liệu phù hợp.',
    errorSummaryTitle: 'Vui lòng kiểm tra lại các trường thông tin sau:',
    status: 'Trạng thái',
    detail: 'Chi tiết',
    traceId: 'Mã truy vết (TraceId)',
    retry: 'Thử lại',
    networkError: 'Không thể kết nối tới Backend API. Hãy kiểm tra server đang chạy.',
    backHome: 'Về trang chủ',
    createdSuccess: 'Tạo mới thành công.',
    updatedSuccess: 'Cập nhật thành công.',
    deletedSuccess: 'Đã xóa dữ liệu thành công.',
    exportCsv: 'Xuất CSV',
    print: 'In hóa đơn',
  },
  nav: {
    home: 'Trang chủ',
    dashboard: 'Tổng quan',
    members: 'Hội viên',
    trainers: 'Huấn luyện viên',
    staffs: 'Nhân viên',
    products: 'Sản phẩm & Kho',
    invoices: 'Hóa đơn POS',
    files: 'Tài liệu',
    login: 'Đăng nhập',
    register: 'Đăng ký',
    logout: 'Đăng xuất',
    switchLang: 'Đổi ngôn ngữ',
    menu: 'Điều hướng',
    account: 'Tài khoản',
    roleAdmin: 'Quản trị viên (Admin)',
    roleMember: 'Hội viên (Member)',
    guestMode: 'Chế độ khách',
  },
  landing: {
    badge: 'DỮ LIỆU THỜI GIAN THỰC TỪ SQL SERVER API',
    heroLine1: 'BỨT PHÁ GIỚI HẠN',
    heroAccent: 'CHUẨN PHONG ĐỘ',
    heroSubtitle:
      'Nền tảng vận hành toàn diện phòng tập thể hình: quản lý hội viên phân trang lớn, bảng giá gói tập động, điều phối HLV cá nhân, nhân sự trực ca, bán hàng POS trừ/hoàn kho tức thì và lưu trữ hồ sơ.',
    ctaDashboard: 'Vào bảng điều khiển',
    ctaRegister: 'Đăng ký hội viên',
    ctaLogin: 'Đăng nhập tài khoản',
    pulseTitle: 'NHỊP ĐẬP PHÒNG TẬP TRỰC TIẾP',
    pulseMembers: 'Hội viên đang quản lý',
    pulseTrainers: 'Huấn luyện viên chuyên môn',
    pulseProducts: 'Sản phẩm sẵn kho',
    pulseInvoices: 'Hóa đơn đã ghi nhận',
    packagesTitle: 'BẢNG GIÁ GÓI TẬP HỘI VIÊN',
    packagesSubtitle: 'Giá gói tập, thời hạn và số buổi PT đồng bộ trực tiếp từ API /api/MembershipPackages.',
    packageSelectCta: 'Đăng ký gói này',
    packageMonthsSuffix: 'tháng',
    packagePtIncluded: 'Tặng kèm {count} buổi tập PT 1-kèm-1',
    packageStandardAccess: 'Tập luyện toàn thời gian tại khu vực máy tập tiêu chuẩn',
    trainersTitle: 'ĐỘI NGŨ HUẤN LUYỆN VIÊN TIÊU BIỂU',
    trainersSubtitle: 'Dữ liệu đồng bộ trực tiếp từ API Huấn luyện viên theo thời gian thực.',
    viewAllTrainers: 'Quản lý toàn bộ HLV',
    productsTitle: 'SẢN PHẨM SẴN SÀNG TẠI QUẦY',
    productsSubtitle: 'Thực phẩm bổ sung, đồ uống và phụ kiện lấy từ kho hàng thực tế.',
    viewAllProducts: 'Xem toàn bộ kho hàng',
    ctaBannerTitle: 'SẴN SÀNG VẬN HÀNH PHÒNG TẬP CHUYÊN NGHIỆP?',
    ctaBannerSubtitle: 'Đăng nhập bằng tài khoản quản trị hoặc hội viên để trải nghiệm đầy đủ phân quyền JWT.',
  },
  auth: {
    loginTitle: 'ĐĂNG NHẬP HỆ THỐNG',
    loginSubtitle: 'Xác thực JWT qua endpoint POST /api/Users/login để mở khóa phân quyền.',
    username: 'Tên đăng nhập',
    password: 'Mật khẩu',
    signIn: 'Đăng nhập ngay',
    registerTitle: 'ĐĂNG KÝ HỘI VIÊN MỚI',
    registerSubtitle: 'Tạo tài khoản hội viên mới trực tiếp vào bảng Users trong SQL Server.',
    createAccount: 'Hoàn tất đăng ký',
    alreadyHaveAccount: 'Đã có tài khoản? Đăng nhập',
    noAccount: 'Chưa có tài khoản hội viên? Đăng ký mới',
    tokenCardTitle: 'PHIÊN ĐĂNG NHẬP JWT HIỆN TẠI',
    tokenSub: 'Mã người dùng (sub)',
    tokenName: 'Tài khoản (name)',
    tokenRole: 'Quyền hạn (role)',
    tokenExpires: 'Hết hạn lúc',
    adminRequiredNotice: 'Các thao tác xóa dữ liệu yêu cầu đăng nhập bằng tài khoản Admin.',
    authExpiredNotice: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    loginSuccess: 'Đăng nhập thành công!',
    registerSuccess: 'Đăng ký hội viên thành công!',
    logoutSuccess: 'Đã đăng xuất khỏi hệ thống.',
  },
  dashboard: {
    title: 'BẢNG ĐIỀU KHIỂN VẬN HÀNH',
    subtitle: 'Tổng hợp số liệu trực tiếp từ các API của hệ thống Gym Fitness Club.',
    kpiMembers: 'Tổng hội viên',
    kpiRevenue: 'Doanh thu đã thanh toán',
    kpiTrainerLoad: 'Công suất học viên PT',
    kpiOnDutyStaff: 'Nhân viên đang trực ca',
    kpiLowStock: 'Sản phẩm sắp hết (< 10)',
    kpiFiles: 'Tài liệu đã lưu DB',
    revenueChartTitle: 'Doanh thu theo phương thức thanh toán',
    inventoryChartTitle: 'Tồn kho & số mặt hàng theo danh mục',
    recentInvoicesTitle: 'Hóa đơn gần đây nhất',
    trainerCapacityTitle: 'Tỷ lệ nhận học viên của HLV',
    emptyRevenue: 'Chưa có hóa đơn thanh toán để vẽ biểu đồ.',
    emptyInventory: 'Chưa có dữ liệu kho sản phẩm.',
    paidInvoicesSuffix: 'hóa đơn đã thu',
  },
  members: {
    title: 'QUẢN LÝ HỘI VIÊN & GÓI TẬP',
    subtitle: 'Phân trang server-side (500+ bản ghi), theo dõi BMI, điểm danh buổi PT, gia hạn và quản lý bảng giá gói tập.',
    addMember: 'Thêm hội viên',
    editMember: 'Cập nhật hội viên',
    detailTitle: 'Hồ sơ chi tiết hội viên',
    searchPlaceholder: 'Tìm theo username, email, họ tên...',
    sortBy: 'Sắp xếp theo',
    sortUsername: 'Tên đăng nhập',
    sortEmail: 'Email',
    sortCreatedAt: 'Ngày tạo',
    sortAsc: 'Tăng dần',
    sortDesc: 'Giảm dần',
    pageSize: 'Số dòng / trang',
    paginationInfo: 'Trang {page} / {totalPages} — Tổng {total} hội viên',
    prevPage: 'Trang trước',
    nextPage: 'Trang sau',
    username: 'Tên đăng nhập',
    email: 'Email',
    password: 'Mật khẩu',
    fullName: 'Họ và tên',
    phone: 'Số điện thoại',
    gender: 'Giới tính',
    dateOfBirth: 'Ngày sinh',
    address: 'Địa chỉ',
    heightCm: 'Chiều cao (cm)',
    weightKg: 'Cân nặng (kg)',
    healthNotes: 'Ghi chú sức khỏe',
    fitnessGoal: 'Mục tiêu tập luyện',
    membershipPackage: 'Gói tập',
    membershipStatus: 'Trạng thái thẻ',
    membershipEndDate: 'Ngày hết hạn thẻ',
    isActive: 'Trạng thái tài khoản',
    adminDeleteTooltip: 'Yêu cầu quyền Admin để xóa hội viên',
    deleteConfirm: 'Bạn có chắc chắn muốn xóa hội viên "{name}" không?',
    managePackages: 'Bảng giá Gói tập',
    packageManagerTitle: 'Quản lý Gói tập & Bảng giá (MembershipPackages)',
    addPackage: 'Thêm gói tập',
    editPackage: 'Sửa gói tập',
    packageCode: 'Mã gói (Code)',
    packageName: 'Tên gói tập',
    packagePrice: 'Giá gói tập (VNĐ)',
    packageDuration: 'Thời hạn (tháng)',
    packagePtSessions: 'Số buổi PT tặng kèm',
    packageDescription: 'Mô tả quyền lợi',
    remainingPtSessions: 'Buổi PT còn lại',
    assignedTrainer: 'HLV phụ trách',
    bmiLabel: 'Chỉ số BMI',
    bmiUnderweight: 'Thiếu cân',
    bmiNormal: 'Bình thường',
    bmiOverweight: 'Thừa cân',
    bmiObese: 'Béo phì',
    renewButton: 'Gia hạn / Đổi gói',
    renewModalTitle: 'Gia hạn hoặc Nâng cấp Gói tập',
    usePtButton: 'Điểm danh PT (-1)',
    lastLoginAt: 'Đăng nhập gần nhất',
  },
  trainers: {
    title: 'QUẢN LÝ HUẤN LUYỆN VIÊN',
    subtitle: 'Điều phối PT theo chuyên môn, giới hạn học viên chẵn và phân công/gỡ học viên trực tiếp.',
    addTrainer: 'Thêm huấn luyện viên',
    editTrainer: 'Cập nhật huấn luyện viên',
    specialtyFilter: 'Lọc chuyên môn',
    allSpecialties: 'Tất cả chuyên môn',
    hourlyRate: 'Đơn giá PT / giờ (VND)',
    certifications: 'Chứng chỉ chuyên môn',
    maxMembers: 'Số học viên tối đa (chẵn)',
    currentMembers: 'Đang phụ trách',
    assignedMembersTitle: 'Danh sách học viên đang phụ trách',
    assignMemberTitle: 'Phân công hội viên cho HLV',
    selectMember: 'Chọn hội viên cần phân công',
    assignButton: 'Phân công ngay',
    unassignButton: 'Gỡ',
    emptyMembers: 'HLV này hiện chưa được phân công hội viên nào.',
    deleteConfirm: 'Bạn có chắc chắn muốn xóa huấn luyện viên "{name}" không?',
    capacityFull: 'HLV đã đạt số học viên tối đa.',
    assignSuccess: 'Phân công hội viên cho HLV thành công!',
    unassignSuccess: 'Đã gỡ hội viên khỏi danh sách phụ trách của HLV.',
  },
  staffs: {
    title: 'QUẢN LÝ NHÂN VIÊN & CA TRỰC',
    subtitle: 'Quản lý lễ tân, thu ngân, quầy làm việc (1–20) và bật/tắt trạng thái trực ca.',
    addStaff: 'Thêm nhân viên',
    editStaff: 'Cập nhật nhân viên',
    shiftFilter: 'Lọc ca làm việc',
    allShifts: 'Tất cả ca',
    dutyFilter: 'Trạng thái trực',
    onDutyOnly: 'Đang trực ca',
    offDutyOnly: 'Ngoài ca',
    workShift: 'Ca làm việc',
    counterNumber: 'Số quầy (1–20)',
    department: 'Phòng ban',
    hireDate: 'Ngày vào làm',
    isOnDuty: 'Trực ca',
    toggleDuty: 'Đổi ca trực',
    onDutyLabel: 'Đang trực',
    offDutyLabel: 'Nghỉ ca',
    deleteConfirm: 'Bạn có chắc chắn muốn xóa nhân viên "{name}" không?',
  },
  products: {
    title: 'QUẢN LÝ SẢN PHẨM & TỒN KHO',
    subtitle: 'Theo dõi giá bán, danh mục đồ uống/thực phẩm bổ sung và nhập xuất kho nhanh.',
    addProduct: 'Thêm sản phẩm',
    editProduct: 'Cập nhật sản phẩm',
    categoryFilter: 'Danh mục',
    allCategories: 'Tất cả danh mục',
    inStockOnly: 'Chỉ hiện hàng còn trong kho',
    price: 'Giá bán (VND)',
    stockQuantity: 'Số lượng tồn kho',
    description: 'Mô tả sản phẩm',
    imageUrl: 'Đường dẫn ảnh (URL)',
    adjustStockTitle: 'Điều chỉnh số lượng tồn kho',
    stockDelta: 'Số lượng tăng/giảm (âm để xuất kho)',
    stockHint: 'Nhập số dương để nhập thêm, số âm để xuất giảm tồn kho.',
    applyStock: 'Cập nhật kho',
    lowStockBadge: 'Sắp hết hàng',
    outOfStockBadge: 'Hết hàng',
    inStockBadge: 'Còn hàng',
    deleteConfirm: 'Bạn có chắc chắn muốn xóa sản phẩm "{name}" không?',
  },
  invoices: {
    title: 'HÓA ĐƠN & BÁN HÀNG POS',
    subtitle: 'Lập hóa đơn chọn nhân viên thu ngân, hội viên, sản phẩm và tự động trừ/hoàn kho.',
    newInvoicePos: 'Tạo hóa đơn POS',
    detailTitle: 'Chi tiết hóa đơn',
    searchPlaceholder: 'Tìm mã hóa đơn, tên hội viên hoặc thu ngân...',
    statusFilter: 'Trạng thái hóa đơn',
    allStatuses: 'Tất cả trạng thái',
    invoiceCode: 'Mã hóa đơn',
    staffCashier: 'Nhân viên thu ngân',
    memberCustomer: 'Hội viên mua hàng',
    walkInCustomer: 'Khách vãng lai (Không cần tài khoản)',
    paymentMethod: 'Phương thức thanh toán',
    notes: 'Ghi chú',
    itemsTitle: 'Danh sách mặt hàng',
    addItemRow: 'Thêm dòng sản phẩm',
    removeItem: 'Xóa dòng',
    product: 'Sản phẩm',
    quantity: 'Số lượng',
    unitPrice: 'Đơn giá',
    subTotal: 'Thành tiền',
    totalAmount: 'Tổng thanh toán',
    stockAvailable: 'Tồn kho',
    changeStatus: 'Cập nhật trạng thái / ghi chú',
    deleteConfirm: 'Bạn có chắc chắn muốn xóa hóa đơn "{name}" không? (Hệ thống sẽ hoàn lại tồn kho nếu hóa đơn chưa hủy)',
    createInvoiceSuccess: 'Tạo hóa đơn thành công và đã đồng bộ trừ tồn kho!',
    updateInvoiceSuccess: 'Cập nhật hóa đơn thành công!',
  },
  files: {
    title: 'TRUNG TÂM TÀI LIỆU & TỆP TIN',
    subtitle: 'Tải lên, xem trước, tải xuống và quản lý tệp nhị phân trong SQL Server (tối đa 10 MB: Ảnh, PDF, DOCX).',
    uploadTitle: 'Tải lên tệp mới',
    dropzonePrompt: 'Kéo thả tệp vào đây hoặc bấm để chọn từ máy tính',
    dropzoneHint: 'Hỗ trợ: .jpg, .jpeg, .png, .gif, .webp, .pdf, .docx — Tối đa 10 MB.',
    selectedFile: 'Tệp đã chọn',
    uploadButton: 'Tải lên SQL Server',
    uploading: 'Đang tải lên...',
    previewTitle: 'Xem trước tệp ảnh',
    previewButton: 'Xem trước',
    downloadButton: 'Tải xuống',
    fileName: 'Tên tệp',
    fileSize: 'Dung lượng',
    contentType: 'Định dạng MIME',
    uploadedAt: 'Thời gian tải lên',
    noPreview: 'Tệp tài liệu không hỗ trợ xem trước trực tiếp, vui lòng tải xuống.',
    uploadSuccess: 'Tải tệp lên database thành công!',
    emptyFiles: 'Chưa có tệp nào trong bảng StoredFiles.',
    deleteConfirm: 'Bạn có chắc chắn muốn xóa tệp "{name}" khỏi Database không?',
  },
  enums: {
    gender: {
      Male: 'Nam',
      Female: 'Nữ',
      Other: 'Khác',
    },
    package: {
      Basic: 'Cơ bản (Basic)',
      VIP: 'VIP',
      Diamond: 'Kim cương (Diamond)',
    },
    memberStatus: {
      Active: 'Đang hoạt động',
      Expired: 'Hết hạn',
      Suspended: 'Tạm ngưng',
    },
    specialty: {
      Gym: 'Gym',
      Fitness: 'Fitness',
      Bodybuilding: 'Thể hình (Bodybuilding)',
      Yoga: 'Yoga',
      Boxing: 'Boxing',
      Pilates: 'Pilates',
    },
    workShift: {
      Morning: 'Ca sáng (06:00–14:00)',
      Afternoon: 'Ca chiều (14:00–22:00)',
      Evening: 'Ca tối (17:00–22:00)',
      FullDay: 'Toàn thời gian',
    },
    category: {
      Drink: 'Đồ uống',
      Supplement: 'Thực phẩm bổ sung',
      Clothing: 'Trang phục',
      Accessory: 'Phụ kiện',
    },
    paymentMethod: {
      Cash: 'Tiền mặt',
      Card: 'Thẻ ngân hàng',
      Transfer: 'Chuyển khoản',
    },
    invoiceStatus: {
      Pending: 'Chờ xử lý',
      Paid: 'Đã thanh toán',
      Cancelled: 'Đã hủy',
    },
  },
  validation: {
    required: 'Trường này là bắt buộc.',
    emailInvalid: 'Địa chỉ email không đúng định dạng.',
    usernameMin: 'Username tối thiểu 3 ký tự.',
    usernameMax: 'Username tối đa 50 ký tự.',
    passwordMin: 'Mật khẩu tối thiểu 6 ký tự.',
    passwordMax: 'Mật khẩu tối đa 100 ký tự.',
    phoneInvalid: 'Số điện thoại không hợp lệ (chỉ gồm số, dấu + hoặc -).',
    phoneMax: 'Số điện thoại tối đa 15 ký tự.',
    fullNameMax: 'Họ và tên tối đa 100 ký tự.',
    addressMax: 'Địa chỉ tối đa 200 ký tự.',
    heightRange: 'Chiều cao phải từ 50 cm đến 250 cm.',
    weightRange: 'Cân nặng phải từ 20 kg đến 300 kg.',
    ageRangeTrainer: 'Huấn luyện viên phải trong độ tuổi từ 18 đến 60.',
    ageRangeStaff: 'Nhân viên phải trong độ tuổi từ 18 đến 65.',
    hourlyRateRange: 'Đơn giá PT phải từ 100,000 VND đến 5,000,000 VND.',
    maxMembersRange: 'Số học viên tối đa phải từ 2 đến 50.',
    maxMembersEven: 'Số học viên tối đa bắt buộc là số chẵn (2, 4, 6...).',
    counterRange: 'Số quầy làm việc phải từ 1 đến 20.',
    priceRange: 'Giá bán phải từ 0 VND đến 100,000,000 VND.',
    stockRange: 'Số lượng tồn kho phải từ 0 đến 100,000.',
    quantityRange: 'Số lượng phải từ 1 đến 10,000.',
    invoiceItemsMin: 'Hóa đơn phải có ít nhất 1 sản phẩm hợp lệ.',
    fileEmpty: 'Vui lòng chọn một tệp tin có dung lượng > 0 bytes.',
    fileTooLarge: 'Dung lượng tệp vượt quá giới hạn tối đa 10 MB.',
    fileUnsupportedType: 'Định dạng không hỗ trợ. Chỉ chấp nhận ảnh (.jpg, .jpeg, .png, .gif, .webp), .pdf và .docx.',
  },
};
