import type { PublicSiteContact } from "@/lib/site-settings";

/** Public company identity confirmed by the site owner and matching public records. */
export const VERIFIED_COMPANY_IDENTITY = {
  brandName: "HMT KOREA",
  legalNameKo: "주식회사 한미통상",
  legalNameEn: "HANMI TRADING COMPANY",
  businessRegistration: "128-86-58314",
  countryCode: "KR",
  award: {
    year: 2025,
    amountUsd: 3000000,
    certificatePath: "/company/export-award-public.webp",
  },
  sources: {
    officialAwardNotice:
      "https://www.kita.net/board/notice/noticeDetail.do?postIndex=1864663",
    officialAwardList:
      "https://kita.net/board/notice/fileDownload.do?fileIndex=EB9A19F38A698862E05B25DB0886CE37#page=85",
    awardArticle: "https://www.smarttoday.co.kr/ko-kr/articles/98031",
    companyDirectory: "https://bizno.net/article/1288658314",
    companyProfile:
      "https://www.saramin.co.kr/zf_user/company-info/view/csn/KzJrVlVINEZpVmdnU3lFdEdhNlJKZz09/company_nm/%28%EC%A3%BC%29%ED%95%9C%EB%AF%B8%ED%86%B5%EC%83%81",
  },
} as const;

/** Never attach the confirmed identity to a different or conflicting storefront. */
export function isVerifiedCompanyContact(
  contact: Pick<PublicSiteContact, "store_name" | "company_registration">,
): boolean {
  const brand = contact.store_name.replace(/\s+/g, "").toLowerCase();
  if (brand !== "hmtkorea") return false;
  const registration = contact.company_registration?.trim();
  return (
    !registration ||
    registration.replace(/\D/g, "") ===
      VERIFIED_COMPANY_IDENTITY.businessRegistration.replace(/\D/g, "")
  );
}

type CompanyReference = {
  href: string;
  label: string;
  description: string;
};

type CompanyVerificationCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  operatorLabel: string;
  registrationLabel: string;
  addressLabel: string;
  emailLabel: string;
  referencesTitle: string;
  references: readonly CompanyReference[];
  awardSummary: string;
  certificateLabel: string;
  profileLabel: string;
  profileHint: string;
  externalLinkHint: string;
};

/** Show reviewed legal identity copy only in the two reviewed languages. */
export function getCompanyVerificationCopy(
  locale: string,
): CompanyVerificationCopy | null {
  const company = VERIFIED_COMPANY_IDENTITY;
  if (locale === "en") {
    return {
      eyebrow: "Company identity",
      title: "Verify the company behind HMT KOREA",
      intro:
        "HMT KOREA is operated by HANMI TRADING COMPANY (주식회사 한미통상). Compare the company name, business registration number and contact details below with your quotation.",
      operatorLabel: "Operating company",
      registrationLabel: "Korean business registration number",
      addressLabel: "Company address",
      emailLabel: "Business contact",
      referencesTitle: "Company and award references",
      references: [
        {
          href: company.sources.officialAwardList,
          label: "KITA · official 2025 Export Tower recipients (PDF, Korean)",
          description:
            "Page 85 of the PDF, printed page 79: (주)한미통상 appears in the $3-Million Export Tower section, row 261.",
        },
        {
          href: company.sources.awardArticle,
          label: "SmartToday · 2025 award recipient report (Korean)",
          description:
            "Entry 1037 lists (주)한미통상 in the $3-Million Export Tower category.",
        },
        {
          href: company.sources.companyDirectory,
          label: "Bizno · company directory listing (Korean)",
          description:
            "Compare the registered company name, business registration number and Goyang address.",
        },
      ],
      awardSummary:
        "HANMI TRADING COMPANY received the $3-Million Export Tower in 2025. The award recognises the company’s export performance.",
      certificateLabel: "View the award certificate and details",
      profileLabel: "Download the English company profile (PDF)",
      profileHint: "Share company identity, contacts and wholesale order information.",
      externalLinkHint: "External references open in a new tab.",
    };
  }
  if (locale === "ko") {
    return {
      eyebrow: "회사 확인 정보",
      title: "HMT KOREA의 운영 회사를 확인하세요",
      intro:
        "HMT KOREA는 주식회사 한미통상(HANMI TRADING COMPANY)이 운영합니다. 아래 회사명·사업자등록번호·연락처를 견적서의 정보와 함께 확인하세요.",
      operatorLabel: "운영 회사",
      registrationLabel: "사업자등록번호",
      addressLabel: "회사 주소",
      emailLabel: "사업자 문의",
      referencesTitle: "외부 회사·수상 자료",
      references: [
        {
          href: company.sources.officialAwardList,
          label: "한국무역협회 · 2025년 수출의 탑 공식 수상 명단 (PDF)",
          description:
            "PDF 85쪽·인쇄 쪽수 79쪽, 300만불탑 부문 261번에 (주)한미통상이 기재되어 있습니다.",
        },
        {
          href: company.sources.awardArticle,
          label: "스마트투데이 · 2025년 수출의 탑 수상업체 보도",
          description:
            "전체 명단 1037번에서 (주)한미통상의 300만불탑 수상 기록을 확인할 수 있습니다.",
        },
        {
          href: company.sources.companyDirectory,
          label: "비즈노 · 기업정보 목록",
          description: "회사명·사업자등록번호·고양시 소재 주소를 대조할 수 있습니다.",
        },
      ],
      awardSummary:
        "한미통상은 2025년 300만불 수출의 탑을 수상했습니다. 회사의 수출 실적을 인정한 수상 이력입니다.",
      certificateLabel: "수상확인증과 자세한 내용 보기",
      profileLabel: "영문 회사 소개서 내려받기 (PDF)",
      profileHint: "회사 확인 정보·연락처·도매 주문 안내를 공유할 수 있습니다.",
      externalLinkHint: "외부 자료는 새 탭에서 열립니다.",
    };
  }
  return null;
}
