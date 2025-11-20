# Cheers Sapporo MVP Status (2025-11-20)

## Overview
- **Purpose**: SaaSマーケットプレイス (Next.js + Firebase + Stripe)
- **スタック**: Next.js（App Router）＋ Firebase（Auth / Firestore / Storage / Functions / Hosting / Emulator Suite）＋ Stripe（Connect, Webhooks）
- **リージョン**: `asia-northeast1`（Cloud Functions/Run/Firestore/Storage）
- **Reference Docs**
  - `documents/wireframes_v1.1.md` … ランディング/ダッシュボード/案件/応募/チャット/プロフィール等
  - `documents/cheers_sapporo_screen_flow.png` … 全画面遷移フロー
  - `docs/adr/phase2-projects.md` … Phase2のデータモデル/権限方針

## Recent Progress
- Phase1 (Auth/KYC) 完了: Google/LINE/Email+Password、`/verify` Route Handler、`/onboarding` UI、`/app/reviewer` 審査ダッシュボード、Storageスキャン（stub）まで整備。
- Phase2準備: `projects/applications/threads` の型・ADR、`src/lib/api` スケルトン、Firestore Rules & Vitest テストを追加。
- 環境: `.env.local` を `NEXT_PUBLIC_APP_ENV=local` に戻し、Auth/Firestore/Storage/Functions エミュレータで開発継続。`/verify` では emulator 用フォールバックを実装。

## Next Actions
1. Firestore本番利用は Billing + DB作成が必須のため、当面エミュレータで開発。
2. Phase2 UI（トップ/ダッシュボード/案件/応募/チャット）を wireframes v1.1 に合わせて実装。
3. 投稿フォーム/NGワード/応募管理/通報フローを詳細に沿って実装し、Playwright E2E で検証。

---

## 開発タスクボード（Phase 別）

### Phase 0：法務・文言整備

- [ ] `/content/legal/terms.md` 最終原稿反映（公開版）
- [ ] `/content/legal/privacy.md` 最終原稿反映（公開版）
- [ ] `/content/legal/tokusho.md` 最終原稿反映（公開版）
- [ ] フッター導線実装：`app/(public)/legal/page.tsx` から各文書へリンク
- [ ] **NGワード辞書** 初期投入：Firestore `config/blocked_terms`（key: term, severity）
- [ ] クライアント側 NG ガード：`lib/compliance/blockedTerms.ts`（Firestoreキャッシュ）
- [ ] サーバー側 NG ガード：`functions/src/validators/blockedTerms.ts`（投稿/更新前に検査）
- [ ] 常時表示注意文/i18n キー定義：`/content/i18n/ja.json`（警告・空状態・CTA）

---

### Phase 1：認証・KYC ✅

**Auth（Google / LINE / Emailリンク）**
- [x] Firebase Auth 有効化：Google / **OIDC(Line Login)** / Email Link（Passwordless）
- [x] LINE OIDC 設定：Firebase Console > Authentication > Sign-in method > OIDC（Client ID/Secret, Issuer）
- [x] メールリンク認証ページ：`app/verify/page.tsx`（oobCode で完了処理）
- [x] セッション実装：`firebase/auth` + `next/headers`（SSRでIDトークン検証）
- [x] Admin SDK 初期化：`functions/src/admin.ts`（App Check も後段で導入）

**KYC（提出～審査）**
- [x] Firestore コレクション設計：`profiles/{uid}`、`kyc_submissions/{uid}/{submissionId}`
- [x] KYC 画面：`app/(app)/settings/kyc/page.tsx`（フォーム + 進捗表示）
- [x] Storage 直アップロード：`/kyc/{uid}/{submissionId}/...`（`contentType`とサイズ検査）
- [x] Storage ルール：`storage.rules`（拡張子・MIME・サイズ上限 20MB）
- [x] **スキャン処理**：`functions/src/kyc/scan.ts`（onFinalize で Cloud Run/ClamAV 呼び出し or プレースホルダ）
- [x] 差戻し UI：`components/kyc/KycStatusCard.tsx`（理由表示・再提出導線）
- [x] 未承認ガード：`middleware.ts`（保護ルートで `/verify` へ）
- [x] `/app/reviewer` KYC審査UI（統計・提出一覧・承認/却下）

