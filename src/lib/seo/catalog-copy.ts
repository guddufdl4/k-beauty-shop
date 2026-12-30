import fr from "../../../messages/fr.json";
import es from "../../../messages/es.json";
import ru from "../../../messages/ru.json";
import kk from "../../../messages/kk.json";
import uz from "../../../messages/uz.json";
import ky from "../../../messages/ky.json";
import tg from "../../../messages/tg.json";
import tk from "../../../messages/tk.json";
import vi from "../../../messages/vi.json";
import id from "../../../messages/id.json";
import th from "../../../messages/th.json";
const localeMessages = (locale: string) =>
  ({ vi, id, th, ru, kk, uz, ky, tg, tk, fr, es })[
    locale as
      "vi" | "id" | "th" | "ru" | "kk" | "uz" | "ky" | "tg" | "tk" | "fr" | "es"
  ];
import type { AppLocale } from "@/i18n/routing";
import { SEO_BRAND_NAME } from "@/lib/seo/constants";

export type SeoCopy = {
  title: string;
  description: string;
  h1: string;
  intro?: string;
};

const HOME_SEO: Partial<Record<AppLocale, SeoCopy>> = {
  en: {
    title: `Korean Cosmetics Wholesale & K-Beauty Supplier | ${SEO_BRAND_NAME}`,
    description:
      "Source Korean cosmetics wholesale with HMT KOREA. Browse K-Beauty brands, check product MOQ and request a quotation for your retail or distribution business.",
    h1: "Korean Cosmetics Wholesale & K-Beauty B2B Supplier",
    intro:
      "HMT KOREA is a Korea-based cosmetics wholesaler for retailers and distributors. Choose products across Korean beauty brands, check each item’s MOQ and submit a quote request. Availability and final prices are confirmed before bank transfer; handover to your appointed forwarder is arranged with our team.",
  },
  ko: {
    title: `한국 화장품 도매 · K-뷰티 B2B 공급 | ${SEO_BRAND_NAME}`,
    description:
      "HMT KOREA는 해외 도매 바이어에게 정품 한국 화장품과 K-뷰티 상품을 공급합니다. 스킨케어, 메이크업, 마스크, 선케어 등 B2B 견적 주문을 확인하세요.",
    h1: "한국 화장품 도매 · K-뷰티 B2B 공급",
    intro:
      "HMT KOREA는 리테일러와 유통사를 위한 한국 기반 화장품 도매 공급사입니다. 브랜드별 상품과 최소 주문 수량을 확인하고 견적을 요청하세요. 재고와 최종 가격 확정 후 계좌이체로 결제하며, 지정 포워더 인계는 HMT 팀과 협의합니다.",
  },
  ja: {
    title: `韓国化粧品卸売・K-ビューティーサプライヤー | ${SEO_BRAND_NAME}`,
    description:
      "HMT KOREAの韓国化粧品卸売カタログ。スキンケア、メイク、マスク、日焼け止めなどの商品と最低注文数量を確認し、B2B見積を依頼できます。",
    h1: "韓国化粧品卸売・K-Beauty B2Bサプライヤー",
    intro:
      "HMT KOREAは小売店・流通業者向けの韓国拠点の化粧品卸売会社です。ブランド別に商品と最低注文数量を確認し、見積をご依頼ください。在庫と最終価格の確定後に銀行振込でお支払いいただき、指定フォワーダーへの引き渡しを調整します。",
  },
  zh: {
    title: `韩国化妆品批发 · K-Beauty 供应商 | ${SEO_BRAND_NAME}`,
    description:
      "HMT KOREA 向全球批发买家供应正品韩国化妆品与 K-Beauty 产品。浏览护肤、彩妆、面膜、防晒等品类并申请 B2B 报价。",
    h1: "韩国化妆品批发 · K-Beauty B2B 供应商",
    intro:
      "HMT KOREA 是面向零售商和经销商的韩国化妆品批发商。浏览品牌目录，确认各产品的最低起订量并申请报价。库存及最终价格确认后，通过银行转账付款；向指定货代交接的安排可与 HMT 团队协商。",
  },
  vi: {
    title: `Mỹ phẩm Hàn Quốc bán sỉ | Nhà cung cấp K-Beauty | ${SEO_BRAND_NAME}`,
    h1: "Mỹ phẩm Hàn Quốc bán sỉ",
    description:
      "Khám phá mỹ phẩm Hàn Quốc bán sỉ tại HMT KOREA. Xem thương hiệu, số lượng đặt hàng tối thiểu và yêu cầu báo giá cho cửa hàng hoặc nhà phân phối.",
    intro:
      "HMT KOREA là nhà cung cấp mỹ phẩm bán sỉ có trụ sở tại Hàn Quốc. Chọn sản phẩm theo thương hiệu, kiểm tra số lượng đặt hàng tối thiểu và gửi yêu cầu báo giá. Xác nhận tình trạng hàng và giá cuối cùng trước khi chuyển khoản; thống nhất việc bàn giao cho đơn vị giao nhận do bạn chỉ định.",
  },
  id: {
    title: `Grosir Kosmetik Korea | Pemasok K-Beauty | ${SEO_BRAND_NAME}`,
    h1: "Grosir Kosmetik Korea",
    description:
      "Jelajahi grosir kosmetik Korea di HMT KOREA. Pilih merek, periksa jumlah pesanan minimum, dan minta penawaran untuk toko atau usaha distribusi Anda.",
    intro:
      "HMT KOREA adalah pemasok grosir kosmetik yang berbasis di Korea. Pilih produk berdasarkan merek, periksa jumlah pesanan minimum, dan kirim permintaan penawaran. Ketersediaan dan harga akhir dikonfirmasi sebelum transfer bank; penyerahan ke forwarder pilihan Anda dikoordinasikan bersama tim kami.",
  },
  th: {
    title: `เครื่องสำอางเกาหลีขายส่ง | ผู้จัดหา K-Beauty | ${SEO_BRAND_NAME}`,
    h1: "เครื่องสำอางเกาหลีขายส่ง",
    description:
      "สำรวจเครื่องสำอางเกาหลีขายส่งที่ HMT KOREA เลือกแบรนด์ ตรวจสอบจำนวนสั่งซื้อขั้นต่ำ และขอใบเสนอราคาสำหรับร้านค้าหรือธุรกิจจัดจำหน่าย",
    intro:
      "HMT KOREA เป็นผู้จัดหาเครื่องสำอางขายส่งที่ตั้งอยู่ในเกาหลี เลือกสินค้าตามแบรนด์ ตรวจสอบจำนวนสั่งซื้อขั้นต่ำ และส่งคำขอใบเสนอราคา ยืนยันสินค้าที่มีและราคาสุดท้ายก่อนโอนเงินผ่านธนาคาร พร้อมประสานการส่งมอบให้ผู้รับจัดการขนส่งที่คุณแต่งตั้งกับทีมของเรา",
  },
};

type CategoryLanding = {
  title: string;
  h1: string;
  description: string;
  body: string;
};

