# Cheers Sapporo — 開発パック v1.0（Development Pack）

このパックは Cursor（codeX）での開発を前提に、**API仕様・テスト・CI/CD・環境変数**をひとまとめに提供します。

## 収録ファイル（ダウンロード）
- OpenAPI（MVP抜粋）: `cheers_sapporo_openapi_mvp.yaml`
- GitHub Actions CI: `ci_github_actions.yml`
- テスト設計書: `tests_plan_v1.md`
- Cursor/codeX 開発ガイド: `cursor_codex_guide_v1.md`
- 環境変数サンプル: `.env.example`

## 推奨ワークフロー（5手順）
1. `.env.example` を `.env.local` にコピーして値を設定  
2. `pnpm i && pnpm dev` で web/api を起動  
3. `cheers_sapporo_openapi_mvp.yaml` から型生成（openapi-typescript など）  
4. `pnpm test && pnpm e2e` で自動テスト実行  
5. `ci_github_actions.yml` を `.github/workflows/ci.yml` として配置

## 注意
- 職安法非該当のUI文言（募集は業務委託のみ）と **NGワード422** を必ず実装  
- KYC未承認は投稿/応募/決済をガード（403/ツールチップ）  
- Stripe Webhook は署名検証＋冪等キー必須

**更新日**: 2025-10-24
