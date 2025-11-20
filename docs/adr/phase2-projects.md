# ADR: Phase 2 (Projects / Applications / Threads)

## Status
Accepted - 2025-11-20

## Context
- Phase2 では案件投稿→応募→チャットの一連のフローが必要。
- Phase1で整備したプロフィール/KYCデータを活用し、投稿内容や応募者情報を安全に管理する必要がある。
- Firestore を主なストアとし、FunctionsでバリデーションやCallableを実装する。

## Decision
1. **プロジェクト (`projects`)**
   - ドキュメント構造は `Project` 型（`src/types/projects.ts`）に準じる。
   - 主要フィールド: `title`, `description`, `requirements`, `budget`, `status`, `tags`, `applicationsCount`, `hiresCount`.
   - 投稿フォームは NG ワード辞書によるプリチェック（Firestore キャッシュ＋Functions）を通してから `status: published` へ。
   - Rules: `ownerId` のみ書き換え可能。公開時に `status` を更新するには KYC approved かつ profile 完了済みのユーザーのみ許可。

2. **応募 (`applications`)**
   - `applications` コレクションに `Application` 型で保存。`coverLetter` と添付は Storage 経由。
   - callable `applyToProject()` で重複応募を防ぎ、`projects` の `applicationsCount` を Atomic increment。
   - 応募ステータス変更（`accepted` / `declined` / `withdrawn`）は project owner と applicant に限定。

3. **チャット (`threads` / `messages`)**
   - `threads` コレクションに participants / projectId を保持。各 thread に `messages` サブコレクション。
   - メッセージ実体は `Message` 型。添付は Storage `threads/{threadId}` 以下に保存、20MB以下制限。
   - 通報や flagging 用に `flagged` フィールド、Functionsでレート制限＋NGワードチェックを実装。

4. **UI**
   - `app/(dashboard)/projects` で案件一覧/詳細、`/applications` で応募一覧、`/threads/[id]` でチャット画面（RSC+クライアント）。
   - ブランドガイドラインに沿い、ターコイズ・ソフトグリーンを強調色に使用。

## Consequences
- 型定義 (`src/types/*.ts`) によって API/Rules/テストが共通の契約を参照できる。
- Firestore Rules と Functions を併用するため、`__tests__/rules` に Phase2 向けテストを追加する必要がある。
- NGワード辞書やレート制限のため Functions 側に追加コストが発生するが、不正対策とユーザー保護を優先する。
