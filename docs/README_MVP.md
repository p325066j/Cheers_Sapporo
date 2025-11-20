# Cheers Sapporo MVP セットアップメモ

## 初期ディレクトリ構成案
```
Cheers_Sapporo/
├── src/
│   ├── app/                    # Next.js App Router（RSC優先）
│   │   ├── (public)/           # 認証不要ページ（例: legal）
│   │   ├── (auth)/             # 認証フロー（verifyなど）
│   │   ├── (dashboard)/        # 認証＋KYC後のメインUI
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                 # 汎用UI（Button, Dialog等）
│   │   └── features/           # ドメイン固有コンポーネント
│   ├── hooks/                  # 再利用可能なカスタムフック
│   ├── lib/
│   │   ├── api/                # APIクライアント層（zodバリデーション）
│   │   ├── auth/               # Auth/KYCロジック
│   │   ├── firebase/           # Firebase初期化・エミュレータ設定
│   │   ├── i18n/               # 国際化辞書とヘルパー
│   │   ├── logger/             # Sentry/構造化ログ
│   │   └── validation/         # 共通バリデーションスキーマ
│   ├── styles/                 # TailwindやグローバルCSS
│   └── types/                  # ドメイン型、APIレスポンス型
├── functions/
│   ├── src/                    # Cloud Functions（Node 20）
│   ├── package.json
│   ├── tsconfig.json
│   └── .eslintrc.cjs
├── tests/
│   ├── unit/                   # Vitest (src配下と1:1)
│   └── e2e/                    # Playwrightシナリオ
├── __tests__/rules/            # Firebase Emulator向けセキュリティテスト
├── docs/                       # 要件/ADR/受入基準
├── public/
│   └── locales/                # i18n JSON（クライアント用）
├── firebase.json               # Firebase Hosting/Emulator設定
├── firestore.rules             # Firestoreセキュリティルール
├── storage.rules               # Storageセキュリティルール
├── .env.local.example          # 環境変数テンプレート
└── pnpm-workspace.yaml         # Next.js + Functions Monorepo化予定
```

## 今回作成する成果物
- Firebase設定ファイル一式（`firebase.json` / `firestore.rules` / `storage.rules` / `functions/package.json`）
- `.env.local.example`
- i18nスケルトン（`src/lib/i18n/index.ts`）
- 法務ページ最小実装（`src/app/(public)/legal/page.tsx`）
- Firestoreルール用のVitest（`__tests__/rules/firestore.spec.ts`）

以降のフェーズでは、この構成に従い Auth/KYC → 案件/応募/チャット → 決済/返金 を段階的に実装します。

## ローカルテストの注意
- `pnpm test:unit` は Firestore/Storage Emulator を自動起動するため、Java 11+ が必要です。
- Java がシステムに無い場合は、任意のJDKをダウンロードして `JAVA_HOME` を設定し、`$env:Path="$env:JAVA_HOME\\bin;$env:Path"` を実行した上でテストコマンドを叩いてください。
