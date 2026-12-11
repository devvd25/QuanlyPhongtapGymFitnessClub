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
  navGroups: {
    operations: string;
    customers: string;
    commerce: string;
    system: string;
  };
  nav: {
    home: string;
    dashboard: string;
    checkin: string;
    checkinShort: string;
    schedule: string;
    members: string;
    trainers: string;
    staffs: string;
    products: string;
    invoices: string;
    promos: string;
    equipments: string;
    files: string;
    portal: string;
    shop: string;
    auditLogs: string;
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
  notifications: {
    title: string;
    markAllRead: string;
    empty: string;
    bellLabel: string;
    markReadHint: string;
  };
  protected: {
    defaultTitle: string;
    loginRequiredTitle: string;
    loginRequiredDesc: string;
    loginCta: string;
    forbiddenTitle: string;
    forbiddenDesc: string;
    backToDashboard: string;
  };
  landing: {
    badge: string;
    heroLine1: string;
    heroAccent: string;
    heroSubtitle: string;
    heroTrustHours: string;
    heroTrustRating: string;
    heroTrustGear: string;
    ctaDashboard: string;
    ctaRegister: string;
    ctaLogin: string;
    ctaViewPricing: string;
    navFacilities: string;
    navPackages: string;
    navClasses: string;
    navTrainers: string;
    navBmi: string;
    navShop: string;
    pulseTitle: string;
    pulseLiveBadge: string;
    pulseMembers: string;
    pulseTrainers: string;
    pulseProducts: string;
    pulseInvoices: string;
    facilitiesTitle: string;
    facilitiesSubtitle: string;
    facCardioTitle: string;
    facCardioDesc: string;
    facStudioTitle: string;
    facStudioDesc: string;
    facBoxingTitle: string;
    facBoxingDesc: string;
    facSmartTitle: string;
    facSmartDesc: string;
    packagesTitle: string;
    packagesSubtitle: string;
    packagePopularBadge: string;
    packageSelectCta: string;
    packageMonthsSuffix: string;
    packagePtIncluded: string;
    packageStandardAccess: string;
    packageQrIncluded: string;
    classesTitle: string;
    classesSubtitle: string;
    classesBookCta: string;
    classesEmpty: string;
    classesSlotsLeft: string;
    trainersTitle: string;
    trainersSubtitle: string;
    viewAllTrainers: string;
    bmiTitle: string;
    bmiSubtitle: string;
    bmiResultLabel: string;
    bmiAdviceUnderweight: string;
    bmiAdviceNormal: string;
    bmiAdviceOverweight: string;
    bmiAdviceObese: string;
    bmiRecommendedPkg: string;
    bmiActionCta: string;
    productsTitle: string;
    productsSubtitle: string;
    viewAllProducts: string;
    productGuestBuyCta: string;
    faqTitle: string;
    faqSubtitle: string;
    faq1Q: string;
    faq1A: string;
    faq2Q: string;
    faq2A: string;
    faq3Q: string;
    faq3A: string;
    faq4Q: string;
    faq4A: string;
    ctaBannerTitle: string;
    ctaBannerSubtitle: string;
    footerAbout: string;
    footerAddressLabel: string;
    footerAddress: string;
    footerHoursLabel: string;
    footerHours: string;
    footerHotlineLabel: string;
    footerLinksTitle: string;
    footerCopyright: string;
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
    showPassword: string;
    hidePassword: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    kpiOccupancy: string;
    kpiMembers: string;
    kpiRevenue: string;
    kpiTrainerLoad: string;
    kpiOnDutyStaff: string;
    kpiLowStock: string;
    kpiFiles: string;
    todayCheckInsSub: string;
    monthlyRevenueSub: string;
    expiringSoonSub: string;
    activeClassesSub: string;
    activePromosSub: string;
    equipmentIssuesSub: string;
    revenueTrendTitle: string;
    revenueTrendSub: string;
    days14: string;
    filesCount: string;
    equipmentIssuesBadge: string;
    membershipSeries: string;
    retailSeries: string;
    expiringTitle: string;
    handleNow: string;
    memberCol: string;
    phoneCol: string;
    packageCol: string;
    endDateCol: string;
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
    renewPromoLabel: string;
    renewApplyPromo: string;
    renewCreateInvoice: string;
    renewEstimatedTotal: string;
    renewPromoInvalid: string;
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
    typeCol: string;
    discountCol: string;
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
    packagePrefix: string;
    discountLine: string;
    vietQrTitle: string;
    bankLabel: string;
    accountNoLabel: string;
    accountNameLabel: string;
    amountLabel: string;
    transferContentLabel: string;
    confirmWebhookDemo: string;
    alreadyPaidBadge: string;
    invalidPromo: string;
    atLeastOneItemOrPkg: string;
    selfServiceCashier: string;
    optionalPackageLabel: string;
    noPackageOption: string;
    promoLabel: string;
    applyPromo: string;
    subtotalShort: string;
    discountShort: string;
    printBrandHeader: string;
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
  checkin: {
    title: string;
    subtitle: string;
    liveOccupancy: string;
    grantedToday: string;
    deniedToday: string;
    scanCardTitle: string;
    identifierLabel: string;
    accessZoneLabel: string;
    zoneGymFloor: string;
    zonePtSession: string;
    zoneGroupClass: string;
    verifyButton: string;
    packageLabel: string;
    daysLeftLabel: string;
    daysUnit: string;
    ptLeftLabel: string;
    expiringWarning: string;
    alreadyCheckedInBadge: string;
    quickCheckOut: string;
    currentlyInsideTitle: string;
    noActiveCheckIns: string;
    checkOutBtn: string;
    recentLogsTitle: string;
    colCardCode: string;
    colMember: string;
    colZone: string;
    colStaff: string;
    colStatus: string;
    colCheckIn: string;
    colCheckOut: string;
    statusGranted: string;
    statusDenied: string;
    openCameraBtn: string;
    stopCameraBtn: string;
    scanImageBtn: string;
    cameraActiveHint: string;
    cameraError: string;
    qrImageNotFound: string;
    qrDetectedToast: string;
  };
  schedule: {
    title: string;
    subtitle: string;
    bookPtBtn: string;
    newClassBtn: string;
    tabClasses: string;
    tabPt: string;
    slotsSuffix: string;
    defaultDesc: string;
    coachPrefix: string;
    freeCoach: string;
    fullBtn: string;
    bookSpotBtn: string;
    rosterBtn: string;
    colTrainer: string;
    colMember: string;
    colTimeSlot: string;
    colNotes: string;
    colStatus: string;
    colActions: string;
    ptRemaining: string;
    completePtBtn: string;
    cancelBtn: string;
    bookMemberModalTitle: string;
    selectMemberLabel: string;
    selectMemberPlaceholder: string;
    confirmBookBtn: string;
    createClassModalTitle: string;
    classTitleLabel: string;
    classCategoryLabel: string;
    trainerLabel: string;
    selectTrainerPlaceholder: string;
    roomLabel: string;
    startLabel: string;
    endLabel: string;
    maxCapLabel: string;
    descLabel: string;
    createClassBtn: string;
    createPtModalTitle: string;
    workoutNotesLabel: string;
    workoutNotesPlaceholder: string;
    bookPtSubmitBtn: string;
    timeOrderError: string;
    rosterModalTitle: string;
    rosterEmpty: string;
    markAttendedBtn: string;
    cancelBookingBtn: string;
    statusScheduled: string;
    statusCompleted: string;
    statusCancelled: string;
    statusBooked: string;
    statusAttended: string;
  };
  promos: {
    title: string;
    subtitle: string;
    newPromoBtn: string;
    statusActive: string;
    statusPaused: string;
    minOrder: string;
    usedLabel: string;
    usageUnit: string;
    validUntil: string;
    pauseBtn: string;
    activateBtn: string;
    createModalTitle: string;
    codeLabel: string;
    typeLabel: string;
    typePercent: string;
    typeFixed: string;
    valueLabel: string;
    minOrderLabel: string;
    maxUsageLabel: string;
    descLabel: string;
    createBtn: string;
    createdToast: string;
    percentRangeError: string;
    positiveValueError: string;
  };
  equipments: {
    title: string;
    subtitle: string;
    addBtn: string;
    filterLabel: string;
    allStatuses: string;
    statusOperational: string;
    statusMaintenance: string;
    statusBroken: string;
    colCode: string;
    colName: string;
    colLocation: string;
    colNextMaint: string;
    colStatus: string;
    colActions: string;
    createModalTitle: string;
    codeLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    categoryLabel: string;
    brandLabel: string;
    locationLabel: string;
    notesLabel: string;
    saveBtn: string;
    createdToast: string;
  };
  auditLogs: {
    title: string;
    subtitle: string;
    filterLabel: string;
    allActions: string;
    colTime: string;
    colActor: string;
    colAction: string;
    colEntity: string;
    colDetails: string;
  };
  portal: {
    title: string;
    subtitle: string;
    digitalCardTitle: string;
    downloadQrBtn: string;
    cardInstruction: string;
    staffCardSubtitle: string;
    membershipExpiry: string;
    ptSessionsLeft: string;
    sessionsUnit: string;
    renewCardTitle: string;
    selectPackageLabel: string;
    selectPackagePlaceholder: string;
    promoLabel: string;
    createVietQrBtn: string;
    staffNoticeTitle: string;
    staffNoticeDesc: string;
    changePasswordTitle: string;
    currentPasswordPlaceholder: string;
    newPasswordPlaceholder: string;
    updatePasswordBtn: string;
    inbodyTitle: string;
    inbodyEmpty: string;
    weightSeries: string;
    addMetricTitle: string;
    heightLabel: string;
    weightLabel: string;
    bodyFatLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveMetricBtn: string;
    metricSavedToast: string;
    vietQrCreatedToast: string;
    vietQrModalTitle: string;
    confirmWebhookBtn: string;
    renewalNote: string;
    roleLabel: string;
    emailLabel: string;
    phoneLabel: string;
  };
  shop: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    addToCart: string;
    inCartCount: string;
    outOfStock: string;
    stockLeft: string;
    cartTitle: string;
    cartEmpty: string;
    clearCart: string;
    promoLabel: string;
    applyPromo: string;
    noteLabel: string;
    notePlaceholder: string;
    subtotal: string;
    discount: string;
    total: string;
    checkoutVietQrBtn: string;
    orderCreatedToast: string;
    myOrdersTitle: string;
    myOrdersEmpty: string;
    colOrderCode: string;
    colItems: string;
    colTotal: string;
    colStatus: string;
    colDate: string;
    payQrBtn: string;
    defaultOrderNote: string;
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
    ageRangeMember: string;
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
  navGroups: {
    operations: 'Vận hành',
    customers: 'Khách hàng & Nhân sự',
    commerce: 'Thương mại & Kho',
    system: 'Tài sản & Hệ thống',
  },
  nav: {
    home: 'Trang chủ',
    dashboard: 'Tổng quan',
    checkin: 'Check-in QR',
    checkinShort: 'Check-in',
    schedule: 'Lịch Lớp & PT',
    members: 'Hội viên',
    trainers: 'Huấn luyện viên',
    staffs: 'Nhân viên',
    products: 'Sản phẩm & Kho',
    invoices: 'Hóa đơn POS',
    promos: 'Mã giảm giá',
    equipments: 'Thiết bị',
    files: 'Tài liệu',
    portal: 'Thẻ QR & Portal',
    shop: 'Mua hàng (Shop)',
    auditLogs: 'Nhật ký Audit',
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
  notifications: {
    title: 'Thông báo',
    markAllRead: 'Đọc hết',
    empty: 'Không có thông báo mới.',
    bellLabel: 'Mở danh sách thông báo',
    markReadHint: 'Nhấn để đánh dấu đã đọc',
  },
  protected: {
    defaultTitle: 'Quyền truy cập',
    loginRequiredTitle: 'Yêu cầu đăng nhập',
    loginRequiredDesc: 'Vui lòng đăng nhập để sử dụng chức năng này.',
    loginCta: 'Đăng nhập ngay',
    forbiddenTitle: 'Không đủ quyền truy cập',
    forbiddenDesc: 'Trang này chỉ dành cho vai trò: {roles}. Tài khoản hiện tại của bạn là',
    backToDashboard: 'Quay lại Bảng điều khiển',
  },
  landing: {
    badge: 'CLB THỂ HÌNH & FITNESS CHUẨN 5 SAO • MỞ CỬA 05:30 – 22:00',
    heroLine1: 'BỨT PHÁ GIỚI HẠN',
    heroAccent: 'CHUẨN PHONG ĐỘ',
    heroSubtitle:
      'Không gian tập luyện hiện đại với hệ thống máy tập Technogym, đội ngũ HLV cá nhân chuyên nghiệp, lớp nhóm Yoga/HIIT/Boxing mỗi ngày, check-in QR 1 chạm và theo dõi tiến độ InBody trực tuyến.',
    heroTrustHours: 'Mở cửa 05:30 – 22:00 mỗi ngày',
    heroTrustRating: '4.9/5 từ hội viên thực tế',
    heroTrustGear: '100% Thiết bị nhập khẩu',
    ctaDashboard: 'Vào bảng điều khiển',
    ctaRegister: 'Đăng ký hội viên ngay',
    ctaLogin: 'Đăng nhập tài khoản',
    ctaViewPricing: 'Xem bảng giá gói tập',
    navFacilities: 'Tiện ích',
    navPackages: 'Gói tập',
    navClasses: 'Lịch lớp',
    navTrainers: 'HLV',
    navBmi: 'Tính BMI',
    navShop: 'Cửa hàng',
    pulseTitle: 'NHỊP ĐẬP CÂU LẠC BỘ',
    pulseLiveBadge: 'ĐANG HOẠT ĐỘNG',
    pulseMembers: 'Hội viên đồng hành',
    pulseTrainers: 'HLV chuyên môn cao',
    pulseProducts: 'Sản phẩm Pro Shop',
    pulseInvoices: 'Giao dịch thành công',
    facilitiesTitle: 'KHÔNG GIAN & TIỆN ÍCH CHUẨN 5 SAO',
    facilitiesSubtitle: 'Đầu tư đồng bộ từ khu tạ tự do, studio nhóm cho đến trải nghiệm số hóa thông minh.',
    facCardioTitle: 'Khu Cardio & Strength',
    facCardioDesc: 'Dàn máy chạy bộ Technogym, Smith Machine, khu tạ rời chuẩn thi đấu được bảo trì định kỳ.',
    facStudioTitle: 'Studio Yoga & HIIT',
    facStudioDesc: 'Phòng tập ánh sáng tự nhiên, sàn giảm chấn chuyên dụng cho Yoga, Pilates, Zumba và HIIT.',
    facBoxingTitle: 'Boxing & Functional',
    facBoxingDesc: 'Khu sàn đấm bốc, bao cát và dụng cụ chức năng rèn luyện phản xạ, đốt năng lượng tối đa.',
    facSmartTitle: 'Check-in QR & InBody',
    facSmartDesc: 'Thẻ hội viên QR điện tử ngay trên điện thoại, theo dõi biểu đồ BMI/InBody và thanh toán VietQR.',
    packagesTitle: 'BẢNG GIÁ GÓI TẬP HỘI VIÊN',
    packagesSubtitle: 'Minh bạch quyền lợi, thời hạn linh hoạt và tặng kèm buổi tập 1-kèm-1 cùng Huấn luyện viên.',
    packagePopularBadge: 'PHỔ BIẾN NHẤT',
    packageSelectCta: 'Đăng ký gói này',
    packageMonthsSuffix: 'tháng',
    packagePtIncluded: 'Tặng kèm {count} buổi tập PT 1-kèm-1',
    packageStandardAccess: 'Tập luyện toàn thời gian tại tất cả khu vực máy tập',
    packageQrIncluded: 'Tích hợp thẻ QR điện tử & theo dõi tiến độ InBody',
    classesTitle: 'LỊCH LỚP HỌC NHÓM SẮP DIỄN RA',
    classesSubtitle: 'Đa dạng bộ môn từ Yoga thư giãn đến HIIT đốt mỡ và Kickboxing — giữ chỗ nhanh chống quá tải.',
    classesBookCta: 'Đăng ký giữ chỗ',
    classesEmpty: 'Lịch lớp mới đang được cập nhật, vui lòng quay lại sau.',
    classesSlotsLeft: 'Còn {count} chỗ trống',
    trainersTitle: 'ĐỘI NGŨ HUẤN LUYỆN VIÊN TIÊU BIỂU',
    trainersSubtitle: 'Các chuyên gia thể hình, dinh dưỡng và phục hồi có chứng chỉ quốc tế đồng hành 1-kèm-1.',
    viewAllTrainers: 'Quản lý toàn bộ HLV',
    bmiTitle: 'CÔNG CỤ TÍNH BMI & GỢI Ý LỘ TRÌNH MIỄN PHÍ',
    bmiSubtitle: 'Nhập chiều cao và cân nặng của bạn để xem chỉ số cơ thể và gói tập phù hợp nhất tại PulseFit.',
    bmiResultLabel: 'Chỉ số BMI của bạn',
    bmiAdviceUnderweight: 'Cơ thể đang thiếu cân nhẹ — nên ưu tiên giáo án tăng cơ kết hợp thực phẩm bổ sung Whey/Creatine và PT kèm kỹ thuật.',
    bmiAdviceNormal: 'Chỉ số cơ thể rất cân đối! Duy trì lịch tập 3–4 buổi/tuần kết hợp lớp nhóm HIIT hoặc Yoga để tăng độ săn chắc.',
    bmiAdviceOverweight: 'Đang thừa cân nhẹ — lộ trình Cardio + HIIT đốt mỡ và theo dõi InBody hàng tuần sẽ giúp cải thiện vóc dáng nhanh chóng.',
    bmiAdviceObese: 'Nên tập luyện có HLV 1-kèm-1 hướng dẫn chuẩn khớp, kết hợp giáo án dinh dưỡng kiểm soát calo an toàn và bền vững.',
    bmiRecommendedPkg: 'Gói tập khuyên dùng',
    bmiActionCta: 'Đăng ký theo lộ trình này',
    productsTitle: 'PRO SHOP — SẢN PHẨM SẴN SÀNG TẠI QUẦY',
    productsSubtitle: 'Bình lắc Shaker, Whey Protein, BCAA, găng tay, dây kéo lưng và đồ uống năng lượng chính hãng.',
    viewAllProducts: 'Xem toàn bộ kho hàng',
    productGuestBuyCta: 'Đăng nhập để đặt mua',
    faqTitle: 'CÂU HỎI THƯỜNG GẶP',
    faqSubtitle: 'Giải đáp nhanh các thắc mắc phổ biến trước khi bắt đầu tập luyện tại PulseFit Club.',
    faq1Q: 'Câu lạc bộ mở cửa khung giờ nào trong tuần?',
    faq1A: 'PulseFit Club mở cửa xuyên suốt từ 05:30 sáng đến 22:00 tối tất cả các ngày từ Thứ 2 đến Chủ Nhật (bao gồm ngày lễ).',
    faq2Q: 'Tôi có thể đăng ký hội viên và thanh toán online không?',
    faq2A: 'Hoàn toàn được! Bạn chỉ cần bấm "Đăng ký hội viên", chọn gói tập mong muốn, nhập mã khuyến mãi (như WELCOME10) và thanh toán qua mã VietQR trong 30 giây.',
    faq3Q: 'Thẻ tập QR điện tử sử dụng như thế nào khi đến phòng tập?',
    faq3A: 'Sau khi đăng nhập vào Cổng Hội viên, bạn chỉ cần mở mã QR cá nhân trên điện thoại đưa cho lễ tân quét tại cổng Check-in — không cần mang thẻ cứng.',
    faq4Q: 'Người mới bắt đầu chưa biết tập máy có được hướng dẫn không?',
    faq4A: 'Có! Các gói VIP và Diamond đều tặng kèm từ 6 đến 24 buổi tập 1-kèm-1 cùng HLV cá nhân, đồng thời bạn được đo chỉ số InBody và thiết kế lộ trình riêng.',
    ctaBannerTitle: 'SẴN SÀNG BẮT ĐẦU HÀNH TRÌNH THAY ĐỔI VÓC DÁNG?',
    ctaBannerSubtitle: 'Đăng ký tài khoản hội viên miễn phí hôm nay để nhận ưu đãi giảm 10% với mã WELCOME10.',
    footerAbout: 'Hệ thống phòng tập Gym & Fitness hiện đại tích hợp công nghệ quản lý thông minh, thẻ QR check-in và huấn luyện cá nhân hóa.',
    footerAddressLabel: 'Địa chỉ CLB',
    footerAddress: '120 Nguyễn Văn Linh, Quận Hải Châu, TP. Đà Nẵng',
    footerHoursLabel: 'Giờ mở cửa',
    footerHours: '05:30 – 22:00 (Thứ 2 – Chủ Nhật)',
    footerHotlineLabel: 'Hotline tư vấn',
    footerLinksTitle: 'Khám phá nhanh',
    footerCopyright: '© 2026 PulseFit Gym Fitness Club. Bảo lưu mọi quyền.',
  },
  auth: {
    loginTitle: 'ĐĂNG NHẬP HỆ THỐNG',
    loginSubtitle: 'Đăng nhập bằng tài khoản Hội viên, Huấn luyện viên, Nhân viên hoặc Quản trị viên.',
    username: 'Tên đăng nhập',
    password: 'Mật khẩu',
    signIn: 'Đăng nhập ngay',
    registerTitle: 'ĐĂNG KÝ HỘI VIÊN MỚI',
    registerSubtitle: 'Tạo tài khoản hội viên PulseFit Club để nhận thẻ QR điện tử, theo dõi InBody và đặt lịch tập ngay hôm nay.',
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
    showPassword: 'Hiện mật khẩu',
    hidePassword: 'Ẩn mật khẩu',
  },
  dashboard: {
    title: 'BẢNG ĐIỀU KHIỂN VẬN HÀNH',
    subtitle: 'Tổng hợp số liệu trực tiếp từ các API của hệ thống Gym Fitness Club.',
    kpiOccupancy: 'Đang tập trực tiếp',
    kpiMembers: 'Tổng hội viên',
    kpiRevenue: 'Doanh thu đã thanh toán',
    kpiTrainerLoad: 'Công suất học viên PT',
    kpiOnDutyStaff: 'Nhân viên đang trực ca',
    kpiLowStock: 'Sản phẩm sắp hết (< 10)',
    kpiFiles: 'Tài liệu đã lưu DB',
    todayCheckInsSub: '{count} lượt vào hôm nay',
    monthlyRevenueSub: 'Tháng này: {amount}',
    expiringSoonSub: '{count} sắp hết hạn (<= 7 ngày)',
    activeClassesSub: '{count} lớp nhóm đang mở',
    activePromosSub: '{count} voucher đang chạy',
    equipmentIssuesSub: '{count} thiết bị cần bảo trì',
    revenueTrendTitle: 'Xu hướng Doanh thu 14 ngày (Gói tập vs Bán lẻ POS)',
    revenueTrendSub: 'Gói tập: {membership} · Bán lẻ POS: {retail}',
    days14: '14 ngày',
    filesCount: '{count} tệp',
    equipmentIssuesBadge: '{count} máy bảo trì',
    membershipSeries: 'Gói tập & Gia hạn',
    retailSeries: 'Bán lẻ POS',
    expiringTitle: 'Hội viên sắp hết hạn trong 7 ngày tới (Cần chăm sóc gia hạn)',
    handleNow: 'Xử lý ngay →',
    memberCol: 'Hội viên',
    phoneCol: 'SĐT',
    packageCol: 'Gói tập',
    endDateCol: 'Ngày hết hạn',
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
    renewPromoLabel: 'Mã giảm giá (tùy chọn)',
    renewApplyPromo: 'Kiểm tra mã',
    renewCreateInvoice: 'Tự động tạo hóa đơn doanh thu đã thanh toán',
    renewEstimatedTotal: 'Tổng thanh toán dự kiến',
    renewPromoInvalid: 'Mã giảm giá không hợp lệ.',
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
    typeCol: 'Loại hóa đơn',
    discountCol: 'Giảm giá',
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
    packagePrefix: 'Gói tập',
    discountLine: 'Giảm giá ({code})',
    vietQrTitle: 'Chuyển khoản VietQR',
    bankLabel: 'Ngân hàng',
    accountNoLabel: 'Số tài khoản',
    accountNameLabel: 'Chủ tài khoản',
    amountLabel: 'Số tiền',
    transferContentLabel: 'Nội dung CK',
    confirmWebhookDemo: 'Xác nhận Webhook đã nhận tiền (Demo)',
    alreadyPaidBadge: 'Hóa đơn đã thanh toán',
    invalidPromo: 'Mã giảm giá không hợp lệ.',
    atLeastOneItemOrPkg: 'Vui lòng chọn ít nhất 1 gói tập hoặc 1 sản phẩm.',
    selfServiceCashier: '-- Tự phục vụ / Không chọn --',
    optionalPackageLabel: 'Bán / Gia hạn Gói tập (tùy chọn)',
    noPackageOption: '-- Không kèm gói tập --',
    promoLabel: 'Mã khuyến mãi (VD: WELCOME10, GYM100K)',
    applyPromo: 'Áp dụng mã',
    subtotalShort: 'Tạm tính',
    discountShort: 'Giảm',
    printBrandHeader: 'PHIẾU THU / HÓA ĐƠN THANH TOÁN',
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
  checkin: {
    title: 'KIỂM SOÁT RA VÀO & CHECK-IN QR',
    subtitle: 'Quét mã QR / mã thẻ GYM-00001 / username / SĐT, theo dõi số người đang tập trực tiếp.',
    liveOccupancy: 'Đang tập trong phòng',
    grantedToday: 'Lượt vào hợp lệ hôm nay',
    deniedToday: 'Bị từ chối hôm nay',
    scanCardTitle: 'Quét thẻ / Nhập mã Check-in',
    identifierLabel: 'Mã thẻ QR (VD: GYM-00001), Username hoặc SĐT',
    accessZoneLabel: 'Khu vực tập',
    zoneGymFloor: 'Khu tập tự do (Gym Floor)',
    zonePtSession: 'Tập cùng HLV (PT Session)',
    zoneGroupClass: 'Lớp học nhóm (Group Class)',
    verifyButton: 'Kiểm tra thẻ & Mở cửa',
    packageLabel: 'Gói tập',
    daysLeftLabel: 'Còn lại',
    daysUnit: 'ngày',
    ptLeftLabel: 'Buổi PT',
    expiringWarning: 'Thẻ sắp hết hạn! Nhắc hội viên gia hạn tại quầy.',
    alreadyCheckedInBadge: 'Đang ở trong phòng tập',
    quickCheckOut: 'Check-out ngay',
    currentlyInsideTitle: 'Hội viên đang tập hiện tại',
    noActiveCheckIns: 'Chưa có hội viên đang check-in.',
    checkOutBtn: 'Check-out',
    recentLogsTitle: 'Lịch sử Check-in / Check-out gần đây',
    colCardCode: 'Mã thẻ',
    colMember: 'Hội viên',
    colZone: 'Khu vực',
    colStaff: 'Nhân viên trực',
    colStatus: 'Trạng thái',
    colCheckIn: 'Giờ vào',
    colCheckOut: 'Giờ ra',
    statusGranted: 'Cho phép',
    statusDenied: 'Từ chối',
    openCameraBtn: 'Mở Camera quét QR',
    stopCameraBtn: 'Tắt Camera',
    scanImageBtn: 'Quét từ ảnh QR',
    cameraActiveHint: 'Đưa mã QR trên điện thoại hoặc thẻ hội viên vào khung hình camera...',
    cameraError: 'Không thể mở camera (hãy cấp quyền camera hoặc dùng nút "Quét từ ảnh QR").',
    qrImageNotFound: 'Không tìm thấy mã QR hợp lệ trong ảnh đã chọn.',
    qrDetectedToast: 'Đã đọc mã QR: {code}',
  },
  schedule: {
    title: 'LỊCH LỚP HỌC NHÓM & ĐẶT LỊCH PT',
    subtitle: 'Quản lý lớp Yoga/HIIT/Boxing chống quá tải sĩ số và lịch hẹn PT 1-kèm-1 tự động trừ buổi.',
    bookPtBtn: 'Đặt lịch PT 1-1',
    newClassBtn: 'Tạo lớp nhóm mới',
    tabClasses: 'Lớp học nhóm ({count})',
    tabPt: 'Lịch PT 1-kèm-1 ({count})',
    slotsSuffix: 'chỗ',
    defaultDesc: 'Lớp tập nhóm chuyên nghiệp cùng HLV.',
    coachPrefix: 'HLV',
    freeCoach: 'Tự do',
    fullBtn: 'Đã đầy',
    bookSpotBtn: 'Đặt chỗ',
    rosterBtn: 'Điểm danh ({count})',
    colTrainer: 'HLV',
    colMember: 'Hội viên',
    colTimeSlot: 'Khung giờ',
    colNotes: 'Ghi chú giáo án',
    colStatus: 'Trạng thái',
    colActions: 'Thao tác',
    ptRemaining: 'Còn {count} buổi PT',
    completePtBtn: 'Hoàn thành (-1 PT)',
    cancelBtn: 'Hủy',
    bookMemberModalTitle: 'Chọn hội viên đặt chỗ lớp học',
    selectMemberLabel: 'Hội viên',
    selectMemberPlaceholder: '-- Chọn hội viên --',
    confirmBookBtn: 'Xác nhận đặt chỗ',
    createClassModalTitle: 'Tạo Lớp học Nhóm mới',
    classTitleLabel: 'Tên lớp học',
    classCategoryLabel: 'Bộ môn',
    trainerLabel: 'Huấn luyện viên',
    selectTrainerPlaceholder: '-- Chọn HLV --',
    roomLabel: 'Phòng tập',
    startLabel: 'Bắt đầu',
    endLabel: 'Kết thúc',
    maxCapLabel: 'Sĩ số tối đa',
    descLabel: 'Mô tả',
    createClassBtn: 'Tạo lớp học',
    createPtModalTitle: 'Đặt lịch tập PT 1-kèm-1',
    workoutNotesLabel: 'Giáo án / Ghi chú buổi tập',
    workoutNotesPlaceholder: 'Push Day: Ngực & Vai, 60 phút',
    bookPtSubmitBtn: 'Đặt lịch ngay',
    timeOrderError: 'Thời gian kết thúc phải lớn hơn thời gian bắt đầu.',
    rosterModalTitle: 'Danh sách học viên & Điểm danh',
    rosterEmpty: 'Chưa có học viên nào đăng ký lớp này.',
    markAttendedBtn: 'Có mặt',
    cancelBookingBtn: 'Hủy chỗ',
    statusScheduled: 'Đã đặt lịch',
    statusCompleted: 'Hoàn thành',
    statusCancelled: 'Đã hủy',
    statusBooked: 'Đã giữ chỗ',
    statusAttended: 'Đã điểm danh',
  },
  promos: {
    title: 'MÃ GIẢM GIÁ & KHUYẾN MÃI (VOUCHERS)',
    subtitle: 'Tạo mã giảm % hoặc tiền mặt áp dụng tự động tại quầy POS và khi gia hạn gói tập.',
    newPromoBtn: 'Tạo mã khuyến mãi',
    statusActive: 'Đang chạy',
    statusPaused: 'Tạm tắt',
    minOrder: 'Đơn tối thiểu',
    usedLabel: 'Đã dùng',
    usageUnit: 'lượt',
    validUntil: 'Hạn đến',
    pauseBtn: 'Tạm tắt',
    activateBtn: 'Kích hoạt',
    createModalTitle: 'Tạo Mã Khuyến Mãi mới',
    codeLabel: 'Mã Voucher (VD: SUMMER20)',
    typeLabel: 'Loại giảm giá',
    typePercent: 'Phần trăm (%)',
    typeFixed: 'Số tiền cố định (VNĐ)',
    valueLabel: 'Giá trị giảm',
    minOrderLabel: 'Đơn tối thiểu (VNĐ)',
    maxUsageLabel: 'Số lượt dùng tối đa',
    descLabel: 'Mô tả',
    createBtn: 'Tạo mã',
    createdToast: 'Đã tạo mã khuyến mãi mới!',
    percentRangeError: 'Giảm giá theo phần trăm phải từ 1% đến 100%.',
    positiveValueError: 'Giá trị giảm phải lớn hơn 0.',
  },
  equipments: {
    title: 'QUẢN LÝ THIẾT BỊ & BẢO TRÌ PHÒNG TẬP',
    subtitle: 'Theo dõi tài sản máy móc, trạng thái vận hành và lịch bảo trì định kỳ phòng Gym.',
    addBtn: 'Thêm thiết bị',
    filterLabel: 'Lọc theo trạng thái thiết bị',
    allStatuses: 'Tất cả trạng thái',
    statusOperational: 'Hoạt động tốt',
    statusMaintenance: 'Đang bảo trì',
    statusBroken: 'Đang hỏng',
    colCode: 'Mã TB',
    colName: 'Tên thiết bị',
    colLocation: 'Khu vực',
    colNextMaint: 'Bảo trì tiếp theo',
    colStatus: 'Trạng thái',
    colActions: 'Thao tác',
    createModalTitle: 'Thêm Thiết bị mới',
    codeLabel: 'Mã thiết bị',
    nameLabel: 'Tên máy / thiết bị',
    namePlaceholder: 'Máy chạy bộ Technogym',
    categoryLabel: 'Phân loại',
    brandLabel: 'Thương hiệu',
    locationLabel: 'Vị trí đặt máy',
    notesLabel: 'Ghi chú',
    saveBtn: 'Lưu thiết bị',
    createdToast: 'Đã thêm thiết bị mới!',
  },
  auditLogs: {
    title: 'NHẬT KÝ KIỂM TOÁN HỆ THỐNG (AUDIT LOGS)',
    subtitle: 'Ghi vết toàn bộ thao tác quan trọng (tạo/hủy/xóa hóa đơn, gia hạn, check-in, xóa dữ liệu) dành cho Admin.',
    filterLabel: 'Lọc theo loại hành động',
    allActions: 'Tất cả hành động',
    colTime: 'Thời gian',
    colActor: 'Người thực hiện',
    colAction: 'Hành động',
    colEntity: 'Đối tượng',
    colDetails: 'Chi tiết',
  },
  portal: {
    title: 'CỔNG THÔNG TIN HỘI VIÊN & THẺ QR',
    subtitle: 'Thẻ hội viên QR điện tử check-in, biểu đồ tiến độ InBody/BMI, tự gia hạn VietQR và đổi mật khẩu.',
    digitalCardTitle: 'Thẻ Điện tử Cá nhân',
    downloadQrBtn: 'Tải ảnh mã QR (PNG)',
    cardInstruction: 'Đưa mã QR này cho lễ tân tại mục Check-in để vào phòng tập',
    staffCardSubtitle: 'Thẻ định danh nội bộ dành cho tài khoản quản trị / nhân sự',
    membershipExpiry: 'Hạn thẻ tập',
    ptSessionsLeft: 'Buổi PT còn lại',
    sessionsUnit: 'buổi',
    renewCardTitle: 'Gia hạn / Nâng cấp Gói tập qua VietQR',
    selectPackageLabel: 'Chọn gói tập',
    selectPackagePlaceholder: '-- Chọn gói tập --',
    promoLabel: 'Mã giảm giá (VD: WELCOME10, GYM100K)',
    createVietQrBtn: 'Tạo mã VietQR thanh toán ngay',
    staffNoticeTitle: 'Hồ sơ tài khoản Quản trị / Nhân sự',
    staffNoticeDesc: 'Tài khoản của bạn thuộc nhóm vận hành. Chức năng tự gia hạn gói tập và theo dõi InBody chỉ hiển thị cho tài khoản Hội viên (Member).',
    changePasswordTitle: 'Đổi mật khẩu tài khoản',
    currentPasswordPlaceholder: 'Mật khẩu hiện tại',
    newPasswordPlaceholder: 'Mật khẩu mới (>= 6 ký tự)',
    updatePasswordBtn: 'Cập nhật mật khẩu',
    inbodyTitle: 'Tiến độ Thể hình & InBody (Cân nặng / BMI)',
    inbodyEmpty: 'Chưa có dữ liệu đo InBody. Hãy nhập mốc đầu tiên bên cạnh!',
    weightSeries: 'Cân nặng (kg)',
    addMetricTitle: 'Ghi nhận chỉ số mới',
    heightLabel: 'Chiều cao (cm)',
    weightLabel: 'Cân nặng (kg)',
    bodyFatLabel: '% Mỡ cơ thể (tùy chọn)',
    notesLabel: 'Ghi chú',
    notesPlaceholder: 'Tuần 4 giảm mỡ...',
    saveMetricBtn: 'Lưu chỉ số InBody',
    metricSavedToast: 'Đã lưu chỉ số cơ thể InBody!',
    vietQrCreatedToast: 'Đã tạo mã chuyển khoản VietQR! Quét để thanh toán.',
    vietQrModalTitle: 'Thanh toán VietQR',
    confirmWebhookBtn: 'Mô phỏng Webhook xác nhận đã chuyển khoản',
    renewalNote: 'Tự gia hạn gói tập qua Member Portal (VietQR)',
    roleLabel: 'Vai trò',
    emailLabel: 'Email',
    phoneLabel: 'Số điện thoại',
  },
  shop: {
    title: 'CỬA HÀNG PHÒNG TẬP (PRO SHOP)',
    subtitle: 'Đặt mua bình lắc Shaker, thực phẩm bổ sung, đồ uống, phụ kiện tập Gym và thanh toán nhanh qua VietQR.',
    searchPlaceholder: 'Tìm bình lắc, whey, găng tay, nước uống...',
    addToCart: 'Thêm vào giỏ',
    inCartCount: 'Trong giỏ: {count}',
    outOfStock: 'Hết hàng',
    stockLeft: 'Còn {count}',
    cartTitle: 'Giỏ hàng của bạn',
    cartEmpty: 'Chưa có sản phẩm nào trong giỏ. Hãy chọn sản phẩm bên trái!',
    clearCart: 'Xóa giỏ',
    promoLabel: 'Mã giảm giá (VD: WELCOME10, GYM100K)',
    applyPromo: 'Áp dụng',
    noteLabel: 'Ghi chú nhận hàng',
    notePlaceholder: 'Nhận tại quầy lễ tân tầng 1...',
    subtotal: 'Tạm tính',
    discount: 'Giảm giá',
    total: 'Tổng thanh toán',
    checkoutVietQrBtn: 'Đặt mua & Thanh toán VietQR',
    orderCreatedToast: 'Đã tạo đơn hàng! Quét mã VietQR để hoàn tất thanh toán.',
    myOrdersTitle: 'Lịch sử đơn hàng của tôi',
    myOrdersEmpty: 'Bạn chưa có đơn hàng mua sắm nào.',
    colOrderCode: 'Mã đơn',
    colItems: 'Sản phẩm / Gói',
    colTotal: 'Tổng tiền',
    colStatus: 'Trạng thái',
    colDate: 'Thời gian',
    payQrBtn: 'Thanh toán QR',
    defaultOrderNote: 'Hội viên đặt mua qua Cửa hàng Online (VietQR)',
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
    ageRangeMember: 'Ngày sinh không hợp lệ (độ tuổi hội viên từ 10 đến 100).',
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
