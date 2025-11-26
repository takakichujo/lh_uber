# セットアップガイド

このガイドでは、UberEatsクローンアプリケーションをローカル環境で実行する方法を説明します。

## 必要条件

以下のソフトウェアがインストールされていることを確認してください：

- **Node.js** 18.x以上
- **npm** または **yarn**

## クイックスタート

### 1. 依存関係のインストール

プロジェクトルートで以下のコマンドを実行：

```bash
npm run install-all
```

これにより、バックエンドとフロントエンドの両方の依存関係がインストールされます。

または、個別にインストール：

```bash
# バックエンド
cd backend
npm install

# フロントエンド
cd frontend
npm install
```

### 2. 環境変数の設定

#### バックエンド (.env)

`backend/.env`ファイルを作成（既に作成済み）：

```env
PORT=5000
JWT_SECRET=uber_eats_clone_secret_key_2025
NODE_ENV=development
```

#### フロントエンド

フロントエンドの環境変数は`.env.local`として設定する必要がありますが、gitignoreされているため手動で作成してください：

```bash
cd frontend
```

`.env.local`ファイルを作成：

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. アプリケーションの起動

プロジェクトルートから、バックエンドとフロントエンドを同時に起動：

```bash
npm run dev
```

または、個別に起動：

**ターミナル1 - バックエンド:**
```bash
cd backend
npm run dev
```

**ターミナル2 - フロントエンド:**
```bash
cd frontend
npm run dev
```

### 4. アプリケーションへのアクセス

- **フロントエンド**: http://localhost:3000
- **バックエンドAPI**: http://localhost:5000/api

## 初回起動時の動作

初回起動時、バックエンドは自動的に：

1. SQLiteデータベースファイルを作成 (`backend/data/database.sqlite`)
2. 必要なテーブルを作成
3. サンプルデータをシード（レストランとメニュー項目）

## サンプルユーザーの作成

アプリケーションには初期ユーザーは含まれていません。以下の手順でユーザーを作成してください：

### お客様アカウント

1. http://localhost:3000/register にアクセス
2. 以下の情報を入力：
   - **ユーザータイプ**: お客様
   - **お名前**: 山田太郎
   - **メールアドレス**: customer@test.com
   - **電話番号**: 090-1234-5678
   - **住所**: 東京都渋谷区渋谷1-1-1
   - **パスワード**: password123

### レストランアカウント

1. 新しいブラウザセッション/シークレットモードで http://localhost:3000/register にアクセス
2. 以下の情報を入力：
   - **ユーザータイプ**: レストラン
   - **お名前**: レストラン管理者
   - **メールアドレス**: restaurant@test.com
   - **電話番号**: 03-1234-5678
   - **パスワード**: password123

### 配達員アカウント

1. 新しいブラウザセッション/シークレットモードで http://localhost:3000/register にアクセス
2. 以下の情報を入力：
   - **ユーザータイプ**: 配達員
   - **お名前**: 配達員太郎
   - **メールアドレス**: driver@test.com
   - **電話番号**: 080-1234-5678
   - **パスワード**: password123

## 主な機能のテスト

### お客様として

1. ホームページでレストランを閲覧
2. カテゴリーでフィルタリング
3. レストランをクリックしてメニューを表示
4. 商品をカートに追加
5. カートから注文
6. 注文履歴で注文を追跡

### レストランとして

1. レストラン管理画面にアクセス
2. 新規注文を確認
3. 注文ステータスを更新（確定 → 調理中 → 配達準備完了）

### 配達員として

1. 配達管理画面にアクセス
2. 利用可能な配達を確認
3. 配達を受け取る
4. 配達完了

## トラブルシューティング

### ポートが既に使用されている

**バックエンド（ポート5000）**
```bash
# macOS/Linux
lsof -ti:5000 | xargs kill -9

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**フロントエンド（ポート3000）**
```bash
# macOS/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### データベースをリセット

```bash
cd backend
rm -rf data/
npm run dev  # データベースが再作成されます
```

### node_modulesを再インストール

```bash
# バックエンド
cd backend
rm -rf node_modules package-lock.json
npm install

# フロントエンド
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## 本番環境へのデプロイ

### バックエンド

1. 環境変数を設定
2. ビルドとデプロイ：

```bash
cd backend
npm run build
npm start
```

推奨サービス: Heroku, Railway, Render

### フロントエンド

```bash
cd frontend
npm run build
npm start
```

推奨サービス: Vercel, Netlify

## さらなる開発

- WebSocketを使用したリアルタイム通知の実装
- 地図機能の追加（Google Maps API）
- 支払いゲートウェイの統合（Stripe）
- プッシュ通知
- レビューと評価システム
- 画像アップロード機能

## サポート

問題が発生した場合は、GitHubでissueを作成してください。

