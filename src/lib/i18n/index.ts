export type SupportedLocale = 'ja' | 'en';

type LegalSection = {
  id: string;
  heading: string;
  body: string;
};

export type AppDictionary = {
  common: {
    brandName: string;
    backToTop: string;
  };
  legal: {
    title: string;
    description: string;
    lastUpdatedLabel: string;
    lastUpdatedAt: string;
    sections: LegalSection[];
  };
};

export const defaultLocale: SupportedLocale = 'ja';

const dictionaries: Record<SupportedLocale, AppDictionary> = {
  ja: {
    common: {
      brandName: 'Cheers Sapporo',
      backToTop: 'ページ上部へ戻る',
    },
    legal: {
      title: '法務情報・ポリシー',
      description:
        '利用規約・プライバシーポリシーおよび取引関連ポリシーの抜粋です。正式版は最新版のPDFと照合してください。',
      lastUpdatedLabel: '最終更新日',
      lastUpdatedAt: '2025-11-10',
      sections: [
        {
          id: 'terms-of-service',
          heading: '利用規約（抜粋）',
          body:
            '本サービスは北海道札幌市における業務委託マッチングプラットフォームです。アカウント登録時には本人確認とKYC審査を完了させる必要があります。利用者は、虚偽の情報提供や第三者へのアカウント譲渡を禁止されます。',
        },
        {
          id: 'privacy',
          heading: 'プライバシーポリシー（抜粋）',
          body:
            '個人情報は、本人確認・案件マッチング・決済・不正検知の目的で収集し、FirebaseおよびStripe上のセキュアな環境で保管します。利用目的の範囲を超える第三者提供は行わず、ユーザーの明示的な同意が必要です。',
        },
        {
          id: 'financial',
          heading: '決済・返金ポリシー',
          body:
            'Stripe Connectを利用したエスクロー方式で決済を行います。案件承認前のキャンセルは全額返金とし、承認後は所定の手数料（通常20%／スターター10%）を控除します。初月割引はFunctions側で自動適用されます。',
        },
      ],
    },
  },
  en: {
    common: {
      brandName: 'Cheers Sapporo',
      backToTop: 'Back to top',
    },
    legal: {
      title: 'Legal & Policies',
      description:
        'This is a short summary of the Terms of Service, Privacy Policy, and payment rules. Please consult the latest PDF version for authoritative text.',
      lastUpdatedLabel: 'Last updated',
      lastUpdatedAt: '2025-11-10',
      sections: [
        {
          id: 'terms-of-service',
          heading: 'Terms of Service (Summary)',
          body:
            'Cheers Sapporo is a managed marketplace operating in Sapporo, Hokkaido. Users must complete identity verification and KYC review before taking part in projects. Sharing or transferring accounts is strictly prohibited.',
        },
        {
          id: 'privacy',
          heading: 'Privacy Policy (Summary)',
          body:
            'We collect personal data to power onboarding, matching, payments, and fraud detection. Data is stored securely on Firebase and Stripe, and will never be shared with third parties without explicit consent.',
        },
        {
          id: 'financial',
          heading: 'Payments & Refunds',
          body:
            'Payments run through Stripe Connect with an escrow-like flow. Cancellations before project approval receive a full refund. After approval, the standard fee (20% / 10% starter) is deducted, with introductory discounts handled in Cloud Functions.',
        },
      ],
    },
  },
};

export const getDictionary = (locale: SupportedLocale = defaultLocale): AppDictionary => {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
};