const CATEGORY_LANDING_EN: Record<string, CategoryLanding> = {
  skincare: {
    title: `Korean Skincare Wholesale | K-Beauty Supplier | ${SEO_BRAND_NAME}`,
    h1: "Korean Skincare Wholesale",
    description:
      "Browse Korean skincare wholesale at HMT KOREA. Compare toners, serums, ampoules and creams, check product MOQ and request a B2B quotation.",
    body: "Compare Korean toners, serums, ampoules and creams for your skincare assortment. Open each product to check its size and minimum order quantity, then add the required SKUs and quantities to your quote list. Our team confirms availability and final prices before payment.",
  },
  makeup: {
    title: `Korean Makeup Wholesale | K-Beauty Supplier | ${SEO_BRAND_NAME}`,
    h1: "Korean Makeup Wholesale",
    description:
      "Explore Korean makeup wholesale at HMT KOREA. Browse lip, eye and complexion products, review shades and product MOQ, and request a quotation.",
    body: "Build a Korean makeup assortment across lip, eye and complexion products. Check the exact product and shade name before choosing a SKU, as variants may have different order requirements. Send your selected quantities for a quotation and availability confirmation.",
  },
  "mask-pack": {
    title: `Korean Face Mask Wholesale | K-Beauty Supplier | ${SEO_BRAND_NAME}`,
    h1: "Korean Face Mask Wholesale",
    description:
      "Find Korean face masks wholesale at HMT KOREA. Compare sheet masks and mask packs, check listed pack quantities and MOQ, and request a B2B quote.",
    body: "Choose Korean sheet masks and mask packs by product and listed pack size. Check whether the item is a single sheet or a multipack before entering your order quantity. Each SKU has its own minimum order quantity; confirm your selection and final prices through a quotation.",
  },
  suncare: {
    title: `Korean Sunscreen Wholesale | K-Beauty Supplier | ${SEO_BRAND_NAME}`,
    h1: "Korean Sunscreen Wholesale",
    description:
      "Browse Korean sunscreen wholesale at HMT KOREA. Compare sun care products by brand and size, check each item’s MOQ and request a B2B quotation.",
    body: "Compare Korean sun care products by brand, exact product name and size. Review the specifications on each product page when selecting your range. Add the chosen quantities to a quote request so our team can confirm availability and final prices for your order.",
  },
  haircare: {
    title: `Korean Hair Care Wholesale | ${SEO_BRAND_NAME}`,
    h1: "Korean Hair Care Wholesale",
    description:
      "Explore Korean hair care wholesale at HMT KOREA. Browse shampoos and treatments, compare listed sizes and MOQ, and request a quotation.",
    body: "Browse Korean shampoos, treatments and other hair care products for your assortment. Compare the listed volume and minimum order quantity of each item when planning quantities. Include the selected SKUs in your quote request to check availability before confirming the order.",
  },
  bodycare: {
    title: `Korean Body Care Wholesale | ${SEO_BRAND_NAME}`,
    h1: "Korean Body Care Wholesale",
    description:
      "Browse Korean body care wholesale at HMT KOREA. Explore body washes and lotions, review product sizes and minimum quantities, and request a quote.",
    body: "Explore Korean body washes, lotions and related body care products alongside your skincare selection. Use each product’s listed size and minimum order quantity to plan your assortment. Once your quote is confirmed, coordinate bank transfer and handover to your appointed forwarder with HMT.",
  },
};

const CATEGORY_LANDING_LOCAL: Partial<
  Record<AppLocale, Record<string, Omit<CategoryLanding, "title">>>
