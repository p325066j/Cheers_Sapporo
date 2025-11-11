
# Cheers Sapporo — システム設計（MVP）

作成日: 2025-09-XX / 想定: Webアプリで完結（銀行振込や一部のやり取りはオフライン許容）

---

## 1. アーキテクチャ概要

- **クライアント**: React/Next.js（SPA/SSR混在）、Tailwind CSS、認証: HTTP-only Cookie + 短期JWT
- **API/BFF**: Node.js（Fastify/Express）、REST（将来GraphQL可）
- **DB**: PostgreSQL（RDS等）
- **ストレージ**: S3互換（納品/KYC画像）
- **リアルタイム通知**: WebSocket/SSE（既読・新着）
- **メール**: SendGrid 等
- **決済**: Stripe（カード）／銀行振込（請求書PDF→手動確認）
- **スキャン**: ClamAV 等の簡易ウイルススキャン
- **インフラ**: 低コスト単一ノード→将来水平スケール
- **設定**: 環境変数（手数料率、スターター割引係数 0.85 / 初月0.80など）

```
[Browser] --HTTPS--> [Next.js] --HTTPS--> [API(BFF)]
                                   |            |
                               [S3/Storage]   [PostgreSQL]
                                   |            |
                              [SendGrid]     [Stripe]
```

---

## 2. ユースケースとフロー

### 2.1 決済フロー（Stripe）
1) 発注者が案件投稿（`is_starter` 可）  
2) 受注者応募→採用→チャット  
3) 納品→承認  
4) APIで金額計算：  
   - 通常: `payer_total = price_base`  
   - スターター: `payer_total = price_base * 0.85`（初月のみ 0.80 まで可）  
   - 手数料: `platform_fee = payer_total * (0.20 or 0.10)`  
   - 受注者受取: `payout = payer_total - platform_fee`  
5) Stripeで決済→Webhookで `payments` 更新→「Cheers!」演出  
6) レビュー（相互）

### 2.2 銀行振込
- 請求書PDF発行→発注者が入金→運営が管理画面で「入金確認」→レビューへ。

### 2.3 KYC
- 画像アップロード→管理者が目視承認→確認済バッジ付与。

---

## 3. エンドポイント（例）
- 認証: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`
- プロフィール: `GET/PUT /profiles/freelancer/me`, `GET/PUT /profiles/client/me`
- 案件: `POST /projects`, `GET /projects`, `GET /projects/:id`, `PUT /projects/:id`
- 応募: `POST /projects/:id/applications`, `PUT /applications/:id`
- チャット: `GET/POST /projects/:id/messages`
- 納品: `POST /projects/:id/deliverables`
- 決済: `POST /projects/:id/checkout`, `POST /webhooks/stripe`
- 銀行振込: `POST /projects/:id/invoice`, `PUT /payments/:id/mark-paid`
- レビュー: `POST /projects/:id/reviews`
- KYC/通報/管理: `POST /kyc`, `GET /admin/kyc`, `POST /reports`, `GET /admin/reports`

---

## 4. データモデル（ER 図はPNG参照、Mermaid定義を下に併記）

```mermaid
erDiagram
  USERS ||--o{ PROFILES_FREELANCER : has
  USERS ||--o{ PROFILES_CLIENT : has
  USERS ||--o{ APPLICATIONS : submits
  USERS ||--o{ MESSAGES : sends
  USERS ||--o{ REVIEWS : writes
  USERS ||--o{ VERIFICATIONS : submits
  USERS ||--o{ BADGES : earns

  PROJECTS ||--o{ APPLICATIONS : receives
  PROJECTS ||--o{ MESSAGES : has
  PROJECTS ||--|| PAYMENTS : has
  PROJECTS ||--o{ REVIEWS : gets

  USERS {
    uuid id PK
    text email UNIQUE
    text password_hash
    text role  // freelancer|client|admin
    jsonb verified_flags
    timestamptz created_at
  }

  PROFILES_FREELANCER {
    uuid user_id PK,FK
    text display_name
    text catch
    text intro
    int  rate_expectation
    text job
    text contact_pref
    text city
  }

  PROFILES_CLIENT {
    uuid user_id PK,FK
    text org_name
    text business_desc
    text address_city
    text tel
    text email_public
    jsonb sns
  }

  PROJECTS {
    uuid id PK
    uuid client_id FK -> USERS.id
    text title
    text description
    int  price_base
    date deadline
    bool is_starter
    text status // draft|open|hired|delivered|approved|paid|closed
    timestamptz created_at
  }

  APPLICATIONS {
    uuid id PK
    uuid project_id FK -> PROJECTS.id
    uuid freelancer_id FK -> USERS.id
    text cover
    text status // applied|rejected|accepted
    timestamptz created_at
  }

  MESSAGES {
    uuid id PK
    uuid project_id FK
    uuid sender_id FK -> USERS.id
    text body
    jsonb file_refs
    timestamptz created_at
  }

  PAYMENTS {
    uuid id PK
    uuid project_id FK -> PROJECTS.id
    int payer_total
    numeric fee_rate
    int fee_amount
    int payout_amount
    text method // stripe|bank
    text status // pending|succeeded|failed|manual_confirmed
    timestamptz created_at
  }

  REVIEWS {
    uuid id PK
    uuid project_id FK -> PROJECTS.id
    uuid from_user_id FK -> USERS.id
    uuid to_user_id FK -> USERS.id
    int rating
    text comment
    timestamptz created_at
  }

  VERIFICATIONS {
    uuid id PK
    uuid user_id FK -> USERS.id
    text type // personal|business
    text status // submitted|approved|rejected
    jsonb files
    timestamptz created_at
  }

  REPORTS {
    uuid id PK
    text target_type // project|user|message
    uuid target_id
    text reason
    text status // open|investigating|resolved
    timestamptz created_at
  }

  BADGES {
    uuid id PK
    uuid user_id FK -> USERS.id
    text type // starter_won|supporter_company
    timestamptz issued_at
  }
```

---

## 5. 画面遷移（PNG）
Mermaid版：

```mermaid
flowchart LR
  LP[LP/トップ] --> LOGIN[ログイン/登録]
  LP --> LIST[案件一覧]
  LIST --> DETAIL[案件詳細]
  DETAIL --> APPLY[応募]
  CLIENT_DASH[発注者ダッシュボード] --> POST[案件投稿]
  POST --> DETAIL
  DETAIL --> CHAT[案件チャット]
  CHAT --> DELIVER[納品]
  DELIVER --> APPROVE[承認]
  APPROVE --> PAY[支払い(Stripe/振込)]
  PAY --> REVIEW[レビュー]
  PROFILE_F[受注者プロフィール] --> PUBLIC_F[公開PF(受)]
  PROFILE_C[発注者プロフィール] --> PUBLIC_C[公開PF(発)]
  ADMIN[管理] --> KYC[KYC承認] --> BADGE[バッジ付与]
```

---

## 6. 非機能要件（MVP）
- セキュリティ: TLS、HTTP-only Cookie、CSRF対策、権限チェック、パスワードハッシュ、スキャン
- 可用性: 平日日中有人運用、障害時はステータス告知
- 監査ログ: KYC・支払・通報の状態変更を記録
- パフォーマンス: 同時接続100を目安（将来スケール前提）
- バックアップ: DB日次、S3ライフサイクル
