import { MIN_ORDER_USD } from "@/lib/currency";

type PreparationField = { label: string; description: string };

export type OrderPreparationCopy = {
  pageTitle: string;
  metadataDescription: string;
  title: string;
  intro: string;
  fieldHeading: string;
  detailHeading: string;
  fields: readonly PreparationField[];
  inquiryNote: string;
  draftNote: string;
  overviewLink: string;
  inquiryLink: string;
};

/** Reviewed buyer guidance; other languages retain their existing ordering guide. */
export function getOrderPreparationCopy(
  locale: string,
): OrderPreparationCopy | null {
  const amount = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(MIN_ORDER_USD);

  if (locale === "ko") {
    return {
      pageTitle: "한국 화장품 도매 주문 가이드",
      metadataDescription:
        "HMT KOREA의 한국 화장품 도매 주문 가이드. 상품 코드·수량·MOQ와 판매처 정보를 준비하고, 사업자 승인부터 견적·송금·포워더 인계 절차를 확인하세요.",
      title: "견적 요청 전 준비 체크리스트",
      intro:
        "상품 목록과 판매 계획을 먼저 정리하세요. 승인된 사업자 계정에서는 카탈로그의 상품과 수량을 견적 목록에 담아 요청할 수 있습니다.",
      fieldHeading: "준비할 항목",
      detailHeading: "알려주실 내용",
      fields: [
        {
          label: "상품 식별정보",
          description:
            "브랜드, 정확한 상품명, 용량·색상·세트 구성과 SKU 또는 바코드(표시된 경우)를 정리하세요. 옵션이 다르면 항목을 나누세요.",
        },
        {
          label: "수량과 주문금액",
          description: `상품별 요청 수량과 상품 페이지의 MOQ를 확인하세요. 운송비를 제외한 상품 합계는 미화 ${amount}달러를 초과해야 합니다.`,
        },
        {
          label: "구매 목적과 판매처",
          description:
            "구매 목적, 판매 국가와 판매 채널을 준비하세요. 온라인 스토어라면 실제 판매처 URL을 함께 알려주세요.",
        },
        {
          label: "회사와 인계 정보",
          description:
            "회사명·담당자·국가·이메일을 확인하세요. 지정한 포워더와 인계 희망 장소가 있다면 함께 알려주세요. 포워더·인계 장소가 미정이면 견적 확정 전에 담당자와 협의하세요.",
        },
      ],
      inquiryNote:
        "계정 승인 전에는 도매 문의를 이용하세요. 관심 브랜드와 예상 수량을 입력하고, 간단한 상품 목록과 판매처 설명은 문의 내용에 함께 남겨주세요.",
      draftNote:
        "견적 목록과 Excel·PDF 인보이스는 초안입니다. 재고, 최종 수량·가격과 인계 조건은 담당자가 확인하며, 확정된 인보이스를 기준으로 송금합니다. 국제 운송사·포워더는 고객이 지정합니다.",
      overviewLink: "HMT 한국 화장품 도매 안내",
      inquiryLink: "승인 전 도매 문의하기",
    };
  }

  if (locale === "en") {
    return {
      pageTitle: "How to Order Korean Cosmetics Wholesale",
      metadataDescription:
        "Prepare a Korean cosmetics wholesale quote with HMT KOREA: product SKUs, quantities, MOQ, business approval, draft invoices, payment and carrier handover.",
      title: "Prepare your wholesale quotation",
      intro:
        "Prepare your product list and sales plans before requesting a quotation. Approved business buyers can select catalog products and quantities, then submit their quote list.",
      fieldHeading: "Prepare",
      detailHeading: "What to include",
      fields: [
        {
          label: "Identify each product",
          description:
            "List the brand, exact product name, size, shade or set configuration, and SKU or barcode where shown. Use a separate line for each variant.",
        },
        {
          label: "Quantities and minimums",
          description: `Confirm your requested quantity and the MOQ shown on each product page. Your product subtotal must be over USD ${amount}, excluding shipping.`,
        },
        {
          label: "Sales plans",
          description:
            "Prepare your purchase purpose, sales country and sales channel. For an online store, include the actual URL where you plan to sell.",
        },
        {
          label: "Buyer and handover details",
          description:
            "Check your company name, contact person, country and email. Share your appointed forwarder and preferred handover location if available. Discuss undecided handover arrangements with our team before confirming the quotation.",
        },
      ],
      inquiryNote:
        "While account approval is pending, use the wholesale inquiry form. Enter your interested brands and estimated quantities, then add a brief product list and sales details in the message.",
      draftNote:
        "Your quote list and downloadable Excel/PDF invoice are drafts. Our team confirms stock, final quantities, prices and handover terms before you pay using the final invoice. You appoint the carrier or freight forwarder.",
      overviewLink: "Korean cosmetics wholesale overview",
      inquiryLink: "Send an inquiry before approval",
    };
  }

  return null;
}