> = {
  ko: {
    skincare: {
      h1: "한국 스킨케어 도매",
      description:
        "HMT KOREA에서 한국 스킨케어 도매 상품을 확인하세요. 토너, 세럼, 앰플, 크림의 용량과 최소 주문 수량을 비교하고 B2B 견적을 요청할 수 있습니다.",
      body: "토너, 세럼, 앰플, 크림을 비교해 스킨케어 구성을 준비하세요. 각 상품의 용량과 최소 주문 수량을 확인하고 필요한 SKU와 수량을 견적 목록에 담으세요. 재고와 최종 가격은 결제 전에 HMT 팀이 확인합니다.",
    },
    makeup: {
      h1: "한국 메이크업 도매",
      description:
        "HMT KOREA에서 한국 메이크업 도매 상품을 살펴보세요. 립, 아이, 베이스 메이크업의 색상과 상품별 최소 주문 수량을 확인하고 견적을 요청하세요.",
      body: "립, 아이, 베이스 메이크업을 살펴보고 매장에 맞는 색상을 선택하세요. 옵션별 주문 조건이 다를 수 있으므로 정확한 상품명과 색상을 확인한 뒤 SKU를 선택하세요. 원하는 수량을 보내주시면 견적과 재고를 확인합니다.",
    },
    "mask-pack": {
      h1: "한국 마스크팩 도매",
      description:
        "HMT KOREA의 한국 마스크팩 도매 카탈로그입니다. 시트마스크와 마스크팩의 구성 매수, 상품별 최소 주문 수량을 확인하고 B2B 견적을 요청하세요.",
      body: "시트마스크와 마스크팩은 상품별로 낱장 또는 묶음 구성을 확인하세요. 주문 수량을 입력하기 전에 표시된 매수와 최소 주문 수량을 살펴보면 필요한 구성을 정하기 쉽습니다. 선택한 상품과 최종 가격은 견적을 통해 확정합니다.",
    },
    suncare: {
      h1: "한국 선케어 도매",
      description:
        "HMT KOREA에서 한국 선케어 도매 상품을 비교하세요. 브랜드, 정확한 상품명, 용량과 상품별 최소 주문 수량을 확인하고 B2B 견적을 요청할 수 있습니다.",
      body: "브랜드와 정확한 상품명, 용량을 기준으로 선케어 상품을 비교하세요. 상품 페이지의 표시 정보를 확인한 뒤 원하는 수량을 견적 목록에 담으세요. 주문에 필요한 재고와 최종 가격은 HMT 팀이 확인합니다.",
    },
    haircare: {
      h1: "한국 헤어케어 도매",
      description:
        "HMT KOREA에서 한국 샴푸와 트리트먼트 등 헤어케어 도매 상품을 살펴보세요. 용량과 최소 주문 수량을 비교하고 견적을 요청하세요.",
      body: "샴푸, 트리트먼트 등 헤어케어 상품을 살펴보세요. 표시된 용량과 상품별 최소 주문 수량을 비교해 필요한 수량을 정할 수 있습니다. 선택한 SKU로 견적을 요청해 주문 확정 전에 재고를 확인하세요.",
    },
    bodycare: {
      h1: "한국 바디케어 도매",
      description:
        "HMT KOREA의 한국 바디케어 도매 상품을 확인하세요. 바디워시, 로션 등의 용량과 최소 주문 수량을 살펴보고 견적을 요청할 수 있습니다.",
      body: "바디워시, 로션 등 바디케어 상품을 스킨케어 상품과 함께 살펴보세요. 각 상품에 표시된 용량과 최소 주문 수량을 기준으로 구성을 준비할 수 있습니다. 견적 확정 후 계좌이체와 지정 포워더 인계 일정은 HMT 팀과 협의하세요.",
    },
  },
  ja: {
    skincare: {
      h1: "韓国スキンケア卸売",
      description:
        "HMT KOREAで韓国スキンケアの卸売商品をご覧ください。化粧水、美容液、アンプル、クリームの容量と最低注文数量を確認し、見積を依頼できます。",
      body: "化粧水、美容液、アンプル、クリームを比較して品ぞろえをご検討ください。各商品の容量と最低注文数量を確認し、必要なSKUと数量を見積リストに追加できます。在庫と最終価格はお支払い前にHMTチームが確認します。",
    },
    makeup: {
      h1: "韓国メイク卸売",
      description:
        "HMT KOREAで韓国メイクの卸売商品を検索。リップ、アイ、ベースメイクの色と最低注文数量を確認し、B2B見積をご依頼ください。",
      body: "リップ、アイ、ベースメイクからお店に合う商品をお選びください。バリエーションによって注文条件が異なる場合があるため、正確な商品名と色を確認してSKUを選びます。希望数量をもとに見積と在庫を確認します。",
    },
    "mask-pack": {
      h1: "韓国フェイスマスク卸売",
      description:
        "韓国シートマスクとフェイスマスクの卸売はHMT KOREAへ。表示された入数と最低注文数量を確認し、見積を依頼できます。",
      body: "シートマスクやマスクパックは、1枚入りか複数枚入りかをご確認ください。数量を入力する前に、表示された入数とSKUごとの最低注文数量を確認します。選んだ商品と最終価格は見積で確定します。",
    },
    suncare: {
      h1: "韓国日焼け止め卸売",
      description:
        "HMT KOREAで韓国日焼け止め・サンケアの卸売商品をご覧ください。ブランド、容量、最低注文数量を比較してB2B見積を依頼できます。",
      body: "ブランド、正確な商品名、容量からサンケア商品を比較してください。各商品ページの表示情報を確認し、ご希望の数量を見積リストに追加します。HMTチームが在庫と最終価格を確認します。",
    },
    haircare: {
      h1: "韓国ヘアケア卸売",
      description:
        "HMT KOREAで韓国シャンプー、トリートメントなどの卸売商品を検索。容量と最低注文数量を確認し、見積をご依頼ください。",
      body: "シャンプーやトリートメントなどのヘアケア商品をご覧ください。各商品の表示容量と最低注文数量を比較して数量を決められます。選んだSKUで見積を依頼し、注文確定前に在庫をご確認ください。",
    },
    bodycare: {
      h1: "韓国ボディケア卸売",
      description:
        "HMT KOREAで韓国ボディウォッシュ、ローションなどの卸売商品をご覧ください。容量と最低注文数量を比較し、見積を依頼できます。",
      body: "ボディウォッシュやローションをスキンケアとあわせてご検討ください。各商品の表示容量と最低注文数量をもとに品ぞろえを計画できます。見積確定後の銀行振込と指定フォワーダーへの引き渡しはHMTチームと調整します。",
    },
  },
  zh: {
    skincare: {
      h1: "韩国护肤批发",
      description:
        "在 HMT KOREA 浏览韩国护肤批发产品，比较爽肤水、精华、安瓶和面霜的容量及最低起订量，申请 B2B 报价。",
      body: "比较韩国爽肤水、精华、安瓶和面霜，搭配适合您的护肤产品组合。查看各产品的容量和最低起订量，将所需 SKU 及数量加入报价清单。付款前，HMT 团队将确认库存和最终价格。",
    },
    makeup: {
      h1: "韩国彩妆批发",
      description:
        "在 HMT KOREA 探索韩国彩妆批发，浏览唇妆、眼妆和底妆，确认色号及各产品最低起订量并申请报价。",
      body: "从唇妆、眼妆和底妆中搭配您的彩妆组合。不同款式的订购条件可能不同，请先核对完整产品名称和色号，再选择 SKU。将所需数量发送给团队，以确认报价和库存。",
    },
    "mask-pack": {
      h1: "韩国面膜批发",
      description:
        "通过 HMT KOREA 选购韩国面膜批发产品，比较片状面膜与面膜套装，核对包装片数、最低起订量并申请 B2B 报价。",
      body: "选择片状面膜或面膜套装时，请确认产品为单片装还是多片装。输入订购数量前，核对包装片数及各 SKU 的最低起订量。具体产品和最终价格通过报价确认。",
    },
    suncare: {
      h1: "韩国防晒批发",
      description:
        "在 HMT KOREA 比较韩国防晒批发产品，按品牌、产品名称和容量选择商品，查看最低起订量并申请 B2B 报价。",
      body: "按品牌、完整产品名称和容量比较韩国防晒产品，并查看各产品页面的规格信息。将所需数量加入报价清单，由 HMT 团队确认订单所需的库存和最终价格。",
    },
    haircare: {
      h1: "韩国护发批发",
      description:
        "在 HMT KOREA 浏览韩国洗发水、护发素等护发批发产品，比较标注容量和最低起订量，申请批发报价。",
      body: "浏览韩国洗发水、护发素及其他护发产品，比较各产品标注的容量和最低起订量，以安排采购数量。通过所选 SKU 申请报价，在订单确认前核实库存。",
    },
    bodycare: {
      h1: "韩国身体护理批发",
      description:
        "在 HMT KOREA 浏览韩国沐浴露、身体乳等身体护理批发产品，确认产品容量、最低起订量并申请报价。",
      body: "将韩国沐浴露、身体乳与护肤产品一同纳入您的选品计划。根据各产品标注的容量和最低起订量安排组合。报价确认后，与 HMT 团队协调银行转账及向指定货代交接的安排。",
    },
  },
  vi: {
    skincare: {
      h1: "Chăm sóc da Hàn Quốc bán sỉ",
      description:
        "Khám phá toner, serum, ampoule và kem dưỡng Hàn Quốc bán sỉ tại HMT KOREA. Kiểm tra dung tích, số lượng tối thiểu và yêu cầu báo giá.",
      body: "So sánh toner, serum, ampoule và kem dưỡng cho danh mục chăm sóc da của bạn. Kiểm tra dung tích và số lượng đặt hàng tối thiểu của từng sản phẩm, rồi thêm SKU cùng số lượng cần mua vào danh sách báo giá. Đội ngũ HMT xác nhận tình trạng hàng và giá cuối cùng trước khi thanh toán.",
    },
    makeup: {
      h1: "Trang điểm Hàn Quốc bán sỉ",
      description:
        "Xem mỹ phẩm trang điểm môi, mắt và nền Hàn Quốc bán sỉ tại HMT KOREA. Kiểm tra màu sắc, số lượng tối thiểu và gửi yêu cầu báo giá.",
      body: "Chọn sản phẩm trang điểm môi, mắt và nền phù hợp với cửa hàng. Kiểm tra đúng tên sản phẩm và màu trước khi chọn SKU vì điều kiện đặt hàng có thể khác nhau giữa các phiên bản. Gửi số lượng mong muốn để xác nhận báo giá và tình trạng hàng.",
    },
    "mask-pack": {
      h1: "Mặt nạ Hàn Quốc bán sỉ",
      description:
        "Tìm mặt nạ giấy và bộ mặt nạ Hàn Quốc bán sỉ tại HMT KOREA. Kiểm tra số miếng mỗi gói, số lượng tối thiểu và yêu cầu báo giá.",
      body: "Khi chọn mặt nạ giấy và bộ mặt nạ, hãy kiểm tra sản phẩm là một miếng hay gói nhiều miếng. Xác nhận quy cách đóng gói và số lượng đặt hàng tối thiểu của từng SKU trước khi nhập số lượng. Sản phẩm đã chọn và giá cuối cùng được xác nhận qua báo giá.",
    },
    suncare: {
      h1: "Chống nắng Hàn Quốc bán sỉ",
      description:
        "So sánh sản phẩm chống nắng Hàn Quốc bán sỉ tại HMT KOREA theo thương hiệu và dung tích. Kiểm tra số lượng tối thiểu và yêu cầu báo giá.",
      body: "So sánh sản phẩm chống nắng theo thương hiệu, tên sản phẩm đầy đủ và dung tích. Xem thông tin trên từng trang sản phẩm rồi thêm số lượng cần mua vào yêu cầu báo giá. Đội ngũ HMT sẽ kiểm tra tình trạng hàng và giá cuối cùng cho đơn hàng.",
    },
    haircare: {
      h1: "Chăm sóc tóc Hàn Quốc bán sỉ",
      description:
        "Khám phá dầu gội, sản phẩm dưỡng tóc Hàn Quốc bán sỉ tại HMT KOREA. So sánh dung tích, số lượng tối thiểu và yêu cầu báo giá.",
      body: "Duyệt dầu gội, sản phẩm dưỡng tóc và các sản phẩm chăm sóc tóc Hàn Quốc. So sánh dung tích và số lượng đặt hàng tối thiểu được niêm yết để lên kế hoạch số lượng. Gửi các SKU đã chọn trong yêu cầu báo giá để kiểm tra hàng trước khi xác nhận đơn.",
    },
    bodycare: {
      h1: "Chăm sóc cơ thể Hàn Quốc bán sỉ",
      description:
        "Xem sữa tắm, sữa dưỡng thể Hàn Quốc bán sỉ tại HMT KOREA. Kiểm tra dung tích và số lượng tối thiểu, sau đó yêu cầu báo giá.",
      body: "Khám phá sữa tắm, sữa dưỡng thể cùng danh mục chăm sóc da của bạn. Lên kế hoạch theo dung tích và số lượng đặt hàng tối thiểu của từng sản phẩm. Khi báo giá được xác nhận, phối hợp chuyển khoản và bàn giao cho đơn vị giao nhận được chỉ định cùng HMT.",
    },
  },
  id: {
    skincare: {
      h1: "Grosir Skincare Korea",
      description:
        "Jelajahi toner, serum, ampul, dan krim Korea secara grosir di HMT KOREA. Periksa ukuran dan jumlah pesanan minimum, lalu minta penawaran.",
      body: "Bandingkan toner, serum, ampul, dan krim Korea untuk pilihan skincare Anda. Periksa ukuran dan jumlah pesanan minimum setiap produk, lalu tambahkan SKU serta jumlah yang diperlukan ke daftar penawaran. Tim HMT memastikan ketersediaan dan harga akhir sebelum pembayaran.",
    },
    makeup: {
      h1: "Grosir Makeup Korea",
      description:
        "Temukan grosir makeup Korea di HMT KOREA. Jelajahi produk bibir, mata, dan wajah, periksa warna serta jumlah minimum, lalu minta penawaran.",
      body: "Pilih produk bibir, mata, dan wajah untuk koleksi makeup toko Anda. Periksa nama produk dan warna yang tepat sebelum memilih SKU karena ketentuan pemesanan antarvarian dapat berbeda. Kirim jumlah pilihan Anda untuk konfirmasi penawaran dan ketersediaan.",
    },
    "mask-pack": {
      h1: "Grosir Masker Wajah Korea",
      description:
        "Jelajahi sheet mask dan paket masker Korea secara grosir di HMT KOREA. Periksa isi kemasan dan jumlah pesanan minimum, lalu minta penawaran.",
      body: "Saat memilih sheet mask dan paket masker, periksa apakah produk dijual satu lembar atau beberapa lembar per kemasan. Pastikan isi kemasan dan jumlah pesanan minimum setiap SKU sebelum memasukkan jumlah. Pilihan produk dan harga akhir ditetapkan melalui penawaran.",
    },
    suncare: {
      h1: "Grosir Sunscreen Korea",
      description:
        "Bandingkan grosir sunscreen Korea di HMT KOREA berdasarkan merek dan ukuran. Periksa jumlah minimum setiap produk dan minta penawaran B2B.",
      body: "Bandingkan produk pelindung matahari Korea berdasarkan merek, nama produk lengkap, dan ukuran. Tinjau informasi pada setiap halaman produk saat memilih. Tambahkan jumlah ke permintaan penawaran agar tim HMT dapat memastikan ketersediaan dan harga akhir pesanan Anda.",
    },
    haircare: {
      h1: "Grosir Perawatan Rambut Korea",
      description:
        "Jelajahi sampo dan perawatan rambut Korea secara grosir di HMT KOREA. Bandingkan ukuran dan jumlah pesanan minimum, lalu minta penawaran.",
      body: "Jelajahi sampo, perawatan, dan produk rambut Korea lainnya. Bandingkan volume yang tercantum dan jumlah pesanan minimum setiap produk saat merencanakan pesanan. Sertakan SKU pilihan dalam permintaan penawaran untuk memeriksa ketersediaan sebelum mengonfirmasi pesanan.",
    },
    bodycare: {
      h1: "Grosir Perawatan Tubuh Korea",
      description:
        "Temukan sabun mandi dan losion tubuh Korea secara grosir di HMT KOREA. Periksa ukuran serta jumlah pesanan minimum dan minta penawaran.",
      body: "Jelajahi sabun mandi dan losion tubuh Korea bersama pilihan skincare Anda. Gunakan ukuran dan jumlah pesanan minimum yang tercantum pada setiap produk untuk menyusun pilihan. Setelah penawaran dikonfirmasi, koordinasikan transfer bank dan penyerahan ke forwarder pilihan Anda dengan HMT.",
    },
  },
  th: {
    skincare: {
      h1: "สกินแคร์เกาหลีขายส่ง",
      description:
        "เลือกโทนเนอร์ เซรั่ม แอมพูล และครีมเกาหลีขายส่งที่ HMT KOREA ตรวจสอบขนาดและจำนวนสั่งซื้อขั้นต่ำ พร้อมขอใบเสนอราคา",
      body: "เปรียบเทียบโทนเนอร์ เซรั่ม แอมพูล และครีมเกาหลีเพื่อจัดชุดสกินแคร์ของคุณ ตรวจสอบขนาดและจำนวนสั่งซื้อขั้นต่ำของแต่ละสินค้า แล้วเพิ่ม SKU และจำนวนที่ต้องการในรายการขอใบเสนอราคา ทีม HMT จะยืนยันสินค้าที่มีและราคาสุดท้ายก่อนชำระเงิน",
    },
    makeup: {
      h1: "เครื่องสำอางเมกอัพเกาหลีขายส่ง",
      description:
        "สำรวจเมกอัพเกาหลีขายส่งที่ HMT KOREA เลือกผลิตภัณฑ์สำหรับริมฝีปาก ดวงตา และผิวหน้า ตรวจสอบสีและจำนวนขั้นต่ำ แล้วขอใบเสนอราคา",
      body: "เลือกผลิตภัณฑ์สำหรับริมฝีปาก ดวงตา และผิวหน้าให้เหมาะกับร้านของคุณ ตรวจสอบชื่อสินค้าและเฉดสีให้ตรงก่อนเลือก SKU เพราะเงื่อนไขสั่งซื้อแต่ละตัวเลือกอาจต่างกัน ส่งจำนวนที่ต้องการเพื่อยืนยันใบเสนอราคาและสินค้าที่มี",
    },
    "mask-pack": {
      h1: "มาสก์หน้าเกาหลีขายส่ง",
      description:
        "เลือกแผ่นมาสก์และชุดมาสก์หน้าเกาหลีขายส่งที่ HMT KOREA ตรวจสอบจำนวนแผ่นต่อแพ็กและจำนวนสั่งซื้อขั้นต่ำ แล้วขอใบเสนอราคา",
      body: "เมื่อเลือกแผ่นมาสก์หรือชุดมาสก์ ให้ตรวจสอบว่าเป็นแบบหนึ่งแผ่นหรือหลายแผ่นต่อแพ็ก ยืนยันจำนวนต่อแพ็กและจำนวนสั่งซื้อขั้นต่ำของแต่ละ SKU ก่อนกรอกจำนวนสั่งซื้อ รายการสินค้าและราคาสุดท้ายจะยืนยันผ่านใบเสนอราคา",
    },
    suncare: {
      h1: "กันแดดเกาหลีขายส่ง",
      description:
        "เปรียบเทียบกันแดดเกาหลีขายส่งที่ HMT KOREA ตามแบรนด์และขนาด ตรวจสอบจำนวนสั่งซื้อขั้นต่ำของแต่ละสินค้าและขอใบเสนอราคา B2B",
      body: "เปรียบเทียบผลิตภัณฑ์กันแดดเกาหลีตามแบรนด์ ชื่อสินค้าเต็ม และขนาด ตรวจสอบรายละเอียดในหน้าสินค้าแต่ละรายการก่อนเลือก เพิ่มจำนวนที่ต้องการในคำขอใบเสนอราคา เพื่อให้ทีม HMT ยืนยันสินค้าที่มีและราคาสุดท้ายของคำสั่งซื้อ",
    },
    haircare: {
      h1: "ผลิตภัณฑ์ดูแลผมเกาหลีขายส่ง",
      description:
        "สำรวจแชมพูและทรีตเมนต์เกาหลีขายส่งที่ HMT KOREA เปรียบเทียบขนาดและจำนวนสั่งซื้อขั้นต่ำ แล้วขอใบเสนอราคา",
      body: "เลือกแชมพู ทรีตเมนต์ และผลิตภัณฑ์ดูแลผมเกาหลีอื่น ๆ เปรียบเทียบปริมาณที่ระบุและจำนวนสั่งซื้อขั้นต่ำของแต่ละสินค้าเพื่อวางแผนจำนวน ส่ง SKU ที่เลือกในคำขอใบเสนอราคาเพื่อตรวจสอบสินค้าก่อนยืนยันคำสั่งซื้อ",
    },
    bodycare: {
      h1: "ผลิตภัณฑ์ดูแลผิวกายเกาหลีขายส่ง",
      description:
        "เลือกครีมอาบน้ำและโลชั่นผิวกายเกาหลีขายส่งที่ HMT KOREA ตรวจสอบขนาดและจำนวนสั่งซื้อขั้นต่ำ พร้อมขอใบเสนอราคา",
      body: "สำรวจครีมอาบน้ำและโลชั่นผิวกายเกาหลีร่วมกับชุดสกินแคร์ของคุณ วางแผนรายการตามขนาดและจำนวนสั่งซื้อขั้นต่ำที่ระบุของแต่ละสินค้า เมื่อยืนยันใบเสนอราคาแล้ว ให้ประสานการโอนเงินผ่านธนาคารและการส่งมอบแก่ผู้รับจัดการขนส่งที่คุณแต่งตั้งกับ HMT",
    },
  },
};

