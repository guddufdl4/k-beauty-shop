type CompanyEvidenceCopy = {
  label: string;
  description: string;
  awardLink: string;
  contactLink: string;
};

type AboutCompanySeo = {
  title: string;
  h1: string;
  description: string;
  homeLink: string;
};

/** These statements refer to the existing public company profile and certificate. */
export function getHomepageCompanyEvidenceCopy(
  locale: string,
): CompanyEvidenceCopy | null {
  if (locale === "ko") {
    return {
      label: "2025 · 수출의 탑 수상 이력",
      description:
        "한미통상(HANMI TRADING COMPANY)은 2025년 300만불 수출의 탑을 수상했습니다. 수상확인증과 HMT의 시설·재고 보관·출고 사진을 회사 소개에서 확인하세요.",
      awardLink: "수출의 탑 수상확인증 보기",
      contactLink: "회사 정보·연락처 확인",
    };
  }

  if (locale === "en") {
    return {
      label: "2025 · Export award",
      description:
        "HANMI TRADING COMPANY received the $3-Million Export Tower in 2025. View the award certificate and HMT’s facility, storage and dispatch photographs in our company profile.",
      awardLink: "View the export award certificate",
      contactLink: "Company details and contact",
    };
  }

  return null;
}

export function getAboutCompanySeo(locale: string): AboutCompanySeo | null {
  if (locale === "ko") {
    return {
      title: "한국 화장품 도매 회사 소개 | HMT KOREA",
      h1: "한국 화장품 도매 회사 소개",
      description:
        "HMT KOREA의 한국 화장품 도매 운영을 소개합니다. 시설·재고 보관·출고 사진과 한미통상의 2025년 300만불 수출의 탑 수상확인증, 회사 연락처를 확인하세요.",
      homeLink: "한국 화장품 도매·주문 조건 한눈에 보기",
    };
  }

  if (locale === "en") {
    return {
      title: "Korean Cosmetics Wholesale Company | HMT KOREA",
      h1: "Korean cosmetics wholesale company",
      description:
        "Meet HMT KOREA, a Korea-based cosmetics wholesale business. View facility and dispatch photographs, HANMI TRADING COMPANY’s 2025 export award certificate and contact details.",
      homeLink: "Korean cosmetics wholesale and order requirements",
    };
  }

  return null;
}
