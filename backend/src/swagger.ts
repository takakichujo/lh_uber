import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "UberEats Clone API",
      version: "1.0.0",
      description: "フードデリバリーアプリケーションのREST API",
    },
    servers: [
      {
        url: "http://localhost:5000/api",
        description: "🖥️ ローカル開発サーバー",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "ログイン時に取得したJWTトークンを入力してください",
        },
      },
      schemas: {
        User: {
          type: "object",
          description: "ユーザー情報",
          properties: {
            id: { type: "integer", description: "ユーザーID", example: 1 },
            email: {
              type: "string",
              format: "email",
              description: "メールアドレス",
              example: "user@example.com",
            },
            name: { type: "string", description: "名前", example: "山田太郎" },
            phone: {
              type: "string",
              description: "電話番号",
              example: "090-1234-5678",
            },
            address: {
              type: "string",
              description: "住所",
              example: "東京都渋谷区渋谷1-1-1",
            },
            role: {
              type: "string",
              enum: ["customer", "restaurant", "driver"],
              description: "ユーザー役割",
              example: "customer",
            },
            created_at: {
              type: "string",
              format: "date-time",
              description: "作成日時",
            },
          },
        },
        Restaurant: {
          type: "object",
          description: "レストラン情報",
          properties: {
            id: { type: "integer", description: "レストランID", example: 1 },
            user_id: {
              type: "integer",
              description: "オーナーのユーザーID",
              example: 1,
            },
            name: {
              type: "string",
              description: "レストラン名",
              example: "マクドナルド 渋谷店",
            },
            description: {
              type: "string",
              description: "説明",
              example: "世界中で愛されるハンバーガーチェーン",
            },
            image: {
              type: "string",
              description: "画像URL",
              example: "https://example.com/image.jpg",
            },
            address: {
              type: "string",
              description: "住所",
              example: "東京都渋谷区渋谷1-1-1",
            },
            phone: {
              type: "string",
              description: "電話番号",
              example: "03-1234-5678",
            },
            category: {
              type: "string",
              description: "カテゴリー",
              example: "ファストフード",
            },
            rating: {
              type: "number",
              description: "評価（0-5）",
              example: 4.2,
            },
            delivery_time: {
              type: "string",
              description: "配達時間（分）",
              example: "20-30",
            },
            delivery_fee: {
              type: "number",
              description: "配達料（円）",
              example: 150,
            },
            min_order: {
              type: "number",
              description: "最低注文金額（円）",
              example: 500,
            },
            is_open: {
              type: "boolean",
              description: "営業中フラグ",
              example: true,
            },
            created_at: {
              type: "string",
              format: "date-time",
              description: "作成日時",
            },
          },
        },
        MenuItem: {
          type: "object",
          description: "メニューアイテム",
          properties: {
            id: { type: "integer", description: "メニューID", example: 1 },
            restaurant_id: {
              type: "integer",
              description: "レストランID",
              example: 1,
            },
            name: {
              type: "string",
              description: "メニュー名",
              example: "ビッグマック",
            },
            description: {
              type: "string",
              description: "説明",
              example: "ジューシーなビーフパティとスペシャルソース",
            },
            price: { type: "number", description: "価格（円）", example: 450 },
            image: {
              type: "string",
              description: "画像URL",
              example: "https://example.com/bigmac.jpg",
            },
            category: {
              type: "string",
              description: "カテゴリー",
              example: "バーガー",
            },
            is_available: {
              type: "boolean",
              description: "販売可能フラグ",
              example: true,
            },
            created_at: {
              type: "string",
              format: "date-time",
              description: "作成日時",
            },
          },
        },
        Order: {
          type: "object",
          description: "注文情報",
          properties: {
            id: { type: "integer", description: "注文ID", example: 1 },
            user_id: { type: "integer", description: "ユーザーID", example: 1 },
            restaurant_id: {
              type: "integer",
              description: "レストランID",
              example: 1,
            },
            driver_id: {
              type: "integer",
              nullable: true,
              description: "配達員ID",
              example: 3,
            },
            status: {
              type: "string",
              enum: [
                "pending",
                "confirmed",
                "preparing",
                "ready",
                "picked_up",
                "delivered",
                "cancelled",
              ],
              description: "注文状態",
              example: "pending",
            },
            items: {
              type: "array",
              items: { $ref: "#/components/schemas/OrderItem" },
              description: "注文アイテム",
            },
            subtotal: {
              type: "number",
              description: "小計（円）",
              example: 1200,
            },
            delivery_fee: {
              type: "number",
              description: "配達料（円）",
              example: 150,
            },
            tax: { type: "number", description: "消費税（円）", example: 120 },
            total: {
              type: "number",
              description: "合計金額（円）",
              example: 1470,
            },
            delivery_address: {
              type: "string",
              description: "配達先住所",
              example: "東京都渋谷区渋谷2-2-2",
            },
            notes: {
              type: "string",
              description: "備考",
              example: "マンション入口でお願いします",
            },
            restaurant_name: {
              type: "string",
              description: "レストラン名",
              example: "マクドナルド 渋谷店",
            },
            created_at: {
              type: "string",
              format: "date-time",
              description: "作成日時",
            },
            updated_at: {
              type: "string",
              format: "date-time",
              description: "更新日時",
            },
          },
        },
        OrderItem: {
          type: "object",
          description: "注文アイテム",
          properties: {
            id: { type: "integer", description: "注文アイテムID", example: 1 },
            order_id: { type: "integer", description: "注文ID", example: 1 },
            menu_item_id: {
              type: "integer",
              description: "メニューID",
              example: 1,
            },
            quantity: { type: "integer", description: "数量", example: 2 },
            price: { type: "number", description: "単価（円）", example: 450 },
            name: {
              type: "string",
              description: "メニュー名",
              example: "ビッグマック",
            },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          description: "ログインリクエスト",
          properties: {
            email: {
              type: "string",
              format: "email",
              description: "メールアドレス",
              example: "user@example.com",
            },
            password: {
              type: "string",
              description: "パスワード",
              example: "password123",
            },
          },
        },
        RegisterRequest: {
          type: "object",
          required: ["email", "password", "name", "phone", "role"],
          description: "ユーザー登録リクエスト",
          properties: {
            email: {
              type: "string",
              format: "email",
              description: "メールアドレス",
              example: "newuser@example.com",
            },
            password: {
              type: "string",
              minLength: 6,
              description: "パスワード（6文字以上）",
              example: "password123",
            },
            name: { type: "string", description: "名前", example: "山田太郎" },
            phone: {
              type: "string",
              description: "電話番号",
              example: "090-1234-5678",
            },
            address: {
              type: "string",
              description: "住所（任意）",
              example: "東京都渋谷区渋谷1-1-1",
            },
            role: {
              type: "string",
              enum: ["customer", "restaurant", "driver"],
              description: "ユーザー役割",
              example: "customer",
            },
          },
        },
        AuthResponse: {
          type: "object",
          description: "認証レスポンス",
          properties: {
            message: {
              type: "string",
              description: "メッセージ",
              example: "Login successful",
            },
            token: {
              type: "string",
              description: "JWT認証トークン",
              example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            },
            user: { $ref: "#/components/schemas/User" },
          },
        },
        CreateOrderRequest: {
          type: "object",
          required: ["restaurant_id", "items", "delivery_address"],
          description: "注文作成リクエスト",
          properties: {
            restaurant_id: {
              type: "integer",
              description: "レストランID",
              example: 1,
            },
            items: {
              type: "array",
              items: {
                type: "object",
                required: ["menu_item_id", "quantity", "price", "name"],
                properties: {
                  menu_item_id: {
                    type: "integer",
                    description: "メニューID",
                    example: 1,
                  },
                  quantity: {
                    type: "integer",
                    description: "数量",
                    example: 2,
                  },
                  price: { type: "number", description: "単価", example: 450 },
                  name: {
                    type: "string",
                    description: "メニュー名",
                    example: "ビッグマック",
                  },
                },
              },
              description: "注文アイテム",
            },
            delivery_address: {
              type: "string",
              description: "配達先住所",
              example: "東京都渋谷区渋谷2-2-2",
            },
            notes: {
              type: "string",
              description: "備考（任意）",
              example: "マンション入口でお願いします",
            },
          },
        },
        UpdateStatusRequest: {
          type: "object",
          required: ["status"],
          description: "ステータス更新リクエスト",
          properties: {
            status: {
              type: "string",
              enum: [
                "pending",
                "confirmed",
                "preparing",
                "ready",
                "picked_up",
                "delivered",
                "cancelled",
              ],
              description: "新しいステータス",
              example: "confirmed",
            },
          },
        },
        Error: {
          type: "object",
          description: "エラーレスポンス",
          properties: {
            error: {
              type: "string",
              description: "エラーメッセージ",
              example: "Authentication required",
            },
          },
        },
        SuccessMessage: {
          type: "object",
          description: "成功レスポンス",
          properties: {
            message: {
              type: "string",
              description: "メッセージ",
              example: "Operation successful",
            },
          },
        },
      },
      responses: {
        UnauthorizedError: {
          description: "認証エラー - トークンが無効または未提供",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Error" },
              example: { error: "Authentication required" },
            },
          },
        },
        ForbiddenError: {
          description: "権限エラー - アクセス権限がありません",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Error" },
              example: { error: "Access denied" },
            },
          },
        },
        NotFoundError: {
          description: "リソースが見つかりません",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Error" },
              example: { error: "Resource not found" },
            },
          },
        },
      },
    },
    tags: [
      { name: "認証", description: "ユーザー登録・ログイン" },
      { name: "レストラン", description: "レストラン検索・詳細・メニュー取得" },
      { name: "メニュー", description: "メニュー管理" },
      { name: "注文", description: "注文作成・履歴・配達管理" },
    ],
  },
  apis: [
    process.env.NODE_ENV === "production"
      ? "./dist/routes/*.js"
      : "./src/routes/*.ts",
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