export function getHomeSeo(locale: AppLocale): SeoCopy {
  const reviewedCopy = HOME_SEO[locale];
  if (reviewedCopy) return reviewedCopy;
  const m = localeMessages(locale);
  if (m)
    return {
      title: `${m.home.hero.title} | ${SEO_BRAND_NAME}`,
      h1: m.home.hero.title,
      description: m.home.description,
      intro: m.home.description,
    };
  return HOME_SEO[locale] ?? HOME_SEO.en!;
}

const CATALOG_INDEX_LOCAL = {
  vi: {
    categories: {
      h1: "Danh mục mỹ phẩm Hàn Quốc bán sỉ",
      description:
        "Chọn danh mục chăm sóc da, trang điểm, mặt nạ, chống nắng, chăm sóc tóc và cơ thể tại HMT KOREA để tìm sản phẩm và yêu cầu báo giá bán sỉ.",
    },
    brands: {
      h1: "Thương hiệu mỹ phẩm Hàn Quốc bán sỉ",
      description:
        "Chọn thương hiệu trong danh mục bán sỉ HMT KOREA. Xem các sản phẩm, kiểm tra số lượng đặt hàng tối thiểu và gửi yêu cầu báo giá.",
    },
    products: {
      h1: "Danh mục mỹ phẩm Hàn Quốc bán sỉ",
      description:
        "Tìm mỹ phẩm Hàn Quốc theo thương hiệu, tên sản phẩm hoặc SKU tại HMT KOREA. Kiểm tra quy cách, số lượng tối thiểu và thêm sản phẩm vào yêu cầu báo giá.",
    },
  },
  id: {
    categories: {
      h1: "Kategori Grosir Kosmetik Korea",
      description:
        "Pilih kategori skincare, makeup, masker, sunscreen, perawatan rambut dan tubuh di HMT KOREA untuk menemukan produk dan meminta penawaran grosir.",
    },
    brands: {
      h1: "Merek Kosmetik Korea Grosir",
      description:
        "Pilih merek dalam katalog grosir HMT KOREA. Jelajahi produk, periksa jumlah pesanan minimum, dan kirim permintaan penawaran.",
    },
    products: {
      h1: "Katalog Grosir Kosmetik Korea",
      description:
        "Cari kosmetik Korea berdasarkan merek, nama produk atau SKU di HMT KOREA. Periksa ukuran dan jumlah minimum, lalu tambahkan produk ke permintaan penawaran.",
    },
  },
  th: {
    categories: {
      h1: "หมวดหมู่เครื่องสำอางเกาหลีขายส่ง",
      description:
        "เลือกหมวดหมู่สกินแคร์ เมกอัพ มาสก์ กันแดด ผลิตภัณฑ์ดูแลผมและผิวกายที่ HMT KOREA เพื่อค้นหาสินค้าและขอใบเสนอราคาขายส่ง",
    },
    brands: {
      h1: "แบรนด์เครื่องสำอางเกาหลีขายส่ง",
      description:
        "เลือกแบรนด์ในแคตตาล็อกขายส่ง HMT KOREA ดูสินค้า ตรวจสอบจำนวนสั่งซื้อขั้นต่ำ และส่งคำขอใบเสนอราคา",
    },
    products: {
      h1: "แคตตาล็อกเครื่องสำอางเกาหลีขายส่ง",
      description:
        "ค้นหาเครื่องสำอางเกาหลีตามแบรนด์ ชื่อสินค้า หรือ SKU ที่ HMT KOREA ตรวจสอบขนาดและจำนวนขั้นต่ำ แล้วเพิ่มสินค้าในคำขอใบเสนอราคา",
    },
  },
} satisfies Partial<
  Record<
    AppLocale,
    Record<
      "categories" | "brands" | "products",
      { h1: string; description: string }
    >
  >