**Exit**: 新規登録→KYC提出→審査承認 ハッピーパスが emulator で完走

---

### Phase 2：案件・応募 🚧

**データ構造（Firestore）**
- [x] `projects/{projectId}`：title, budget, deadline, description, ownerUid, status
- [x] `applications/{projectId}/{uid}`：cover, attachments, status(pending/accepted)
- [x] `threads/{threadId}` + `threads/{threadId}/messages/{msgId}`：チャット
- [x] 型定義 & ADR (`projects`, `applications`, `threads`)
- [x] APIスケルトン + Firestore Rules ベース (`src/lib/api/**`, `firestore.rules`)

**UI/ロジック**
- [ ] **Top/Dashboard UI**（Landing, Sidebar, カード）→ `wireframes_v1.1.md`
- [ ] **プロフィール補強**（スキル/実績/SNS/公開設定）
- [ ] 案件投稿フォーム：`app/(app)/projects/new/page.tsx`（4項目 + バリデーション）
- [ ] NGワード即時検出：`useBlockedTerms()` フック（Firestoreキャッシュ）
- [ ] 一覧：`app/(app)/projects/page.tsx`（クエリ：公開/未通報/締切）
- [ ] 詳細：`app/(app)/projects/[id]/page.tsx`（権限・応募導線）
- [ ] 応募 API：`functions/src/apply/onApply.ts`（Callable で作成・重複防止）
- [ ] チャット送受信：`components/chat/ChatPanel.tsx`（messages サブコレ）
- [ ] 添付アップロード：`/chats/{threadId}/{msgId}/...` Storage + 20MB 上限
- [ ] 通報ボタン：`components/common/ReportButton.tsx` → `reports/{doc}` へ作成
- [ ] 通報トリガー：`functions/src/moderation/onReport.ts`（該当プロジェクトを一時非公開フラグ）

**セキュリティルール**
- [x] `firestore.rules`：projects/applications/threads に role/ownership を定義
- [ ] `rules` の E2E テスト：`rules/__tests__/firestore.spec.ts`（Emulator Suite）

**Exit**: 案件投稿～応募～チャットのハッピーパスを emulator + Playwright で検証し、UIが wireframes と一致。

---

### Phase 3：決済・返金（Stripe × Firebase） 🔜

**設計**
- [ ] Stripe Connect アカウント連携：`functions/src/stripe/connect.ts`（starter/normal フラグ）
- [ ] 手数料ロジック：`lib/billing/fees.ts`（通常20%/スターター10%/初月割引/小数切り捨て）
- [ ] 取引モデル：Firestore `payments/{paymentId}`（projectId, buyerUid, sellerUid, amounts, status）

**フロー/実装**
- [ ] Checkout/PaymentIntent 作成：`functions/src/stripe/createIntent.ts`（escrow想定）
- [ ] 承認時分配：`functions/src/stripe/releaseEscrow.ts`（Connect transfer）
- [ ] 返金（承認前のみ）：`functions/src/stripe/refund.ts`（UI フラグによる分岐）
- [ ] Webhooks：`functions/src/stripe/webhooks.ts`（idempotency + 署名検証）
- [ ] 銀行振込モード：請求書PDF（Cloud Run で `puppeteer` 生成）保存先 `invoices/{id}.pdf`
- [ ] 決済履歴 UI：`app/(app)/dashboard/payments/page.tsx`

**セキュリティ/設定**
- [ ] Functions 環境変数：`firebase functions:config:set stripe.secret=...`
- [ ] App Check（ブラウザ）導入：`lib/firebase/appCheck.ts`

**Exit**: 案件完了→承認→分配→返金を Stripe テスト環境で通し、Webhook + Rules テスト完備

---

