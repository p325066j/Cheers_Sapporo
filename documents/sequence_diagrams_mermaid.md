# Cheers Sapporo — シーケンス図（Mermaid, v1.1）

## OAuthログイン（Google/LINE）
```mermaid
sequenceDiagram
  participant U as ユーザー(ブラウザ)
  participant N as Next.js/Auth.js
  participant OP as OAuthプロバイダ(Google/LINE)
  participant A as API/BFF
  participant D as DB

  U->>N: 1. 「Googleでログイン」/「LINEでログイン」クリック
  N-->>OP: 2. 認可リクエスト (OIDC/PKCE)
  OP-->>N: 3. 認可コード返却
  N-->>OP: 4. トークン交換（IDトークン/アクセストークン）
  OP-->>N: 5. ユーザープロフィール（sub/email/name/picture）
  N->>A: 6. ユーザープロフィール送信（セッション作成要求）
  A->>D: 7. oauth_accounts 照合（provider+provider_account_id）
  alt 既存ユーザー一致
    D-->>A: 8a. user_id 取得
  else メール一致（LINEは未提供の可能性）
    A->>D: 8b. users.email 照合→user_id取得 or メール登録待ち
  else 新規
    A->>D: 8c. users 作成→ oauth_accounts 作成
  end
  A->>D: 9. sessions 作成（有効期限/UA/IP）
  A-->>N: 10. セッションCookie 返却
  N-->>U: 11. ダッシュボードへ遷移（未検証/未KYCはガード）
```

## Stripe決済
```mermaid
sequenceDiagram
  participant C as 発注者(ブラウザ)
  participant A as API/BFF
  participant S as Stripe
  participant D as DB
  participant F as 受注者

  C->>A: 1. 承認→支払リクエスト
  A->>D: 2. 金額計算（0.85/0.80, 0.10/0.20）
  A->>S: 3. PaymentIntent作成
  S-->>A: 4. clientSecret
  A-->>C: 5. clientSecret返却
  C->>S: 6. カード決済
  S-->>A: 7. Webhook（成功/失敗）
  A->>D: 8. payments更新
  A-->>C: 9. 完了レスポンス
  A-->>F: 10. 入金予定通知（メール）
```

## 銀行振込
```mermaid
sequenceDiagram
  participant C as 発注者
  participant A as API/BFF
  participant D as DB
  participant M as 管理
  participant F as 受注者

  C->>A: 1. 振込選択→請求書発行
  A->>D: 2. payments pending作成
  A-->>C: 3. 請求書PDF返却
  C->>M: 4. 入金（オフライン）連絡
  M->>A: 5. mark-paid
  A->>D: 6. manual_confirmed 更新
  A-->>F: 7. 入金予定通知
```

## KYC
```mermaid
sequenceDiagram
  participant U as ユーザー
  participant A as API/BFF
  participant S as ストレージ
  participant M as 管理

  U->>A: 1. 画像メタ送信
  A->>S: 2. 署名URL発行
  A-->>U: 3. 署名URL返却
  U->>S: 4. 画像アップロード
  U->>A: 5. KYC提出
  A-->>M: 6. レビュー依頼
  M->>A: 7. 承認/却下
  A-->>U: 8. 結果通知＋バッジ付与
```