>;

function getTranslatedIndexSeo(
  locale: AppLocale,
  kind: "categories" | "brands" | "products",
): SeoCopy | null {
  const translated =
    CATALOG_INDEX_LOCAL[locale as keyof typeof CATALOG_INDEX_LOCAL]?.[kind];
  return translated
    ? { ...translated, title: `${translated.h1} | ${SEO_BRAND_NAME}` }
    : null;
}

export function getCategoriesIndexSeo(locale: AppLocale): SeoCopy {
  const translated = getTranslatedIndexSeo(locale, "categories");
  if (translated) return translated;
  const m = localeMessages(locale);
  if (m)
    return {
      title: `${m.categories.title} | ${SEO_BRAND_NAME}`,
      h1: m.categories.title,
      description: m.home.description,
    };
  if (locale === "ko") {
    return {
      title: `K-뷰티 카테고리 도매 | ${SEO_BRAND_NAME}`,
      description:
        "스킨케어, 메이크업, 마스크, 선케어, 헤어·바디 등 한국 화장품 도매 카테고리를 HMT KOREA에서 확인하세요.",
      h1: "K-뷰티 도매 카테고리",
    };
  }
  if (locale === "ja") {
    return {
      title: `K-Beautyカテゴリー卸売 | ${SEO_BRAND_NAME}`,
      description:
        "スキンケア、メイク、マスク、日焼け止め、ヘア・ボディなど韓国化粧品の卸売カテゴリーをHMT KOREAでご覧ください。",
      h1: "K-Beauty卸売カテゴリー",
    };
  }
  if (locale === "zh") {
    return {
      title: `K-Beauty 分类批发 | ${SEO_BRAND_NAME}`,
      description:
        "在 HMT KOREA 浏览护肤、彩妆、面膜、防晒、头发与身体护理等韩国化妆品批发分类。",
      h1: "K-Beauty 批发分类",
    };
  }
  return {
    title: `Korean Beauty Categories | K-Beauty Wholesale | ${SEO_BRAND_NAME}`,
    description:
      "Browse Korean skincare, makeup, face masks, sun care, hair care and body care categories for B2B wholesale from HMT KOREA.",
    h1: "Korean Beauty Wholesale Categories",
  };
}

