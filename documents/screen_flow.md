```mermaid
flowchart TD
    %% LP → ログイン/登録 → OAuth/Email → ダッシュボード
    LP[トップページ/LP] --> Login[ログイン/登録]
    Login -->|Google| GoogleAuth[Google OAuth 認可]
    Login -->|LINE| LineAuth[LINE OAuth 認可(PKCE)]
    Login -->|Email/Password| EmailAuth[メール/パスワード認証]
    
    GoogleAuth --> CallbackG[Callback /auth/callback/google]
    LineAuth --> CallbackL[Callback /auth/callback/line]
    EmailAuth --> Session[セッション発行]
    CallbackG --> Session
    CallbackL --> Session

    %% メール確認とKYCゲート
    Session -->|メール未確認| Verify[メール確認モーダル/再送]
    Session -->|メール確認済| Dashboard[ダッシュボード]
    Verify --> Dashboard
    Dashboard -->|KYC未承認| KycFlow[KYC 提出/審査/承認]

    %% 発注者フロー
    Dashboard --> PostJob[案件投稿(4項目入力)]
    PostJob --> JobConfirm[確認画面]
    JobConfirm --> JobComplete[投稿完了/応援バッジDL]

    %% 一覧→詳細→応募
    LP --> JobsList[スターター案件一覧]
    JobsList --> JobDetail[案件詳細]
    JobDetail -->|応募| Apply[応募フォーム]

    %% 応募後の管理
    Dashboard --> MyJobs[案件管理(進行中/完了)]
    MyJobs --> Chat[案件専用チャット]
    Chat --> Deliver[納品物提出]
    Deliver --> Approve[承認]
    Approve -->|Stripe| PayStripe[支払い(Stripe)]
    Approve -->|銀行振込| PayBank[請求書発行/手動確認]
    PayStripe --> Review[レビュー入力]
    PayBank --> Review
    Review --> Dashboard
```