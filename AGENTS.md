# AGENTS.md

このドキュメントは、プロジェクト **Count My Chars**（`/Users/vege/projects/count-my-chars`）における AI エージェント向けの運用・開発ルールを定義します。今後の調査・実装・検証・Git 操作はすべて本ルールに従って進めてください。

---

## 1. プロジェクト概要

### アプリの目的
**Count My Chars** は、主要 SNS の文字数ルールに準拠したリアルタイム文字数カウントおよびスレッド自動分割を行うクライアント完結型の Web アプリです。

- 対象 SNS 切り替え（Instagram / Instagram Reels / X (旧Twitter) / Threads / note）
- 通常文字数カウントおよび X 換算カウント（半角 0.5 / 全角 1）、ハッシュタグ数（上限30）チェック、note 読了目安時間算出
- X / Threads 向けのスレッド自動分割プレビュー（改行・句点優先分割＋連番 `(n/total)` 付与）と、非分割 SNS 向けの超過文字ハイライト表示
- ローカルの `.txt` / `.md` ファイル読み込み機能（バックエンドなし）

### 使用技術
- **フロントエンド**: React (`^19.2.8`) + TypeScript (`~6.0.2`)
- **ビルド / 開発サーバー**: Vite (`^8.2.2`)
- **スタイリング**: Tailwind CSS (`^3.4.19`) + PostCSS / Autoprefixer
- **Lint**: Oxlint (`^1.79.0`)
- **パッケージ管理**: npm（`package-lock.json`）
- **デプロイ**: GitHub（`main` ブランチ）連携による自動デプロイ

### 主要ファイルの役割
| パス | 役割 |
| --- | --- |
| `index.html` | アプリの HTML エントリポイントおよびタイトル・アイコン設定 |
| `src/main.tsx` | React アプリのマウント処理 |
| `src/App.tsx` | SNS 設定定義、X 換算・スマート分割ロジック、ファイル読み込み、画面 UI 全体 |
| `src/index.css` / `src/App.css` | Tailwind CSS 読み込みおよびスタイル定義 |
| `public/logo.svg` / `public/favicon.svg` / `public/apple-touch-icon.png` | ロゴ・ファビコン・アイコン画像 |
| `package.json` | スクリプト（`dev` / `build` / `lint` / `preview`）および依存パッケージ定義 |
| `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` | TypeScript のコンパイル・厳格な型チェック設定 |
| `tailwind.config.js` / `postcss.config.js` / `vite.config.ts` / `.oxlintrc.json` | Tailwind / PostCSS / Vite / Oxlint の各設定ファイル |

> ※ `src/assets/` 配下の画像ファイルは Vite テンプレート由来の未使用ファイルです。明示的な指示がない限り削除・変更しないでください。

---

## 2. 変更範囲の制限

- **指示された箇所のみを最小限に修正すること。**
- 無関係なファイルのリファクタリング、コード整形、未使用ファイルの削除、デザイン・レイアウト・文言の勝手な変更は行わないこと。
- 仕様や要件に曖昧な点がある場合は、推測で広げずにユーザーへ確認してから着手すること。

---

## 3. 機密情報の保護

- `.env`、`.env.*` などの環境変数ファイルや、API キー・トークン・パスワード等の認証情報は**絶対に読み取り・出力・編集・コミットしないこと**。
- コードやログ、コミットメッセージに機密情報を含めないこと。
- 認証情報や環境変数の確認・設定が必要な場合は、直接参照せずユーザーへ手順を案内すること。

---

## 4. 事前確認とビルド検証

- コードを修正した後は、**必ずビルドおよび型チェックを実行し、エラーがゼロであることを確認すること**。
  - 標準ビルド・型チェック: `npm run build`（`tsc -b && vite build` を実行）
  - Lint チェック: `npm run lint`（`oxlint` を実行）
- `tsconfig.app.json` で有効化されている厳格なチェック（`noUnusedLocals`、`noUnusedParameters`、`erasableSyntaxOnly`、`noFallthroughCasesInSwitch` 等）を通過させること。
- 検証結果（実行したコマンドと成否）は必ずユーザーへ報告すること。

---

## 5. Git・デプロイの安全制限

- **`git push`（自動デプロイを引き起こす操作）**、および **`--force` / `--force-with-lease` による履歴の強制書き換え・`git reset --hard` などの破壊的 Git 操作**は、独断で実行しないこと。
- これらの操作を行う前には、**必ず変更差分と影響範囲を日本語でわかりやすく報告し、ユーザーから明示的な許可を得てから実行すること**。
- コミット前に `git status` や `git diff` を確認し、意図しないファイルや機密情報が含まれていないことを確認すること。

---

## 6. コミュニケーション

- ユーザーとのやり取り、作業計画、変更内容の解説、検証結果の報告は**すべて日本語で簡潔に行うこと**。
- 専門用語や変更点の説明は要点を整理し、ユーザーが判断・承認しやすい形で提示すること。