export function getBrandsIndexSeo(locale: AppLocale): SeoCopy {
  const translated = getTranslatedIndexSeo(locale, "brands");
  if (translated) return translated;
  const m = localeMessages(locale);
  if (m)
    return {
      title: `${m.brands.title} | ${SEO_BRAND_NAME}`,
      h1: m.brands.title,
      description: m.home.description,
    };
  if (locale === "ko") {
    return {
      title: `K-뷰티 브랜드 도매 | ${SEO_BRAND_NAME}`,
      description:
        "HMT KOREA에서 한국 화장품 브랜드를 선택하고 도매 카탈로그와 견적을 진행하세요.",
      h1: "K-뷰티 도매 브랜드",
    };
  }
  if (locale === "ja") {
    return {
      title: `K-Beautyブランド卸売 | ${SEO_BRAND_NAME}`,
      description:
        "HMT KOREAで韓国化粧品ブランドを選び、卸売カタログと見積を進められます。",
      h1: "K-Beauty卸売ブランド",
    };
  }
  if (locale === "zh") {
    return {
      title: `K-Beauty 品牌批发 | ${SEO_BRAND_NAME}`,
      description: "在 HMT KOREA 选择韩国化妆品品牌，浏览批发目录并申请报价。",
      h1: "K-Beauty 批发品牌",
    };
  }
  return {
    title: `K-Beauty Brands Wholesale | Korean Cosmetics Supplier | ${SEO_BRAND_NAME}`,
    description:
      "Browse Korean beauty brands available for wholesale from HMT KOREA. Open a brand catalog and request a B2B quotation.",
    h1: "K-Beauty Wholesale Brands",
  };
}

export function getProductsIndexSeo(locale: AppLocale): SeoCopy {
  const translated = getTranslatedIndexSeo(locale, "products");
  if (translated) return translated;
  const m = localeMessages(locale);
  if (m)
    return {
      title: `${m.products.catalog} | ${SEO_BRAND_NAME}`,
      h1: m.products.catalog,
      description: m.home.description,
    };
  if (locale === "ko") {
    return {
      title: `한국 화장품 도매 카탈로그 | ${SEO_BRAND_NAME}`,
      description:
        "HMT KOREA 도매 카탈로그에서 한국 화장품과 K-뷰티 상품을 검색하고 견적을 요청하세요.",
      h1: "도매 카탈로그",
    };
  }
  if (locale === "ja") {
    return {
      title: `韓国化粧品卸売カタログ | ${SEO_BRAND_NAME}`,
      description:
        "HMT KOREAの卸売カタログで韓国化粧品とK-Beauty商品を確認し、見積を依頼できます。",
      h1: "卸売カタログ",
    };
  }
  if (locale === "zh") {
    return {
      title: `韩国化妆品批发目录 | ${SEO_BRAND_NAME}`,
      description:
        "在 HMT KOREA 批发目录中浏览韩国化妆品与 K-Beauty 产品并申请报价。",
      h1: "批发目录",
    };
  }
  return {
    title: `Korean Cosmetics Wholesale Catalog | ${SEO_BRAND_NAME}`,
    description:
      "Browse the HMT KOREA wholesale catalog of authentic Korean cosmetics and K-Beauty products for international B2B buyers.",
    h1: "Korean Cosmetics Wholesale Catalog",
  };
}

export function getCategorySeo(
  slug: string,
  locale: AppLocale,
  fallbackName: string,
): CategoryLanding {
  if (locale === "en" && CATEGORY_LANDING_EN[slug])
    return CATEGORY_LANDING_EN[slug];
  const translated = CATEGORY_LANDING_LOCAL[locale]?.[slug];
  if (translated)
    return { ...translated, title: `${translated.h1} | ${SEO_BRAND_NAME}` };
  const name = fallbackName.trim() || slug;
  const m = localeMessages(locale);
  if (m)
    return {
      title: `${name} | ${SEO_BRAND_NAME}`,
      h1: name,
      description: m.home.description,
      body: "",
    };
  if (locale === "ko")
    return {
      title: `${name} 도매 | ${SEO_BRAND_NAME}`,
      h1: `${name} 도매`,
      description: `HMT KOREA에서 ${name} 상품의 규격과 최소 주문 수량을 확인하고 B2B 견적을 요청하세요.`,
      body: "",
    };
  if (locale === "ja")
    return {
      title: `${name} 卸売 | ${SEO_BRAND_NAME}`,
      h1: `${name} 卸売`,
      description: `HMT KOREAで${name}商品の仕様と最低注文数量を確認し、B2B見積をご依頼ください。`,
      body: "",
    };
  if (locale === "zh")
    return {
      title: `${name} 批发 | ${SEO_BRAND_NAME}`,
      h1: `${name} 批发`,
      description: `在 HMT KOREA 查看${name}产品的规格和最低起订量，申请 B2B 报价。`,
      body: "",
    };
  return {
    title: `Korean ${name} Wholesale | K-Beauty Supplier | ${SEO_BRAND_NAME}`,
    h1: locale === "en" ? `Korean ${name} Wholesale` : name,
    description: `Browse ${name} wholesale products at HMT KOREA. Check product specifications and MOQ, then request a B2B quotation.`,
    body: "",
  };
}

