# UberEats Clone - フードデリバリーアプリ

TypeScript、Next.js、Express で構築された本格的なフードデリバリープラットフォーム

## 📚 API ドキュメント (Swagger)

バックエンド起動後、以下の URL で Swagger UI にアクセスできます：

- **Swagger UI**: http://localhost:5000/api/docs
- **OpenAPI JSON**: http://localhost:5000/api/docs.json

## 🐳 Docker で起動（バックエンド）

```bash
cd backend
docker compose up -d --build
```

これで以下が起動します：

- **バックエンド API**: http://localhost:5000/api
- **Swagger UI**: http://localhost:5000/api/docs

### Docker コマンド

```bash
# ビルドして起動
docker-compose up -d --build

# ログを表示
docker-compose logs -f

# 停止
docker-compose down

# ボリュームも含めて完全削除
docker-compose down -v

# コンテナの状態確認
docker-compose ps
```

### フロントエンド（ローカル）

```bash
cd frontend
npm install
npm run dev
```

フロントエンドは http://localhost:3000 でアクセス

## 主な機能

### 🍽️ お客様向け機能

- レストラン検索とフィルタリング
- メニュー閲覧と注文
- カート管理
- 注文追跡
- 配達状況のリアルタイム更新

### 🏪 レストラン向け機能

- 注文管理ダッシュボード
- 注文ステータスの更新
- メニュー管理（CRUD 操作）
- リアルタイム注文通知

### 🚗 配達員向け機能

- 利用可能な配達リスト
- 配達の受け取り
- 配達先情報の確認
- 配達完了処理

## 技術スタック

### バックエンド

- **Node.js** + **Express** (TypeScript)
- **SQLite** データベース
- **JWT** 認証
- **bcryptjs** パスワードハッシュ化
- RESTful API 設計

### フロントエンド

- **Next.js 14** (TypeScript)
- **React 18**
- **Tailwind CSS** スタイリング
- **Zustand** 状態管理
- **Axios** HTTP 通信
- **React Icons**

## プロジェクト構造

```
lh_uber/
├── backend/               # Expressバックエンド
│   ├── src/
│   │   ├── database.ts   # データベース設定とシード
│   │   ├── server.ts     # サーバーエントリーポイント
│   │   ├── types/        # TypeScript型定義
│   │   ├── middleware/   # 認証ミドルウェア
│   │   └── routes/       # APIルート
│   │       ├── auth.ts   # 認証API
│   │       ├── restaurants.ts
│   │       ├── menu.ts
│   │       └── orders.ts
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/             # Next.jsフロントエンド
    ├── app/             # Next.js App Router
    │   ├── page.tsx     # ホームページ
    │   ├── login/       # ログインページ
    │   ├── register/    # 登録ページ
    │   ├── restaurant/  # レストラン詳細
    │   ├── cart/        # カートページ
    │   ├── checkout/    # チェックアウト
    │   ├── orders/      # 注文履歴・詳細
    │   └── [role]/dashboard/ # 管理画面
    ├── components/      # 再利用可能なコンポーネント
    ├── lib/            # ユーティリティとAPI
    │   ├── api.ts      # API通信
    │   ├── store.ts    # Zustand状態管理
    │   └── types.ts    # TypeScript型定義
    ├── package.json
    └── tsconfig.json
```

## セットアップ

### 必要条件

- Node.js 18 以上
- npm または yarn
- Docker（オプション）

### 方法 1: Docker で起動（推奨）

```bash
# プロジェクトルートで
docker-compose up -d --build

# ログを確認
docker-compose logs -f
```

### 方法 2: ローカルで起動

1. **バックエンドのセットアップ**

```bash
cd backend
npm install
npm run dev
```

バックエンドは `http://localhost:5000` で起動します

2. **フロントエンドのセットアップ**

```bash
cd frontend
npm install
npm run dev
```

フロントエンドは `http://localhost:3000` で起動します

### アクセス先

