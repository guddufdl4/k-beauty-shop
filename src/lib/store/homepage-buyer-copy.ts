import { MIN_ORDER_USD } from "@/lib/currency";

type BuyerEssential = {
  label: string;
  value: string;
  description: string;
};

type BuyerQuestion = {
  question: string;
  answer: string;
  link?: { href: string; label: string };
};

export type HomepageBuyerCopy = {
  essentialsTitle: string;
  orderGuide: string;
  essentials: readonly BuyerEssential[];
  questionsEyebrow: string;
  questionsTitle: string;
  questionsDescription: string;
  aboutLabel: string;
  questions: readonly BuyerQuestion[];
  allQuestions: string;
};

/** Buyer guidance is reviewed for these two markets; do not fall back to English. */
export function getHomepageBuyerCopy(locale: string): HomepageBuyerCopy | null {
  const amount = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(MIN_ORDER_USD);

  if (locale === "ko") {
    return {
      essentialsTitle: "도매 주문 기본 조건",
      orderGuide: "도매 주문 방법 보기",
      essentials: [
        {
          label: "최소 주문 금액",
          value: `USD ${amount} 초과`,
          description: "운송비를 제외한 상품 합계 기준입니다.",
        },
        {
          label: "최소 주문 수량",
          value: "상품별 MOQ",
          description: "각 상품 페이지에서 최소 주문 수량을 확인하세요.",
        },
        {
          label: "도매 공급가",
          value: "사업자 승인 후 열람",
          description: "사업자 계정의 증빙 제출과 승인이 필요합니다.",
        },
        {
          label: "브랜드 구성",
          value: "여러 브랜드 함께",
          description: "필요한 상품과 수량을 하나의 견적으로 요청하세요.",
        },
      ],
      questionsEyebrow: "주문 전 알아두세요",
      questionsTitle: "한국 화장품 도매, 처음이라면.",
      questionsDescription:
        "공급가 확인부터 견적, 결제와 출고 인계까지. 주문을 준비할 때 필요한 조건을 확인하세요.",
      aboutLabel: "HMT의 회사와 운영 현장 보기",
      questions: [
        {
          question: "도매 가격은 어떻게 확인하나요?",
          answer:
            "사업자 계정을 만들고 이메일을 인증한 뒤, 마이페이지에서 사업자등록증 등 사업 활동 증빙을 제출해 주세요. 사업자 승인이 완료되면 로그인하여 도매 공급가를 확인할 수 있습니다. 승인 대기 중에도 도매 문의를 보낼 수 있습니다.",
          link: { href: "/order-guide", label: "사업자 가입과 주문 절차 보기" },
        },
        {
          question: "최소 주문 금액과 수량은 얼마인가요?",
          answer: `운송비를 제외한 상품 합계가 미화 ${amount}달러를 초과해야 합니다. 이와 별도로 각 상품의 최소 주문 수량(MOQ)을 충족해야 합니다. 상품 페이지에 표시된 최소 수량을 확인하고 견적을 준비하세요.`,
        },
        {
          question: "여러 브랜드의 상품을 함께 요청할 수 있나요?",
          answer:
            "네. 여러 브랜드의 상품을 하나의 견적 목록에 담을 수 있습니다. 정확한 상품명이나 SKU, 필요한 수량을 선택해 견적을 요청하세요. 공급 가능 여부와 최종 수량은 HMT 담당자가 확인합니다.",
        },
        {
          question: "견적 요청 후 가격과 결제는 어떻게 확정되나요?",
          answer:
            "담당자가 재고와 최종 가격을 확인한 뒤 최종 인보이스를 안내합니다. 견적이 확정되면 인보이스의 송금 정보를 확인하고 계좌이체로 결제합니다. 견적 목록에서 내려받은 Excel·PDF 인보이스 초안은 최종 확정서와 구분해 주세요.",
        },
        {
          question: "해외 운송과 포워더는 누가 준비하나요?",
          answer:
            "운송사·포워더는 고객이 직접 지정합니다. HMT는 상품을 준비하고 협의된 출고·선적 장소에서 인계합니다. 국제 운송 예약과 운송사 알선은 제공하지 않으며, 인계 범위와 비용 부담은 주문 확정 전에 협의합니다.",
          link: { href: "/shipping", label: "운송과 출고 인계 조건 보기" },
        },
      ],
      allQuestions: "도매 주문 자주 묻는 질문 전체 보기",
    };
  }

  if (locale === "en") {
    return {
      essentialsTitle: "Wholesale essentials",
      orderGuide: "Read the ordering guide",
      essentials: [
        {
          label: "Minimum order value",
          value: `Over USD ${amount}`,
          description: "Product subtotal, excluding shipping.",
        },
        {
          label: "Minimum quantity",
          value: "MOQ per product",
          description: "Check the minimum quantity on each product page.",
        },
        {
          label: "Wholesale pricing",
          value: "Business approval",
          description: "Submit business evidence and receive account approval.",
        },
        {
          label: "Your assortment",
          value: "Mix brands",
          description: "Request products across brands in one quotation.",
        },
      ],
      questionsEyebrow: "Before your first order",
      questionsTitle: "Korean cosmetics wholesale, explained.",
      questionsDescription:
        "Prepare your next order with clear information on prices, minimums, payment and handover in Korea.",
      aboutLabel: "Meet HMT and see our operations",
      questions: [
        {
          question: "How can I see wholesale prices?",
          answer:
            "Create a business account, verify your email and submit a registration certificate, business licence or other evidence of business operations in My account. Once your business account is approved, sign in to see wholesale prices. You can send a wholesale inquiry while approval is pending.",
          link: { href: "/order-guide", label: "Read the account and ordering steps" },
        },
        {
          question: "What are the minimum order value and quantity?",
          answer: `Your product subtotal must be over USD ${amount}, excluding shipping. Each product also has its own minimum order quantity (MOQ). Check the listed minimum quantity on each product page when preparing your request.`,
        },
        {
          question: "Can I combine products from different brands?",
          answer:
            "Yes. Add products across brands to one quote list. Select the exact products or SKUs and the quantities you need, then submit your request. Our team confirms availability and final quantities with your quotation.",
        },
        {
          question: "How are final prices and payment confirmed?",
          answer:
            "Our team checks stock and final prices before issuing the final invoice. After your quotation is confirmed, pay by bank transfer using the details on that invoice. The Excel and PDF invoices downloaded from your quote list are drafts, rather than final order confirmations.",
        },
        {
          question: "Who arranges collection and international transport?",
          answer:
            "You appoint your own carrier or freight forwarder. HMT prepares your goods and hands them over at the agreed dispatch or loading location in Korea. We do not book international transport or arrange carriers. Handover scope and cost responsibilities are agreed before your order is confirmed.",
          link: { href: "/shipping", label: "Read shipping and handover terms" },
        },
        {
          question: "When is my wholesale order ready for collection?",
          answer:
            "Preparation time is confirmed with your quotation. It depends on the selected products, stock, quantities and packing requirements. Confirm the schedule with our team before arranging collection by your appointed carrier or freight forwarder.",
          link: {
            href: "/order-guide#order-processing",
            label: "Check order preparation and confirmation",
          },
        },
      ],
      allQuestions: "View all wholesale questions",
    };
  }

  return null;
}