export function getBrandSeo(
  brand: string,
  locale: AppLocale,
): SeoCopy & { intro: string } {
  const name = brand.trim();
  if (locale === "vi")
    return {
      title: `${name} bán sỉ | ${SEO_BRAND_NAME}`,
      h1: `${name} bán sỉ`,
      description: `Khám phá sản phẩm ${name} bán sỉ tại HMT KOREA. Kiểm tra dung tích, số lượng đặt hàng tối thiểu và gửi yêu cầu báo giá.`,
      intro: `Chọn sản phẩm ${name} trong danh mục HMT KOREA và xem số lượng đặt hàng tối thiểu trên từng trang sản phẩm. Gửi SKU và số lượng để nhận báo giá; tình trạng hàng và giá cuối cùng được xác nhận trước khi chuyển khoản.`,
    };
  if (locale === "id")
    return {
      title: `${name} Grosir | ${SEO_BRAND_NAME}`,
      h1: `${name} Grosir`,
      description: `Jelajahi produk ${name} secara grosir di HMT KOREA. Periksa ukuran dan jumlah pesanan minimum, lalu kirim permintaan penawaran.`,
      intro: `Pilih produk ${name} dalam katalog HMT KOREA dan lihat jumlah pesanan minimum di setiap halaman produk. Kirim SKU dan jumlah untuk meminta penawaran; ketersediaan dan harga akhir dikonfirmasi sebelum transfer bank.`,
    };
  if (locale === "th")
    return {
      title: `${name} ขายส่ง | ${SEO_BRAND_NAME}`,
      h1: `${name} ขายส่ง`,
      description: `สำรวจสินค้า ${name} ขายส่งที่ HMT KOREA ตรวจสอบขนาดและจำนวนสั่งซื้อขั้นต่ำ แล้วส่งคำขอใบเสนอราคา`,
      intro: `เลือกสินค้า ${name} ในแคตตาล็อก HMT KOREA และดูจำนวนสั่งซื้อขั้นต่ำในหน้าสินค้าแต่ละรายการ ส่ง SKU และจำนวนเพื่อขอใบเสนอราคา โดยจะยืนยันสินค้าที่มีและราคาสุดท้ายก่อนโอนเงินผ่านธนาคาร`,
    };
  const m = localeMessages(locale);
  if (m)
    return {
      title: `${m.brands.metaTitle.replace("{brand}", name)} | ${SEO_BRAND_NAME}`,
      h1: m.brands.metaTitle.replace("{brand}", name),
      description: m.brands.metaDescription.replace("{brand}", name),
      intro: m.brands.metaDescription.replace("{brand}", name),
    };
  if (locale === "ko") {
    return {
      title: `${name} 도매 | 한국 화장품 공급 | ${SEO_BRAND_NAME}`,
      h1: `${name} 도매`,
      description: `HMT KOREA에서 ${name} 도매 상품을 살펴보세요. 용량과 상품별 최소 주문 수량을 확인하고 SKU와 수량으로 B2B 견적을 요청할 수 있습니다.`,
      intro: `HMT KOREA의 ${name} 카탈로그에서 상품을 선택하고 각 상품 페이지의 최소 주문 수량을 확인하세요. 필요한 SKU와 수량을 담아 견적을 요청할 수 있으며, 재고와 최종 가격 확정 후 계좌이체로 결제합니다.`,
    };
  }
  if (locale === "ja") {
    return {
      title: `${name} 卸売 | 韓国化粧品サプライヤー | ${SEO_BRAND_NAME}`,
      h1: `${name} 卸売`,
      description: `HMT KOREAで${name}の卸売商品をご覧ください。容量と最低注文数量を確認し、SKUと数量からB2B見積を依頼できます。`,
      intro: `HMT KOREAの${name}カタログから商品を選び、各商品ページの最低注文数量をご確認ください。必要なSKUと数量をもとに見積を依頼でき、在庫と最終価格の確定後に銀行振込でお支払いいただけます。`,
    };
  }
  if (locale === "zh") {
    return {
      title: `${name} 批发 | 韩国化妆品供应商 | ${SEO_BRAND_NAME}`,
      h1: `${name} 批发`,
      description: `在 HMT KOREA 浏览 ${name} 批发产品，核对容量和各产品最低起订量，通过 SKU 及数量申请 B2B 报价。`,
      intro: `在 HMT KOREA 的 ${name} 目录中选择产品，查看各产品页面的最低起订量。将所需 SKU 和数量加入报价申请；库存及最终价格确认后，通过银行转账付款。`,
    };
  }
  return {
    title: `${name} Wholesale | Korean Cosmetics | ${SEO_BRAND_NAME}`,
    h1: `${name} Wholesale`,
    description: `Browse ${name} wholesale at HMT KOREA. Check product sizes and MOQ, then request a B2B quotation with your selected SKUs and quantities.`,
    intro: `Choose ${name} products from the HMT KOREA catalog and check each product page for its minimum order quantity. Add your selected SKUs and quantities to a quote request; availability and final prices are confirmed before bank transfer.`,
  };
}

