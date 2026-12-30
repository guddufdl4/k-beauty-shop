import type { AppLocale } from "@/i18n/routing";

type OrderStep = { title: string; description: string };

export type HomepageRefreshCopy = {
  eyebrow: string;
  heroLine1: string;
  heroLine2: string;
  heroDescription: string;
  exploreCatalog: string;
  wholesaleInquiry: string;
  brandLabel: string;
  brandTitle: string;
  brandDescription: string;
  allBrands: string;
  editLabel: string;
  editTitle: string;
  allProducts: string;
  categoriesLabel: string;
  categoriesTitle: string;
  operationsLabel: string;
  operationsTitle: string;
  operationsDescription: string;
  operationsLink: string;
  processLabel: string;
  processTitle: string;
  steps: readonly [OrderStep, OrderStep, OrderStep];
  finalLabel: string;
  finalTitle: string;
  finalDescription: string;
  getStarted: string;
  faqLink: string;
  productEmpty: string;
};

const copy: Record<AppLocale, HomepageRefreshCopy> = {
  en: {
    eyebrow: "Korean cosmetics · Global wholesale",
    heroLine1: "Korean cosmetics",
    heroLine2: "wholesale.",
    heroDescription:
      "Source K-beauty for your retail or distribution business with HMT KOREA. Compare brands and product MOQ, build a mixed-brand quote, and confirm availability with our Korea-based team.",
    exploreCatalog: "Explore the catalog",
    wholesaleInquiry: "Talk wholesale",
    brandLabel: "The brand directory",
    brandTitle: "Find your next brand.",
    brandDescription: "Discover Korean beauty brands in one wholesale catalog.",
    allBrands: "Explore all brands",
    editLabel: "The K-beauty edit",
    editTitle: "A fresh selection for your shelves.",
    allProducts: "View all products",
    categoriesLabel: "Discover by category",
    categoriesTitle: "Build your own beauty mix.",
    operationsLabel: "Behind your next order",
    operationsTitle: "Based in Korea. Built around your order.",
    operationsDescription:
      "Work with our Korea-based team from product selection to order preparation and handover to your appointed forwarder.",
    operationsLink: "Get to know HMT",
    processLabel: "How it works",
    processTitle: "From discovery to your next order.",
    steps: [
      {
        title: "Find your selection",
        description:
          "Browse brands and products. Check each product for its minimum order quantity.",
      },
      {
        title: "Build your quote",
        description:
          "Add products and quantities to your quote list, then send your request to our team.",
      },
      {
        title: "Confirm and coordinate",
        description:
          "Confirm availability and final prices before bank transfer. Arrange handover to your appointed forwarder with our team.",
      },
    ],
    finalLabel: "Your next chapter in K-beauty",
    finalTitle: "Good beauty. Great possibilities.",
    finalDescription:
      "Tell us your brands and order requirements. Let’s plan your next wholesale selection together.",
    getStarted: "Start your selection",
    faqLink: "Wholesale questions?",
    productEmpty: "Explore our catalog to find your next wholesale selection.",
  },
  ko: {
    eyebrow: "한국 화장품 · 글로벌 도매 공급",
    heroLine1: "한국 화장품 도매,",
    heroLine2: "당신의 비즈니스로.",
    heroDescription:
      "리테일러와 유통사를 위한 K-뷰티 B2B 공급. HMT KOREA에서 브랜드별 상품과 MOQ를 확인하고, 여러 브랜드를 담은 견적을 구성하세요. 한국에 있는 담당팀이 재고와 최종 가격을 확인합니다.",
    exploreCatalog: "상품 카탈로그 보기",
    wholesaleInquiry: "도매 상담하기",
    brandLabel: "브랜드 디렉터리",
    brandTitle: "다음에 만날 브랜드.",
    brandDescription:
      "다양한 한국 뷰티 브랜드를 하나의 도매 카탈로그에서 만나보세요.",
    allBrands: "전체 브랜드 보기",
    editLabel: "K-뷰티 셀렉션",
    editTitle: "당신의 매장을 채울 새로운 선택.",
    allProducts: "전체 상품 보기",
    categoriesLabel: "카테고리별 탐색",
    categoriesTitle: "나만의 뷰티 구성을 완성하세요.",
    operationsLabel: "주문을 준비하는 현장",
    operationsTitle: "한국에서 시작해, 당신의 주문에 집중합니다.",
    operationsDescription:
      "상품 선택부터 주문 준비, 지정 포워더 인계까지 한국에 있는 HMT 팀과 함께 준비하세요.",
    operationsLink: "HMT 알아보기",
    processLabel: "주문 방법",
    processTitle: "발견에서 다음 주문까지.",
    steps: [
      {
        title: "상품 선택",
        description:
          "브랜드와 상품을 살펴보세요. 최소 주문 수량은 각 상품 페이지에서 확인할 수 있습니다.",
      },
      {
        title: "견적 요청",
        description: "견적 목록에 상품과 수량을 담고 HMT 팀에 요청을 보내세요.",
      },
      {
        title: "확정 및 인계 협의",
        description:
          "재고와 최종 가격을 확인한 뒤 계좌이체로 결제합니다. 지정 포워더 인계 일정은 HMT 팀과 협의하세요.",
      },
    ],
    finalLabel: "K-뷰티 비즈니스의 다음 단계",
    finalTitle: "좋은 뷰티, 더 넓은 가능성.",
    finalDescription:
      "관심 브랜드와 주문 조건을 알려주세요. 다음 도매 주문을 함께 준비하겠습니다.",
    getStarted: "상품 선택 시작하기",
    faqLink: "도매 주문이 궁금하다면",
    productEmpty: "카탈로그에서 다음 도매 주문에 담을 상품을 찾아보세요.",
  },
  ja: {
    eyebrow: "韓国化粧品 · グローバル卸売",
    heroLine1: "韓国のビューティーを。",
    heroLine2: "ビジネスの力に。",
    heroDescription:
      "小売店・流通業者向けの韓国化粧品卸売。HMT KOREAでブランドを探し、見積を作成し、次の注文を準備しましょう。",
    exploreCatalog: "カタログを見る",
    wholesaleInquiry: "卸売について相談",
    brandLabel: "ブランドディレクトリ",
    brandTitle: "次のブランドとの出会い。",
    brandDescription:
      "さまざまな韓国ビューティーブランドを、一つの卸売カタログで。",
    allBrands: "すべてのブランドを見る",
    editLabel: "K-ビューティーセレクション",
    editTitle: "お店の棚に、新しい選択を。",
    allProducts: "すべての商品を見る",
    categoriesLabel: "カテゴリーから探す",
    categoriesTitle: "あなたならではの品ぞろえを。",
    operationsLabel: "ご注文を支える現場",
    operationsTitle: "韓国から、一つひとつのご注文に。",
    operationsDescription:
      "商品選びから注文準備、ご指定のフォワーダーへの引き渡しまで、韓国のHMTチームと進められます。",
    operationsLink: "HMTについて",
    processLabel: "注文の流れ",
    processTitle: "商品との出会いから、次の注文へ。",
    steps: [
      {
        title: "商品を選ぶ",
        description:
          "ブランドと商品をご覧ください。最低注文数量は各商品ページで確認できます。",
      },
      {
        title: "見積を依頼する",
        description: "見積リストに商品と数量を追加し、チームへご依頼ください。",
      },
      {
        title: "確定して手配する",
        description:
          "在庫と最終価格の確認後、銀行振込でお支払いください。指定フォワーダーへの引き渡しをチームと調整します。",
      },
    ],
    finalLabel: "K-ビューティービジネスの次の一歩",
    finalTitle: "良いビューティーに、広がる可能性。",
    finalDescription:
      "ご希望のブランドと注文条件をお聞かせください。次の卸売注文を一緒に準備しましょう。",
    getStarted: "商品を選び始める",
    faqLink: "卸売に関するご質問",
    productEmpty: "カタログから、次の卸売注文に向けた商品をお探しください。",
  },
  zh: {
    eyebrow: "韩国化妆品 · 全球批发",
    heroLine1: "韩国美妆。",
    heroLine2: "生意新可能。",
    heroDescription:
      "面向零售商和经销商的韩国化妆品批发。通过 HMT KOREA 浏览品牌、申请报价，筹备下一笔订单。",
    exploreCatalog: "浏览产品目录",
    wholesaleInquiry: "洽谈批发业务",
    brandLabel: "品牌目录",
    brandTitle: "发现下一个心仪品牌。",
    brandDescription: "在一个批发目录中，探索多样韩国美妆品牌。",
    allBrands: "查看全部品牌",
    editLabel: "韩国美妆精选",
    editTitle: "为您的货架带来新选择。",
    allProducts: "查看全部产品",
    categoriesLabel: "按品类探索",
    categoriesTitle: "打造专属美妆组合。",
    operationsLabel: "订单背后的准备",
    operationsTitle: "立足韩国，专注您的订单。",
    operationsDescription:
      "从选品到订单准备，再到向指定货代交接，韩国 HMT 团队与您共同协调。",
    operationsLink: "了解 HMT",
    processLabel: "订购流程",
    processTitle: "从发现产品到下一笔订单。",
    steps: [
      {
        title: "挑选产品",
        description: "浏览品牌和产品，在各产品页面确认最低起订量。",
      },
      {
        title: "申请报价",
        description: "将产品及数量加入报价清单，向 HMT 团队发送需求。",
      },
      {
        title: "确认与协调",
        description:
          "确认库存及最终价格后，通过银行转账付款。与团队协商向指定货代交接的安排。",
      },
    ],
    finalLabel: "韩国美妆业务的新一步",
    finalTitle: "好美妆，更多可能。",
    finalDescription:
      "告诉我们您关注的品牌和订购需求，一起筹备下一笔批发订单。",
    getStarted: "开始选品",
    faqLink: "批发常见问题",
    productEmpty: "浏览目录，为下一笔批发订单寻找合适产品。",
  },
  vi: {
    eyebrow: "Mỹ phẩm Hàn Quốc · Bán sỉ toàn cầu",
    heroLine1: "Vẻ đẹp Hàn Quốc.",
    heroLine2: "Cơ hội kinh doanh mới.",
    heroDescription:
      "Mỹ phẩm Hàn Quốc bán sỉ cho nhà bán lẻ và nhà phân phối. Khám phá thương hiệu, lập yêu cầu báo giá và chuẩn bị đơn hàng tiếp theo cùng HMT KOREA.",
    exploreCatalog: "Xem danh mục sản phẩm",
    wholesaleInquiry: "Tư vấn bán sỉ",
    brandLabel: "Danh mục thương hiệu",
    brandTitle: "Tìm thương hiệu tiếp theo của bạn.",
    brandDescription:
      "Khám phá nhiều thương hiệu làm đẹp Hàn Quốc trong cùng một danh mục bán sỉ.",
    allBrands: "Xem tất cả thương hiệu",
    editLabel: "Tuyển chọn K-beauty",
    editTitle: "Lựa chọn mới cho kệ hàng của bạn.",
    allProducts: "Xem tất cả sản phẩm",
    categoriesLabel: "Khám phá theo danh mục",
    categoriesTitle: "Tạo bộ sản phẩm của riêng bạn.",
    operationsLabel: "Phía sau mỗi đơn hàng",
    operationsTitle: "Từ Hàn Quốc. Tập trung vào đơn hàng của bạn.",
    operationsDescription:
      "Làm việc cùng đội ngũ HMT tại Hàn Quốc, từ lựa chọn sản phẩm đến chuẩn bị đơn và bàn giao cho đơn vị giao nhận do bạn chỉ định.",
    operationsLink: "Tìm hiểu về HMT",
    processLabel: "Cách đặt hàng",
    processTitle: "Từ khám phá đến đơn hàng tiếp theo.",
    steps: [
      {
        title: "Chọn sản phẩm",
        description:
          "Duyệt thương hiệu và sản phẩm. Kiểm tra số lượng đặt hàng tối thiểu trên từng trang sản phẩm.",
      },
      {
        title: "Yêu cầu báo giá",
        description:
          "Thêm sản phẩm và số lượng vào danh sách báo giá, sau đó gửi yêu cầu cho đội ngũ HMT.",
      },
      {
        title: "Xác nhận và phối hợp",
        description:
          "Xác nhận tình trạng hàng và giá cuối cùng trước khi chuyển khoản. Thống nhất việc bàn giao cho đơn vị giao nhận được chỉ định.",
      },
    ],
    finalLabel: "Bước tiếp theo cho kinh doanh K-beauty",
    finalTitle: "Sản phẩm đẹp. Nhiều khả năng mới.",
    finalDescription:
      "Chia sẻ thương hiệu và yêu cầu đặt hàng của bạn. Hãy cùng chuẩn bị lựa chọn bán sỉ tiếp theo.",
    getStarted: "Bắt đầu chọn sản phẩm",
    faqLink: "Câu hỏi về bán sỉ?",
    productEmpty:
      "Khám phá danh mục để chọn sản phẩm cho đơn hàng bán sỉ tiếp theo.",
  },
  id: {
    eyebrow: "Kosmetik Korea · Grosir global",
    heroLine1: "Kecantikan Korea.",
    heroLine2: "Peluang bisnis baru.",
    heroDescription:
      "Grosir kosmetik Korea untuk peritel dan distributor. Jelajahi merek, susun permintaan penawaran, dan rencanakan pesanan berikutnya bersama HMT KOREA.",
    exploreCatalog: "Jelajahi katalog",
    wholesaleInquiry: "Konsultasi grosir",
    brandLabel: "Direktori merek",
    brandTitle: "Temukan merek berikutnya.",
    brandDescription:
      "Temukan berbagai merek kecantikan Korea dalam satu katalog grosir.",
    allBrands: "Lihat semua merek",
    editLabel: "Pilihan K-beauty",
    editTitle: "Pilihan baru untuk rak toko Anda.",
    allProducts: "Lihat semua produk",
    categoriesLabel: "Jelajahi berdasarkan kategori",
    categoriesTitle: "Susun pilihan kecantikan Anda.",
    operationsLabel: "Di balik pesanan Anda",
    operationsTitle: "Berbasis di Korea. Berfokus pada pesanan Anda.",
    operationsDescription:
      "Bekerja sama dengan tim HMT di Korea, mulai dari pemilihan produk hingga persiapan pesanan dan penyerahan ke forwarder yang Anda tunjuk.",
    operationsLink: "Kenali HMT",
    processLabel: "Cara pemesanan",
    processTitle: "Dari penemuan ke pesanan berikutnya.",
    steps: [
      {
        title: "Pilih produk Anda",
        description:
          "Jelajahi merek dan produk. Periksa jumlah pesanan minimum di setiap halaman produk.",
      },
      {
        title: "Minta penawaran",
        description:
          "Tambahkan produk dan jumlah ke daftar penawaran, lalu kirim permintaan ke tim kami.",
      },
      {
        title: "Konfirmasi dan koordinasi",
        description:
          "Pastikan ketersediaan dan harga akhir sebelum transfer bank. Koordinasikan penyerahan ke forwarder pilihan Anda bersama tim kami.",
      },
    ],
    finalLabel: "Langkah berikutnya dalam bisnis K-beauty",
    finalTitle: "Produk pilihan. Berbagai kemungkinan.",
    finalDescription:
      "Sampaikan merek dan kebutuhan pesanan Anda. Mari rencanakan pilihan grosir berikutnya bersama.",
    getStarted: "Mulai memilih produk",
    faqLink: "Pertanyaan seputar grosir?",
    productEmpty:
      "Jelajahi katalog kami untuk menemukan pilihan grosir berikutnya.",
  },
  th: {
    eyebrow: "เครื่องสำอางเกาหลี · ค้าส่งทั่วโลก",
    heroLine1: "ความงามจากเกาหลี",
    heroLine2: "สู่โอกาสทางธุรกิจ",
    heroDescription:
      "เครื่องสำอางเกาหลีราคาค้าส่งสำหรับร้านค้าและผู้จัดจำหน่าย เลือกแบรนด์ จัดรายการขอใบเสนอราคา และวางแผนคำสั่งซื้อถัดไปกับ HMT KOREA",
    exploreCatalog: "ดูแคตตาล็อกสินค้า",
    wholesaleInquiry: "ปรึกษาด้านค้าส่ง",
    brandLabel: "ไดเรกทอรีแบรนด์",
    brandTitle: "ค้นพบแบรนด์ถัดไปของคุณ",
    brandDescription: "สำรวจแบรนด์ความงามเกาหลีหลากหลายในแคตตาล็อกค้าส่งเดียว",
    allBrands: "ดูแบรนด์ทั้งหมด",
    editLabel: "คัดสรร K-beauty",
    editTitle: "ตัวเลือกใหม่สำหรับชั้นวางของคุณ",
    allProducts: "ดูสินค้าทั้งหมด",
    categoriesLabel: "ค้นหาตามหมวดหมู่",
    categoriesTitle: "จัดชุดสินค้าความงามในแบบของคุณ",
    operationsLabel: "เบื้องหลังคำสั่งซื้อของคุณ",
    operationsTitle: "จากเกาหลี ใส่ใจทุกคำสั่งซื้อ",
    operationsDescription:
      "ประสานงานกับทีม HMT ในเกาหลี ตั้งแต่การเลือกสินค้า การเตรียมคำสั่งซื้อ ไปจนถึงการส่งมอบให้ผู้รับจัดการขนส่งที่คุณแต่งตั้ง",
    operationsLink: "รู้จัก HMT",
    processLabel: "วิธีสั่งซื้อ",
    processTitle: "จากการค้นพบสู่คำสั่งซื้อถัดไป",
    steps: [
      {
        title: "เลือกสินค้าของคุณ",
        description:
          "สำรวจแบรนด์และสินค้า พร้อมตรวจสอบจำนวนสั่งซื้อขั้นต่ำในหน้าสินค้าแต่ละรายการ",
      },
      {
        title: "ขอใบเสนอราคา",
        description:
          "เพิ่มสินค้าและจำนวนลงในรายการขอใบเสนอราคา แล้วส่งคำขอให้ทีมของเรา",
      },
      {
        title: "ยืนยันและประสานงาน",
        description:
          "ยืนยันสินค้าที่มีและราคาสุดท้ายก่อนโอนเงินผ่านธนาคาร จากนั้นประสานการส่งมอบให้ผู้รับจัดการขนส่งที่คุณแต่งตั้ง",
      },
    ],
    finalLabel: "ก้าวต่อไปของธุรกิจ K-beauty",
    finalTitle: "ความงามที่ดี สู่ความเป็นไปได้ใหม่",
    finalDescription:
      "บอกแบรนด์และความต้องการสั่งซื้อของคุณ มาร่วมวางแผนรายการค้าส่งถัดไปด้วยกัน",
    getStarted: "เริ่มเลือกสินค้า",
    faqLink: "คำถามเกี่ยวกับค้าส่ง",
    productEmpty: "สำรวจแคตตาล็อกเพื่อเลือกสินค้าสำหรับคำสั่งซื้อค้าส่งถัดไป",
  },
  ru: {
    eyebrow: "Корейская косметика · Международный опт",
    heroLine1: "Корейская красота.",
    heroLine2: "Новые возможности бизнеса.",
    heroDescription:
      "Корейская косметика оптом для магазинов и дистрибьюторов. Выбирайте бренды, запрашивайте предложение и планируйте следующий заказ с HMT KOREA.",
    exploreCatalog: "Открыть каталог",
    wholesaleInquiry: "Обсудить оптовый заказ",
    brandLabel: "Каталог брендов",
    brandTitle: "Найдите свой следующий бренд.",
    brandDescription:
      "Разные бренды корейской косметики в одном оптовом каталоге.",
    allBrands: "Все бренды",
    editLabel: "Подборка K-beauty",
    editTitle: "Новый выбор для ваших полок.",
    allProducts: "Все товары",
    categoriesLabel: "Выбор по категориям",
    categoriesTitle: "Создайте свой ассортимент.",
    operationsLabel: "За каждым заказом",
    operationsTitle: "В Корее. С вниманием к вашему заказу.",
    operationsDescription:
      "Работайте с командой HMT в Корее: от выбора товаров до подготовки заказа и передачи назначенному вами экспедитору.",
    operationsLink: "Знакомство с HMT",
    processLabel: "Как заказать",
    processTitle: "От знакомства с товарами до заказа.",
    steps: [
      {
        title: "Выберите товары",
        description:
          "Изучите бренды и товары. Минимальное количество заказа указано на странице каждого товара.",
      },
      {
        title: "Запросите предложение",
        description:
          "Добавьте товары и количество в список запроса, затем отправьте его нашей команде.",
      },
      {
        title: "Подтвердите и согласуйте",
        description:
          "Подтвердите наличие и итоговые цены перед банковским переводом. Согласуйте передачу заказа вашему экспедитору.",
      },
    ],
    finalLabel: "Следующий шаг в бизнесе K-beauty",
    finalTitle: "Хорошая косметика. Новые возможности.",
    finalDescription:
      "Расскажите о нужных брендах и условиях заказа. Вместе подготовим вашу следующую оптовую подборку.",
    getStarted: "Начать выбор товаров",
    faqLink: "Вопросы об оптовых заказах?",
    productEmpty:
      "Откройте каталог и выберите товары для следующего оптового заказа.",
  },
  kk: {
    eyebrow: "Корея косметикасы · Халықаралық көтерме сауда",
    heroLine1: "Корея сұлулығы.",
    heroLine2: "Бизнеске жаңа мүмкіндік.",
    heroDescription:
      "Дүкендер мен дистрибьюторларға арналған Корея косметикасының көтерме саудасы. HMT KOREA-мен брендтерді қарап, баға ұсынысын сұрап, келесі тапсырысыңызды жоспарлаңыз.",
    exploreCatalog: "Каталогты қарау",
    wholesaleInquiry: "Көтерме тапсырысты талқылау",
    brandLabel: "Брендтер каталогы",
    brandTitle: "Келесі брендіңізді табыңыз.",
    brandDescription: "Кореяның түрлі сұлулық брендтері бір көтерме каталогта.",
    allBrands: "Барлық брендтер",
    editLabel: "K-beauty таңдауы",
    editTitle: "Дүкен сөрелеріне жаңа таңдау.",
    allProducts: "Барлық тауарлар",
    categoriesLabel: "Санат бойынша іздеу",
    categoriesTitle: "Өз ассортиментіңізді құрыңыз.",
    operationsLabel: "Тапсырысыңыздың артындағы жұмыс",
    operationsTitle: "Кореядан. Әр тапсырысқа көңіл бөліп.",
    operationsDescription:
      "Тауар таңдаудан тапсырысты дайындау мен сіз тағайындаған экспедиторға тапсыруға дейін Кореядағы HMT тобымен жұмыс істеңіз.",
    operationsLink: "HMT туралы",
    processLabel: "Тапсырыс беру жолы",
    processTitle: "Тауар таңдаудан келесі тапсырысқа дейін.",
    steps: [
      {
        title: "Тауарларды таңдаңыз",
        description:
          "Брендтер мен тауарларды қараңыз. Әр тауар бетінен ең аз тапсырыс санын тексеріңіз.",
      },
      {
        title: "Баға ұсынысын сұраңыз",
        description:
          "Баға сұрау тізіміне тауарлар мен олардың санын қосып, сұрауыңызды біздің топқа жіберіңіз.",
      },
      {
        title: "Растап, келісіңіз",
        description:
          "Банк аударымын жасамас бұрын тауардың бар-жоғын және соңғы бағасын растаңыз. Экспедиторға тапсыру шарттарын келісіңіз.",
      },
    ],
    finalLabel: "K-beauty бизнесіндегі келесі қадам",
    finalTitle: "Жақсы косметика. Жаңа мүмкіндіктер.",
    finalDescription:
      "Қажетті брендтер мен тапсырыс талаптарын айтыңыз. Келесі көтерме тапсырысыңызды бірге дайындайық.",
    getStarted: "Тауар таңдауды бастау",
    faqLink: "Көтерме сауда туралы сұрақтар",
    productEmpty:
      "Келесі көтерме тапсырысқа тауар таңдау үшін каталогты қараңыз.",
  },
  uz: {
    eyebrow: "Koreya kosmetikasi · Xalqaro ulgurji savdo",
    heroLine1: "Koreya go‘zalligi.",
    heroLine2: "Biznes uchun yangi imkoniyat.",
    heroDescription:
      "Do‘konlar va distribyutorlar uchun Koreya kosmetikasi ulgurji savdosi. HMT KOREA bilan brendlarni ko‘ring, narx taklifini so‘rang va keyingi buyurtmangizni rejalashtiring.",
    exploreCatalog: "Katalogni ko‘rish",
    wholesaleInquiry: "Ulgurji buyurtmani muhokama qilish",
    brandLabel: "Brendlar katalogi",
    brandTitle: "Keyingi brendingizni toping.",
    brandDescription:
      "Turli Koreya go‘zallik brendlari bitta ulgurji katalogda.",
    allBrands: "Barcha brendlar",
    editLabel: "K-beauty tanlovi",
    editTitle: "Do‘koningiz rastalari uchun yangi tanlov.",
    allProducts: "Barcha mahsulotlar",
    categoriesLabel: "Toifalar bo‘yicha izlash",
    categoriesTitle: "O‘z assortimentingizni yarating.",
    operationsLabel: "Buyurtmangiz ortidagi ishlar",
    operationsTitle: "Koreyadan. Har bir buyurtmaga e’tibor.",
    operationsDescription:
      "Mahsulot tanlashdan buyurtmani tayyorlash va siz tayinlagan ekspeditorga topshirishgacha Koreyadagi HMT jamoasi bilan ishlang.",
    operationsLink: "HMT bilan tanishing",
    processLabel: "Buyurtma berish tartibi",
    processTitle: "Mahsulot tanlashdan keyingi buyurtmagacha.",
    steps: [
      {
        title: "Mahsulotlarni tanlang",
        description:
          "Brendlar va mahsulotlarni ko‘ring. Har bir mahsulot sahifasida eng kam buyurtma miqdorini tekshiring.",
      },
      {
        title: "Narx taklifini so‘rang",
        description:
          "Narx so‘rovi ro‘yxatiga mahsulot va miqdorni qo‘shib, so‘rovni jamoamizga yuboring.",
      },
      {
        title: "Tasdiqlang va kelishing",
        description:
          "Bank o‘tkazmasidan oldin mavjudlik va yakuniy narxlarni tasdiqlang. Belgilangan ekspeditorga topshirishni jamoamiz bilan kelishing.",
      },
    ],
    finalLabel: "K-beauty biznesidagi keyingi qadam",
    finalTitle: "Yaxshi kosmetika. Yangi imkoniyatlar.",
    finalDescription:
      "Kerakli brendlar va buyurtma talablarini ayting. Keyingi ulgurji tanlovingizni birga rejalashtiramiz.",
    getStarted: "Mahsulot tanlashni boshlash",
    faqLink: "Ulgurji savdo bo‘yicha savollar",
    productEmpty:
      "Keyingi ulgurji buyurtmangiz uchun katalogdan mahsulot tanlang.",
  },
  ky: {
    eyebrow: "Корея косметикасы · Эл аралык дүң соода",
    heroLine1: "Корея сулуулугу.",
    heroLine2: "Бизнеске жаңы мүмкүнчүлүк.",
    heroDescription:
      "Дүкөндөр жана дистрибьюторлор үчүн Корея косметикасынын дүң соодасы. HMT KOREA менен бренддерди карап, баа сунушун сурап, кийинки буйрутмаңызды пландаңыз.",
    exploreCatalog: "Каталогду көрүү",
    wholesaleInquiry: "Дүң буйрутманы талкуулоо",
    brandLabel: "Бренддер каталогу",
    brandTitle: "Кийинки брендиңизди табыңыз.",
    brandDescription: "Кореянын түрдүү сулуулук бренддери бир дүң каталогдо.",
    allBrands: "Бардык бренддер",
    editLabel: "K-beauty тандоосу",
    editTitle: "Дүкөн текчелерине жаңы тандоо.",
    allProducts: "Бардык товарлар",
    categoriesLabel: "Категория боюнча издөө",
    categoriesTitle: "Өз ассортиментиңизди түзүңүз.",
    operationsLabel: "Буйрутмаңыздын артындагы иш",
    operationsTitle: "Кореядан. Ар бир буйрутмага көңүл буруп.",
    operationsDescription:
      "Товар тандоодон буйрутманы даярдоого жана сиз дайындаган экспедиторго өткөрүп берүүгө чейин Кореядагы HMT тобу менен иштеңиз.",
    operationsLink: "HMT менен таанышыңыз",
    processLabel: "Буйрутма берүү тартиби",
    processTitle: "Товар тандоодон кийинки буйрутмага чейин.",
    steps: [
      {
        title: "Товарларды тандаңыз",
        description:
          "Бренддерди жана товарларды караңыз. Ар бир товар барагынан эң аз буйрутма санын текшериңиз.",
      },
      {
        title: "Баа сунушун сураңыз",
        description:
          "Баа суроо тизмесине товарларды жана санын кошуп, сурооңузду биздин топко жөнөтүңүз.",
      },
      {
        title: "Ырастап, макулдашыңыз",
        description:
          "Банк которуусунан мурун товардын бар экенин жана акыркы баасын ырастаңыз. Дайындалган экспедиторго өткөрүп берүүнү макулдашыңыз.",
      },
    ],
    finalLabel: "K-beauty бизнесиндеги кийинки кадам",
    finalTitle: "Жакшы косметика. Жаңы мүмкүнчүлүктөр.",
    finalDescription:
      "Керектүү бренддерди жана буйрутма шарттарын айтыңыз. Кийинки дүң тандооңузду чогуу даярдайлы.",
    getStarted: "Товар тандоону баштоо",
    faqLink: "Дүң соода боюнча суроолор",
    productEmpty:
      "Кийинки дүң буйрутмаңыз үчүн каталогдон товарларды тандаңыз.",
  },
  tg: {
    eyebrow: "Косметикаи Корея · Савдои яклухти байналмилалӣ",
    heroLine1: "Зебоии Корея.",
    heroLine2: "Имкониятҳои нав барои тиҷорат.",
    heroDescription:
      "Косметикаи Корея яклухт барои мағозаҳо ва дистрибюторҳо. Бо HMT KOREA брендҳоро бинед, пешниҳоди нархро дархост кунед ва фармоиши навбатиро ба нақша гиред.",
    exploreCatalog: "Дидани феҳрист",
    wholesaleInquiry: "Машварат оид ба яклухт",
    brandLabel: "Феҳристи брендҳо",
    brandTitle: "Бренди навбатии худро пайдо кунед.",
    brandDescription: "Брендҳои гуногуни зебоии Корея дар як феҳристи яклухт.",
    allBrands: "Ҳамаи брендҳо",
    editLabel: "Интихоби K-beauty",
    editTitle: "Интихоби нав барои рафҳои шумо.",
    allProducts: "Ҳамаи маҳсулот",
    categoriesLabel: "Ҷустуҷӯ аз рӯи гурӯҳ",
    categoriesTitle: "Маҷмӯи маҳсулоти худро созед.",
    operationsLabel: "Дар паси ҳар фармоиш",
    operationsTitle: "Аз Корея. Бо таваҷҷуҳ ба фармоиши шумо.",
    operationsDescription:
      "Аз интихоби маҳсулот то омодасозии фармоиш ва супоридан ба экспедитори таъинкардаатон бо гурӯҳи HMT дар Корея ҳамкорӣ кунед.",
    operationsLink: "Шиносоӣ бо HMT",
    processLabel: "Тарзи фармоиш",
    processTitle: "Аз шиносоӣ бо маҳсулот то фармоиш.",
    steps: [
      {
        title: "Маҳсулотро интихоб кунед",
        description:
          "Брендҳо ва маҳсулотро бинед. Миқдори ҳадди ақали фармоишро дар саҳифаи ҳар маҳсулот санҷед.",
      },
      {
        title: "Пешниҳоди нархро дархост кунед",
        description:
          "Маҳсулот ва миқдорро ба рӯйхати дархост илова карда, ба гурӯҳи мо фиристед.",
      },
      {
        title: "Тасдиқ ва ҳамоҳанг кунед",
        description:
          "Пеш аз интиқоли бонкӣ мавҷудият ва нархи ниҳоиро тасдиқ кунед. Супоридан ба экспедитори таъиншударо бо гурӯҳи мо мувофиқа кунед.",
      },
    ],
    finalLabel: "Қадами навбатӣ дар тиҷорати K-beauty",
    finalTitle: "Косметикаи хуб. Имкониятҳои нав.",
    finalDescription:
      "Брендҳои лозим ва шартҳои фармоишро ба мо бигӯед. Интихоби яклухти навбатиро якҷоя омода мекунем.",
    getStarted: "Оғози интихоби маҳсулот",
    faqLink: "Саволҳо оид ба савдои яклухт",
    productEmpty:
      "Барои фармоиши яклухти навбатӣ аз феҳрист маҳсулот интихоб кунед.",
  },
  tk: {
    eyebrow: "Koreýa kosmetikasy · Halkara lomaý söwda",
    heroLine1: "Koreýa gözelligi.",
    heroLine2: "Işewürlige täze mümkinçilik.",
    heroDescription:
      "Dükanlar we distribýutorlar üçin Koreýa kosmetikasynyň lomaý söwdasy. HMT KOREA bilen brendleri gözden geçiriň, baha teklibini soraň we indiki sargydyňyzy meýilleşdiriň.",
    exploreCatalog: "Katalogy görmek",
    wholesaleInquiry: "Lomaý sargydy maslahatlaşmak",
    brandLabel: "Brendler katalogy",
    brandTitle: "Indiki brendiňizi tapyň.",
    brandDescription: "Koreýanyň dürli gözellik brendleri bir lomaý katalogda.",
    allBrands: "Ähli brendler",
    editLabel: "K-beauty saýlawy",
    editTitle: "Dükanyňyzyň tekjeleri üçin täze saýlaw.",
    allProducts: "Ähli önümler",
    categoriesLabel: "Kategoriýa boýunça gözlemek",
    categoriesTitle: "Öz önüm toplumyňyzy düzüň.",
    operationsLabel: "Sargydyňyzyň aňyrsyndaky iş",
    operationsTitle: "Koreýadan. Siziň sargydyňyza üns berip.",
    operationsDescription:
      "Önüm saýlamakdan sargydy taýýarlamaga we bellän ekspeditoryňyza tabşyrmaga çenli Koreýadaky HMT topary bilen işleşiň.",
    operationsLink: "HMT bilen tanyşyň",
    processLabel: "Sargyt etmegiň tertibi",
    processTitle: "Önüm saýlamakdan indiki sargyda çenli.",
    steps: [
      {
        title: "Önümleri saýlaň",
        description:
          "Brendleri we önümleri gözden geçiriň. Her önüm sahypasynda iň az sargyt mukdaryny barlaň.",
      },
      {
        title: "Baha teklibini soraň",
        description:
          "Baha soragynyň sanawyna önümleri we mukdaryny goşup, toparymyza iberiň.",
      },
      {
        title: "Tassyklaň we ylalaşyň",
        description:
          "Bank geçiriminden öň elýeterliligi we soňky bahany tassyklaň. Bellän ekspeditoryňyza tabşyrmagy toparymyz bilen ylalaşyň.",
      },
    ],
    finalLabel: "K-beauty işewürligindäki indiki ädim",
    finalTitle: "Gowy kosmetika. Täze mümkinçilikler.",
    finalDescription:
      "Gerekli brendleri we sargyt şertlerini aýdyň. Indiki lomaý saýlawyňyzy bilelikde taýýarlalyň.",
    getStarted: "Önüm saýlamaga başlamak",
    faqLink: "Lomaý söwda boýunça soraglar",
    productEmpty: "Indiki lomaý sargydyňyz üçin katalogdan önüm saýlaň.",
  },
  fr: {
    eyebrow: "Cosmétiques coréens · Vente en gros internationale",
    heroLine1: "La beauté coréenne.",
    heroLine2: "De nouvelles perspectives.",
    heroDescription:
      "Des cosmétiques coréens en gros pour les détaillants et distributeurs. Découvrez les marques, demandez un devis et préparez votre prochaine commande avec HMT KOREA.",
    exploreCatalog: "Explorer le catalogue",
    wholesaleInquiry: "Parlons vente en gros",
    brandLabel: "Répertoire des marques",
    brandTitle: "Découvrez votre prochaine marque.",
    brandDescription:
      "Retrouvez plusieurs marques de beauté coréenne dans un seul catalogue professionnel.",
    allBrands: "Toutes les marques",
    editLabel: "La sélection K-beauty",
    editTitle: "Du nouveau pour vos rayons.",
    allProducts: "Tous les produits",
    categoriesLabel: "Explorer par catégorie",
    categoriesTitle: "Composez votre sélection beauté.",
    operationsLabel: "Dans les coulisses de votre commande",
    operationsTitle: "En Corée. Au service de votre commande.",
    operationsDescription:
      "Échangez avec notre équipe en Corée, du choix des produits à la préparation de la commande et à sa remise au transitaire que vous avez désigné.",
    operationsLink: "Découvrir HMT",
    processLabel: "Comment commander",
    processTitle: "De la découverte à votre prochaine commande.",
    steps: [
      {
        title: "Composez votre sélection",
        description:
          "Parcourez les marques et produits. Consultez la quantité minimale sur chaque fiche produit.",
      },
      {
        title: "Demandez votre devis",
        description:
          "Ajoutez les produits et quantités à votre liste de devis, puis envoyez votre demande à notre équipe.",
      },
      {
        title: "Confirmez et coordonnez",
        description:
          "Confirmez les disponibilités et les prix définitifs avant le virement bancaire. Convenez de la remise à votre transitaire avec notre équipe.",
      },
    ],
    finalLabel: "La prochaine étape de votre activité K-beauty",
    finalTitle: "La beauté ouvre des perspectives.",
    finalDescription:
      "Indiquez les marques et les conditions de commande souhaitées. Préparons ensemble votre prochaine sélection en gros.",
    getStarted: "Commencer ma sélection",
    faqLink: "Des questions sur la vente en gros ?",
    productEmpty:
      "Explorez notre catalogue pour préparer votre prochaine sélection en gros.",
  },
  es: {
    eyebrow: "Cosmética coreana · Venta mayorista internacional",
    heroLine1: "Belleza coreana.",
    heroLine2: "Nuevas posibilidades.",
    heroDescription:
      "Cosmética coreana al por mayor para minoristas y distribuidores. Descubre marcas, solicita un presupuesto y prepara tu próximo pedido con HMT KOREA.",
    exploreCatalog: "Explorar el catálogo",
    wholesaleInquiry: "Hablemos de venta mayorista",
    brandLabel: "Directorio de marcas",
    brandTitle: "Encuentra tu próxima marca.",
    brandDescription:
      "Descubre distintas marcas de belleza coreana en un solo catálogo mayorista.",
    allBrands: "Ver todas las marcas",
    editLabel: "La selección K-beauty",
    editTitle: "Nuevas opciones para tus estantes.",
    allProducts: "Ver todos los productos",
    categoriesLabel: "Explorar por categoría",
    categoriesTitle: "Crea tu propia selección de belleza.",
    operationsLabel: "Detrás de tu próximo pedido",
    operationsTitle: "Desde Corea. Pensando en tu pedido.",
    operationsDescription:
      "Trabaja con nuestro equipo en Corea, desde la selección de productos hasta la preparación del pedido y la entrega al transitario que hayas designado.",
    operationsLink: "Conoce HMT",
    processLabel: "Cómo funciona",
    processTitle: "Del descubrimiento a tu próximo pedido.",
    steps: [
      {
        title: "Elige tus productos",
        description:
          "Explora marcas y productos. Consulta la cantidad mínima de pedido en cada ficha de producto.",
      },
      {
        title: "Solicita tu presupuesto",
        description:
          "Añade productos y cantidades a tu lista de presupuesto y envía la solicitud a nuestro equipo.",
      },
      {
        title: "Confirma y coordina",
        description:
          "Confirma la disponibilidad y los precios finales antes de la transferencia bancaria. Acuerda la entrega a tu transitario con nuestro equipo.",
      },
    ],
    finalLabel: "El próximo paso de tu negocio K-beauty",
    finalTitle: "Buena cosmética. Nuevas posibilidades.",
    finalDescription:
      "Cuéntanos qué marcas buscas y qué necesitas para tu pedido. Preparemos juntos tu próxima selección mayorista.",
    getStarted: "Empezar mi selección",
    faqLink: "¿Preguntas sobre venta mayorista?",
    productEmpty:
      "Explora nuestro catálogo para preparar tu próxima selección mayorista.",
  },
};

export function getHomepageRefreshCopy(locale: string): HomepageRefreshCopy {
  return Object.prototype.hasOwnProperty.call(copy, locale)
    ? copy[locale as AppLocale]
    : copy.en;
}
