# テスト設計書 v1.0（E2E / Unit 概要）

## 1. テストピラミッド
- Unit: 型・バリデーション（Vitest）
- Integration: ルータ＋DB（Vitest + Testcontainers）
- E2E: UI＋API＋Stripeモック（Playwright）

## 2. 主要シナリオ（E2E）
1) 正常系: 投稿→応募→納品→承認→Stripe分配
2) 例外系: 投稿→応募→キャンセル→返金
3) 規制系: NGワード投稿→422、KYC未承認決済→403
4) 通報系: 通報→一時非公開→審査→復旧/削除

## 3. データフィクスチャ（例）
- users: client_a, freelancer_b
- projects: starter_lp_header_design
- payments: pending->succeeded / cancelled

## 4. 実行
```bash
pnpm test
pnpm e2e
pnpm e2e:ci
```