const PRODUCT_SEO_LOCAL = {
  en: {
    wholesale: "Wholesale",
    order: (name: string) =>
      `${name} for wholesale orders from ${SEO_BRAND_NAME}. Request a quotation with your required quantity.`,
    size: "Size",
    sku: "SKU",
    origin: "Country of origin",
  },
  ko: {
    wholesale: "도매",
    order: (name: string) =>
      `${SEO_BRAND_NAME}에서 ${name} 도매 상품을 확인하고 필요한 수량으로 견적을 요청하세요.`,
    size: "용량",
    sku: "SKU",
    origin: "원산지",
  },
  ja: {
    wholesale: "卸売",
    order: (name: string) =>
      `${SEO_BRAND_NAME}で${name}の卸売商品をご確認ください。ご希望の数量で見積を依頼できます。`,
    size: "容量",
    sku: "SKU",
    origin: "原産国",
  },
  zh: {
    wholesale: "批发",
    order: (name: string) =>
      `在 ${SEO_BRAND_NAME} 查看 ${name} 批发产品，并按所需数量申请报价。`,
    size: "容量",
    sku: "SKU",
    origin: "原产地",
  },
  vi: {
    wholesale: "bán sỉ",
    order: (name: string) =>
      `Xem ${name} bán sỉ tại ${SEO_BRAND_NAME}. Yêu cầu báo giá theo số lượng bạn cần.`,
    size: "Dung tích",
    sku: "SKU",
    origin: "Xuất xứ",
  },
  id: {
    wholesale: "Grosir",
    order: (name: string) =>
      `Lihat ${name} secara grosir di ${SEO_BRAND_NAME}. Minta penawaran sesuai jumlah yang Anda perlukan.`,
    size: "Ukuran",
    sku: "SKU",
    origin: "Negara asal",
  },
  th: {
    wholesale: "ขายส่ง",
    order: (name: string) =>
      `ดู ${name} ขายส่งที่ ${SEO_BRAND_NAME} และขอใบเสนอราคาตามจำนวนที่ต้องการ`,
    size: "ขนาด",
    sku: "SKU",
    origin: "ประเทศต้นกำเนิด",
  },
  ru: {
    wholesale: "оптом",
    order: (name: string) =>
      `${name} оптом в ${SEO_BRAND_NAME}. Запросите предложение на нужное количество.`,
    size: "Объём",
    sku: "SKU",
    origin: "Страна происхождения",
  },
  kk: {
    wholesale: "көтерме",
    order: (name: string) =>
      `${SEO_BRAND_NAME} каталогындағы ${name} көтерме тауарын қараңыз. Қажетті санға баға ұсынысын сұраңыз.`,
    size: "Көлемі",
    sku: "SKU",
    origin: "Шыққан елі",
  },
  uz: {
    wholesale: "ulgurji",
    order: (name: string) =>
      `${SEO_BRAND_NAME} katalogida ${name} ulgurji mahsulotini ko‘ring. Kerakli miqdor uchun narx taklifini so‘rang.`,
    size: "Hajmi",
    sku: "SKU",
    origin: "Ishlab chiqarilgan mamlakat",
  },
  ky: {
    wholesale: "дүң",
    order: (name: string) =>
      `${SEO_BRAND_NAME} каталогундагы ${name} дүң товарын караңыз. Керектүү санга баа сунушун сураңыз.`,
    size: "Көлөмү",
    sku: "SKU",
    origin: "Чыгарылган өлкө",
  },
  tg: {
    wholesale: "яклухт",
    order: (name: string) =>
      `${name} яклухт дар ${SEO_BRAND_NAME}. Барои миқдори лозима пешниҳоди нархро дархост кунед.`,
    size: "Ҳаҷм",
    sku: "SKU",
    origin: "Кишвари истеҳсол",
  },
  tk: {
    wholesale: "lomaý",
    order: (name: string) =>
      `${SEO_BRAND_NAME} katalogynda ${name} lomaý önümini görüň. Gerekli mukdar üçin baha teklibini soraň.`,
    size: "Göwrümi",
    sku: "SKU",
    origin: "Öndürilen ýurdy",
  },
  fr: {
    wholesale: "en gros",
    order: (name: string) =>
      `${name} en gros chez ${SEO_BRAND_NAME}. Demandez un devis pour les quantités souhaitées.`,
    size: "Format",
    sku: "SKU",
    origin: "Pays d’origine",
  },
  es: {
    wholesale: "al por mayor",
    order: (name: string) =>
      `${name} al por mayor en ${SEO_BRAND_NAME}. Solicita un presupuesto con las cantidades que necesitas.`,
    size: "Tamaño",
    sku: "SKU",
    origin: "País de origen",
  },
} satisfies Record<
  AppLocale,
  {
    wholesale: string;
    order: (name: string) => string;
    size: string;
    sku: string;
    origin: string;
  }
>;

function compactText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/** Preserve punctuation and product wording; remove only exact, complete leading brand tokens. */
function productLabel(brand: string, name: string): string {
  const brandName = compactText(brand);
  let productName = compactText(name);
  if (!brandName) return productName;
  const prefix = `${brandName.toLowerCase()} `;
  while (productName.toLowerCase().startsWith(prefix)) {
    productName = productName.slice(brandName.length).trimStart();
  }
  if (productName.toLowerCase() === brandName.toLowerCase()) return brandName;
  return [brandName, productName].filter(Boolean).join(" ");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function includesProductDetail(text: string, detail: string): boolean {
  const compactDetail = detail.replace(/\s+/g, "");
  if (!compactDetail) return true;
  // Whitespace in a size can vary (30ml / 30 ml); 30ml must not match 130ml.
  const pattern = [...compactDetail].map(escapeRegExp).join("\\s*");
  return new RegExp(`(^|[^a-z0-9])${pattern}(?=$|[^a-z0-9])`, "i").test(text);
}

export function getProductSeo(input: {
  locale?: string;
  name: string;
  brand: string;
  categoryName?: string | null;
  volume?: string | null;
  sku?: string | null;
  moq?: number | null;
  origin?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  catalogDescription?: string | null;
}): { title: string; description: string } {
  const localized =
    input.locale &&
    Object.prototype.hasOwnProperty.call(PRODUCT_SEO_LOCAL, input.locale)
      ? PRODUCT_SEO_LOCAL[input.locale as AppLocale]
      : PRODUCT_SEO_LOCAL.en;
  const label = productLabel(input.brand, input.name);
  const titleLabel =
    input.volume?.trim() && !includesProductDetail(label, input.volume.trim())
      ? `${label} ${input.volume.trim()}`
      : label;
  const titleCore = `${titleLabel} ${localized.wholesale}`.trim();
  const generatedTitle = /\bhmt\s+korea\b/i.test(titleCore)
    ? titleCore
    : `${titleCore} | ${SEO_BRAND_NAME}`;
  // Explicit catalog metadata remains authoritative; cleanup applies to generated output only.
  const title = input.metaTitle?.trim() || generatedTitle;

  if (input.metaDescription?.trim()) {
    return { title, description: input.metaDescription.trim() };
  }
  const parts = [input.catalogDescription?.trim() || localized.order(label)];
  if (
    input.volume?.trim() &&
    !includesProductDetail(parts.join(" "), input.volume.trim())
  ) {
    parts.push(`${localized.size}: ${input.volume.trim()}.`);
  }
  if (
    input.sku?.trim() &&
    !includesProductDetail(parts.join(" "), input.sku.trim())
  ) {
    parts.push(`${localized.sku}: ${input.sku.trim()}.`);
  }
  if (
    input.moq != null &&
    Number.isFinite(input.moq) &&
    input.moq > 0 &&
    !new RegExp(
      `\\bMOQ\\s*[:：]?\\s*${escapeRegExp(String(input.moq))}(?![0-9]|\\.[0-9])`,
      "i",
    ).test(parts.join(" "))
  ) {
    parts.push(`MOQ ${input.moq}.`);
  }
  if (input.origin?.trim()) {
    parts.push(`${localized.origin}: ${input.origin.trim()}.`);
  }

  return { title, description: clipMetaDescription(parts.join(" ")) };
}

export function productImageAlt(
  brand: string,
  name: string,
  imageIndex = 0,
): string {
  const label = productLabel(brand, name);
  if (!label) {
    return "Korean cosmetics product";
  }
  if (imageIndex > 0) {
    return `${label} photo ${imageIndex + 1}`;
  }
  return label;
}

function clipMetaDescription(value: string, max = 320): string {
  const compact = value.replace(/\s+/g, " ").trim();
  if (compact.length <= max) {
    return compact;
  }
  return `${compact.slice(0, max - 1).trimEnd()}…`;
}
