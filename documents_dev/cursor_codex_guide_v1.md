# Cursor / codeX 開発ガイド v1.0

本ガイドは **Cursor（codeX）** を用いて Cheers Sapporo を一人開発・運用するための実践メモです。

## 1) プロジェクト構成（推奨）
```
/apps
  /web        # Next.js (App Router) - フロント
  /api        # Fastify/Express - BFF
/packages
  /ui         # 共通UI (shadcn, tailwind)
  /config     # eslint, tsconfig, prettier
/tests
  /e2e        # Playwright
  /unit       # Vitest
/docs         # 仕様・運用文書
```

## 2) Cursorのエージェント設定（Agents.md 抜粋）
- 目的: 「MVPのフロント/バックを型安全に実装し、チェックリストを自動テスト化」
- 制約: 「職安法非該当」「KYC未承認は金銭NG」「NGワード422」

### 推奨プロンプト（要約）
- *Architect*: 「OpenAPI `cheers_sapporo_openapi_mvp.yaml` を参照し、`apps/api` のルータと型を自動生成」
- *Frontend*: 「`/projects` 一覧/詳細/応募フォームを作成。NGワードヒントをUI表示」
- *QA*: 「`/tests/e2e` にKYC/決済/返金のE2Eを追加。Stripeはモック」

## 3) よく使うコマンド
```bash
pnpm i
pnpm dev           # web と api を並行起動（turbo推奨）
pnpm lint && pnpm typecheck
pnpm test          # Vitest
pnpm e2e           # Playwright headed
pnpm e2e:ci        # Playwright headless
```

## 4) スキャフォールド（サンプル）
- Next.js ページ: `apps/web/app/projects/page.tsx`
- API ルータ: `apps/api/src/routes/projects.ts`
- 共通型: `packages/config/src/types.ts` （OpenAPI から生成）

## 5) セキュリティ・実装メモ
- CookieはHTTP-only、`SameSite=Lax`。CSRFトークンはフォーム送信に付与。
- パスワードは Argon2id。メール確認前は投稿/応募/決済不可。
- S3署名URLの寿命は短く（例: 5分）。
- Stripe Webhookは **署名検証＋冪等キー**。手動 `mark-paid` も用意。
- 監査ログは状態遷移単位で記録（KYC/支払/通報）。

## 6) テスト観点（カーソル自動補完用）
- NGワード→422、必須欠落→422、KYC未承認決済→403
- 投稿→応募→納品→承認→分配（正常系）
- 投稿→応募→キャンセル→返金（例外系）
- 通報→一時非公開→審査→復旧/削除

## 7) 役立つスニペット（貼り付け用）
**Zod スキーマ（ProjectCreate）**
```ts
import { z } from "zod";
export const ProjectCreate = z.object({
  title: z.string().min(5),
  description: z.string().min(20),
  price_base: z.number().int().min(1000),
  deadline: z.string(), // ISO date
  is_starter: z.boolean().optional()
});
```

**Fastify 422ユーティリティ**
```ts
export const reject422 = (reply, message="Validation error") =>
  reply.code(422).send({ error: "unprocessable_entity", message });
```

**Playwright 認証ヘルパ**
```ts
export async function loginAs(page, role: "client"|"freelancer") {
  await page.goto("/login");
  // テスト用のモックログインボタンを押す想定
  await page.click(`[data-test=login-${role}]`);
}
```

## 8) .env 管理
- `.env.local` はローカル専用。PR には含めない。
- 共有は 1Password で。CI は GitHub Secrets を使用。

-- EOF --
