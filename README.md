# Trophy Jar

小さな「できた」を、トロフィーで残そう。 / Turn small wins into trophies.

達成したことをトロフィーにして、ジャーに貯めていく Web アプリです。
https://trophy.cureseven.tokyo

## 機能

- ログインなしで試せるデモ（トップページ）
- トロフィーの登録・編集・削除、カテゴリ分け、ジャーの物理演算表示（Matter.js）
- トロフィーごとの公開 / 非公開の切り替え（新規登録はデフォルト非公開）
- 公開プロフィール（`/ユーザーID`）はログインなしで閲覧可能
- フォロー、他の人へのトロフィー贈呈、いいね（誰が押したかは持ち主だけに表示）
- 通知（フォロー中の人の公開、トロフィーが届いたとき）
- マスコットの色・表情・ジャーの形のカスタマイズ
- 日本語 / English
- メールアドレスまたはユーザーIDでのログイン、アカウント削除

## 技術スタック

- Next.js 16（App Router）/ React 19 / TypeScript
- Tailwind CSS 4
- Auth.js v5（Credentials）
- Prisma 7 + PostgreSQL
- next-intl、framer-motion、Matter.js、Zod

## セットアップ

Node.js 20.9 以上と、PostgreSQL（Supabase や Neon など）が必要です。

```bash
npm install
cp .env.example .env   # 値を埋める
npx prisma generate
npx prisma migrate deploy
npm run dev
```

http://localhost:3000 を開きます。

### 環境変数

| 変数 | 内容 |
| --- | --- |
| `DATABASE_URL` | アプリの通常クエリ用の接続文字列（プーラー経由） |
| `DIRECT_URL` | `prisma migrate` 用の直接接続の接続文字列 |
| `AUTH_SECRET` | セッション署名用。`openssl rand -base64 32` などで生成 |
| `NEXT_PUBLIC_GA_ID` | 任意。GA4 の計測ID（本番のみ設定） |

### スクリプト

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー |
| `npm run build` | `prisma generate` 後に本番ビルド |
| `npm run start` | 本番サーバー |
| `npm run lint` | ESLint |

## コントリビュート

Issue や PR は歓迎です。マージするかどうかはオーナーが判断します。

## ライセンス

[MIT](LICENSE)