| サービス         | URL                                 |
| ---------------- | ----------------------------------- |
| フロントエンド   | http://localhost:3000               |
| バックエンド API | http://localhost:5000/api           |
| Swagger UI       | http://localhost:5000/api/docs      |
| OpenAPI JSON     | http://localhost:5000/api/docs.json |

## API エンドポイント

📖 **詳細な API 仕様は Swagger UI で確認できます**: http://localhost:5000/api/docs

### 認証

| メソッド | エンドポイント       | 説明         |
| -------- | -------------------- | ------------ |
| POST     | `/api/auth/register` | ユーザー登録 |
| POST     | `/api/auth/login`    | ログイン     |

### レストラン

| メソッド | エンドポイント                    | 説明               | 認証          |
| -------- | --------------------------------- | ------------------ | ------------- |
| GET      | `/api/restaurants`                | レストラン一覧取得 | -             |
| GET      | `/api/restaurants/:id`            | レストラン詳細     | -             |
| GET      | `/api/restaurants/:id/menu`       | メニュー取得       | -             |
| GET      | `/api/restaurants/api/categories` | カテゴリー一覧     | -             |
| POST     | `/api/restaurants`                | レストラン作成     | 🔐 Restaurant |
| PUT      | `/api/restaurants/:id`            | レストラン更新     | 🔐 Restaurant |

### メニュー

| メソッド | エンドポイント  | 説明                 | 認証          |
| -------- | --------------- | -------------------- | ------------- |
| GET      | `/api/menu/:id` | メニューアイテム詳細 | -             |
| POST     | `/api/menu`     | メニュー作成         | 🔐 Restaurant |
| PUT      | `/api/menu/:id` | メニュー更新         | 🔐 Restaurant |
| DELETE   | `/api/menu/:id` | メニュー削除         | 🔐 Restaurant |

### 注文

| メソッド | エンドポイント                     | 説明           | 認証          |
| -------- | ---------------------------------- | -------------- | ------------- |
| POST     | `/api/orders`                      | 注文作成       | 🔐 Customer   |
| GET      | `/api/orders/my-orders`            | 注文履歴       | 🔐 Customer   |
| GET      | `/api/orders/:id`                  | 注文詳細       | 🔐 All        |
| PATCH    | `/api/orders/:id/status`           | ステータス更新 | 🔐 All        |
| GET      | `/api/orders/restaurant/orders`    | 店舗の注文一覧 | 🔐 Restaurant |
| GET      | `/api/orders/driver/available`     | 配達可能な注文 | 🔐 Driver     |
| POST     | `/api/orders/:id/assign-driver`    | 配達員割り当て | 🔐 Driver     |
| GET      | `/api/orders/driver/my-deliveries` | 配達中の注文   | 🔐 Driver     |

## データベーススキーマ

### users

ユーザーアカウント情報（お客様、レストラン、配達員）

### restaurants

レストラン情報

### menu_items

メニュー項目

### orders

注文情報

### order_items

注文明細

## 主な機能詳細

### 注文フロー

1. お客様がレストランを選択
2. メニューから商品をカートに追加
3. カート確認と配達先入力
4. 注文確定
5. レストランが注文を受け取り、調理
6. 配達員が配達を受け取り
7. お客様に配達
8. 配達完了

### 認証とセキュリティ

- JWT トークンベースの認証
- パスワードの bcrypt ハッシュ化
- ロールベースのアクセス制御
- 保護されたルート

### リアルタイム更新

- 注文ステータスの自動更新（10 秒ごとにポーリング）
- レストランと配達員のダッシュボードの自動更新

## デフォルトデータ

データベースには以下のサンプルデータが自動的にシードされます：

- **レストラン**: マクドナルド、スターバックス、寿司処まぐろ亭、ピザハット、ラーメン横丁、カレーハウス
- 各レストランには複数のメニュー項目が含まれています

## カスタマイズ

### 環境変数

**バックエンド** (.env)

```
PORT=5000
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

**フロントエンド** (.env.local)

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## ライセンス

MIT

## 開発者向けメモ

- TypeScript の型チェックを活用してください
- ESLint の設定に従ってください
- コンポーネントは可能な限り再利用可能に設計してください
- API エラーは適切に処理してください
