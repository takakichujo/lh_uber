import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./swagger";

// Import routes
import authRoutes from "./routes/auth";
import restaurantRoutes from "./routes/restaurants";
import menuRoutes from "./routes/menu";
import orderRoutes from "./routes/orders";

// Initialize database
import "./database";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Swagger UI with clean styling - read-only documentation
const swaggerOptions = {
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info { margin: 20px 0 }
    .swagger-ui .info .title { font-size: 2rem; font-weight: 600 }
    .swagger-ui .scheme-container { padding: 15px 0; background: #fff }
    .swagger-ui .try-out { display: none }
    .swagger-ui .btn.execute { display: none }
    .swagger-ui .btn.btn-clear { display: none }
    .swagger-ui .responses-wrapper .responses-inner { display: block }
    .swagger-ui .opblock-body pre.microlight { 
      background: #1e1e1e !important; 
      color: #d4d4d4 !important;
      border-radius: 4px;
      padding: 15px;
    }
    .swagger-ui .opblock-section-header { display: none }
    .swagger-ui .opblock-description-wrapper { padding: 15px }
    .swagger-ui textarea { display: none }
    .swagger-ui .parameters-col_description input { display: none }
    body { margin: 0; background: #fafafa }
  `,
  customSiteTitle: "UberEats Clone API",
  customfavIcon:
    "https://em-content.zobj.net/source/apple/391/hamburger_1f354.png",
  swaggerOptions: {
    persistAuthorization: false,
    displayRequestDuration: false,
    docExpansion: "list",
    filter: true,
    defaultModelsExpandDepth: 1,
    defaultModelExpandDepth: 1,
    tryItOutEnabled: false,
    supportedSubmitMethods: [],
  },
};

app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, swaggerOptions)
);

// Swagger JSON
app.get("/api/docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

// ReDoc - Alternative beautiful documentation
app.get("/api/redoc", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>UberEats Clone API - ReDoc</title>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap" rel="stylesheet">
        <style>
          body { margin: 0; padding: 0; font-family: 'Noto Sans JP', sans-serif; }
        </style>
      </head>
      <body>
        <redoc 
          spec-url='/api/docs.json'
          expand-responses="200,201"
          hide-download-button="false"
          theme='{
            "colors": {
              "primary": { "main": "#06c167" },
              "success": { "main": "#06c167" },
              "text": { "primary": "#1f2937" }
            },
            "typography": {
              "fontSize": "15px",
              "fontFamily": "Noto Sans JP, sans-serif",
              "headings": { "fontFamily": "Noto Sans JP, sans-serif", "fontWeight": "700" }
            },
            "sidebar": {
              "backgroundColor": "#f9fafb",
              "textColor": "#1f2937"
            },
            "rightPanel": {
              "backgroundColor": "#1f2937"
            }
          }'
        ></redoc>
        <script src="https://cdn.redoc.ly/redoc/latest/bundles/redoc.standalone.js"></script>
      </body>
    </html>
  `);
});

// API Documentation landing page
app.get("/api", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="ja">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>UberEats Clone API</title>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap" rel="stylesheet">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: 'Noto Sans JP', sans-serif;
            background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
          }
          .container {
            background: white;
            border-radius: 24px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
            padding: 48px;
            max-width: 600px;
            width: 100%;
            text-align: center;
          }
          .logo { font-size: 64px; margin-bottom: 16px; }
          h1 { color: #06c167; font-size: 2.5rem; margin-bottom: 8px; }
          .version { color: #6b7280; font-size: 14px; margin-bottom: 24px; }
          p { color: #4b5563; line-height: 1.8; margin-bottom: 32px; }
          .buttons { display: flex; flex-direction: column; gap: 16px; }
          .btn {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            padding: 16px 32px;
            border-radius: 12px;
            text-decoration: none;
            font-weight: 600;
            font-size: 16px;
            transition: all 0.2s;
          }
          .btn-primary {
            background: #06c167;
            color: white;
          }
          .btn-primary:hover { background: #05a857; transform: translateY(-2px); }
          .btn-secondary {
            background: #f3f4f6;
            color: #374151;
            border: 2px solid #e5e7eb;
          }
          .btn-secondary:hover { background: #e5e7eb; transform: translateY(-2px); }
          .endpoints {
            margin-top: 32px;
            padding-top: 32px;
            border-top: 1px solid #e5e7eb;
            text-align: left;
          }
          .endpoints h3 { color: #1f2937; margin-bottom: 16px; }
          .endpoint-list { list-style: none; }
          .endpoint-list li {
            padding: 12px 16px;
            background: #f9fafb;
            border-radius: 8px;
            margin-bottom: 8px;
            font-family: monospace;
            font-size: 14px;
            display: flex;
            align-items: center;
            gap: 12px;
          }
          .method {
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 700;
            color: white;
          }
          .get { background: #3b82f6; }
          .post { background: #06c167; }
          .put { background: #f59e0b; }
          .patch { background: #8b5cf6; }
          .delete { background: #ef4444; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="logo">🍔</div>
          <h1>UberEats Clone API</h1>
          <p class="version">Version 1.0.0</p>
          <p>
            フードデリバリーアプリケーションのRESTful API。<br>
            認証、レストラン、メニュー、注文の管理が可能です。
          </p>
          
          <div class="buttons">
            <a href="/api/docs" class="btn btn-primary">
              📖 Swagger UI で確認
            </a>
            <a href="/api/redoc" class="btn btn-secondary">
              📚 ReDoc で確認（読みやすい）
            </a>
            <a href="/api/docs.json" class="btn btn-secondary">
              📄 OpenAPI JSON
            </a>
          </div>

          <div class="endpoints">
            <h3>📍 主なエンドポイント</h3>
            <ul class="endpoint-list">
              <li><span class="method post">POST</span> /api/auth/login</li>
              <li><span class="method post">POST</span> /api/auth/register</li>
              <li><span class="method get">GET</span> /api/restaurants</li>
              <li><span class="method get">GET</span> /api/restaurants/:id/menu</li>
              <li><span class="method post">POST</span> /api/orders</li>
              <li><span class="method patch">PATCH</span> /api/orders/:id/status</li>
            </ul>
          </div>
        </div>
      </body>
    </html>
  `);
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

// Error handling middleware
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong!" });
  }
);

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📖 API Docs: http://localhost:${PORT}/api`);
  console.log(`   - Swagger UI: http://localhost:${PORT}/api/docs`);
  console.log(`   - ReDoc: http://localhost:${PORT}/api/redoc`);
});

export default app;
