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
        "HMT KOREA의 운영사 한미통상(HANMI TRADING COMPANY)은 2025년 300만불 수출의 탑을 수상했습니다. 사업자정보와 한국무역협회 공식 수상 명단을 회사 소개에서 확인하세요.",
      awardLink: "수출의 탑 수상확인증 보기",
      contactLink: "운영사·사업자정보와 외부 자료 확인",
    };
  }

  if (locale === "en") {
    return {
      label: "2025 · Export award",
      description:
        "HMT KOREA is operated by HANMI TRADING COMPANY, recipient of the 2025 $3-Million Export Tower. Verify the business registration and official KITA award listing in our company profile.",
      awardLink: "View the export award certificate",
      contactLink: "Verify company identity and references",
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
        "HMT KOREA의 운영사 한미통상 회사정보와 사업자등록번호, 한국무역협회 공식 수상 자료, 시설·출고 사진과 연락처를 확인하세요.",
      homeLink: "한국 화장품 도매·주문 조건 한눈에 보기",
    };
  }

  if (locale === "en") {
    return {
      title: "Korean Cosmetics Wholesale Company | HMT KOREA",
      h1: "Korean cosmetics wholesale company",
      description:
        "HMT KOREA is operated by HANMI TRADING COMPANY in South Korea. Verify company identity, the official 2025 export award listing and wholesale contact details.",
      homeLink: "Korean cosmetics wholesale and order requirements",
    };
  }

  return null;
}