### Phase 4：レビュー・通知

- [ ] レビュー投稿：`app/(app)/reviews/new/[projectId]/page.tsx`
- [ ] Firestore `reviews/{projectId}/{reviewId}`（score(1–5), comment, raterUid）
- [ ] バッジ付与：`functions/src/reputation/onProjectCompleted.ts`（条件：初回完了 + 平均4.0以上）
- [ ] 通知（リアルタイム）：`notifications/{uid}/{notifId}` + クライアント購読
- [ ] 既読管理：`PATCH notifications.readAt`
- [ ] メール通知：`functions/src/notify/sendEmail.ts`（応募完了/承認/KYC更新）
- [ ] LINE メッセージ通知（任意）：`functions/src/notify/lineNotify.ts`（アクセストークン保持注意）

---

### Phase 5：管理・運用

- [ ] 管理ログイン：`app/(admin)/login/page.tsx`（role: admin）
- [ ] RBAC：`claims.role`（Admin SDK でカスタムクレーム付与）
- [ ] KYC 審査パネル：`app/(admin)/kyc/page.tsx`（承認・差戻・削除）
- [ ] 通報管理：`app/(admin)/reports/page.tsx`（非公開→復旧/削除）
- [ ] 支払・返金管理：`app/(admin)/payments/page.tsx`（CSV エクスポート）
- [ ] 監査ログ：`audit_logs/{doc}`（functions で書込）/ 閲覧UI `app/(admin)/audit/page.tsx`
- [ ] ログ保持 90 日のガイドライン／自動削除バッチ：`functions/src/cron/cleanup.ts`（Scheduled）

---

### Phase 6：ブランド・コピー

- [ ] Sapporo Harmony 配色・ロゴ：`styles/theme.css` `components/Brand/Logo.tsx`
- [ ] 固定文言/i18n：`/content/i18n/ja.json`（Hero/CTA/警告/空状態）
- [ ] 404/500/保守：`app/(public)/errors/*.tsx`（共通レイアウト）
- [ ] アクセシビリティ確認（見出し階層/コントラスト/フォーカスリング）

---

### Phase 7：非機能・インフラ

**プロジェクト/環境**
- [ ] Firebase プロジェクト作成（prod/stg 各1）
- [ ] Firestore（ネイティブ）・Storage・Functions（Node 20）・Hosting を有効化
- [ ] `.env.local.example` 整備（NEXT_PUBLIC_* は App Check と整合）

**エミュレータ/テスト**
- [ ] Emulator Suite 設定：`firebase.json`（auth/firestore/storage/functions）
- [ ] CI で Emulator テスト：`__tests__/*.spec.ts`（Rules/Functions）
- [ ] Lint/型：`pnpm lint` `pnpm typecheck`（CI 必須）

**デプロイ/監視**
- [ ] GitHub Actions：`/.github/workflows/firebase.yml`（build → deploy）
- [ ] Hosting チャネル：`preview` と `live` 運用
- [ ] Crashlytics（Web）/ Performance Monitoring（任意）
- [ ] Sentry or Cloud Logging 連携

---

### ✅ リリース前チェックリスト

- [ ] 認証：Google / LINE OIDC / Email Link で新規登録～再ログインOK
- [ ] KYC：提出→スキャン→承認/差戻し→再提出フローOK（未承認ガード動作）
- [ ] 案件：投稿4項目・NGワード検出・一覧/詳細/応募/チャットOK
- [ ] 決済：支払い→承認→分配、承認前キャンセル→全額返金OK（履歴反映）
- [ ] 通報：公開→通報→一時非公開→復旧/削除OK
- [ ] レビュー/バッジ：条件満たすと付与、通知・既読OK
- [ ] ルール：`firestore.rules` / `storage.rules` の自動テスト緑
- [ ] 法務：規約/プライポリ/特商法公開、フッター導線OK
- [ ] 監視：エラー追跡・ログ確認・アラート設定
- [ ] CI/CD：プレビューURL生成・本番デプロイ成功
