import express, { Request, Response } from 'express';
import db from '../database';
import { authMiddleware, roleMiddleware, AuthRequest } from '../middleware/auth';
import { Restaurant, MenuItem } from '../types';

const router = express.Router();

/**
 * @swagger
 * /restaurants:
 *   get:
 *     tags: [レストラン]
 *     summary: レストラン一覧取得
 *     description: すべての営業中レストランを取得します
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: カテゴリーでフィルタリング
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: 検索キーワード
 *     responses:
 *       200:
 *         description: レストラン一覧
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Restaurant'
 */
router.get('/', (req: Request, res: Response) => {
  const { category, search } = req.query;
  let query = 'SELECT * FROM restaurants WHERE is_open = 1';
  const params: any[] = [];

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  if (search) {
    query += ' AND (name LIKE ? OR description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY rating DESC';

  db.all(query, params, (err, rows: Restaurant[]) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching restaurants' });
    }
    res.json(rows);
  });
});

/**
 * @swagger
 * /restaurants/api/categories:
 *   get:
 *     tags: [レストラン]
 *     summary: カテゴリー一覧取得
 *     description: すべてのレストランカテゴリーを取得します
 *     responses:
 *       200:
 *         description: カテゴリー一覧
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: string
 */
router.get('/api/categories', (req: Request, res: Response) => {
  db.all('SELECT DISTINCT category FROM restaurants', (err, rows: any[]) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching categories' });
    }
    res.json(rows.map(row => row.category));
  });
});

/**
 * @swagger
 * /restaurants/{id}:
 *   get:
 *     tags: [レストラン]
 *     summary: レストラン詳細取得
 *     description: 指定されたIDのレストラン情報を取得します
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: レストランID
 *     responses:
 *       200:
 *         description: レストラン詳細
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Restaurant'
 *       404:
 *         description: レストランが見つからない
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;

  db.get('SELECT * FROM restaurants WHERE id = ?', [id], (err, restaurant: Restaurant) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching restaurant' });
    }
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }
    res.json(restaurant);
  });
});

/**
 * @swagger
 * /restaurants/{id}/menu:
 *   get:
 *     tags: [レストラン]
 *     summary: レストランのメニュー取得
 *     description: 指定されたレストランのメニューを取得します
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: レストランID
 *     responses:
 *       200:
 *         description: メニュー一覧
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/MenuItem'
 */
router.get('/:id/menu', (req: Request, res: Response) => {
  const { id } = req.params;

  db.all(
    'SELECT * FROM menu_items WHERE restaurant_id = ? AND is_available = 1',
    [id],
    (err, items: MenuItem[]) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching menu' });
      }
      res.json(items);
    }
  );
});

/**
 * @swagger
 * /restaurants:
 *   post:
 *     tags: [レストラン]
 *     summary: レストラン作成
 *     description: 新しいレストランを作成します（レストランオーナー専用）
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - address
 *               - phone
 *               - category
 *             properties:
 *               name:
 *                 type: string
 *                 description: レストラン名
 *               description:
 *                 type: string
 *                 description: 説明
 *               image:
 *                 type: string
 *                 description: 画像URL
 *               address:
 *                 type: string
 *                 description: 住所
 *               phone:
 *                 type: string
 *                 description: 電話番号
 *               category:
 *                 type: string
 *                 description: カテゴリー
 *     responses:
 *       201:
 *         description: レストラン作成成功
 *       401:
 *         description: 認証エラー
 *       403:
 *         description: 権限エラー
 */
router.post('/', authMiddleware, roleMiddleware('restaurant'), (req: AuthRequest, res: Response) => {
  const { name, description, image, address, phone, category } = req.body;
  const userId = req.user!.id;

  db.run(
    `INSERT INTO restaurants (user_id, name, description, image, address, phone, category)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, name, description, image, address, phone, category],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Error creating restaurant' });
      }
      res.status(201).json({ id: this.lastID, message: 'Restaurant created successfully' });
    }
  );
});

/**
 * @swagger
 * /restaurants/{id}:
 *   put:
 *     tags: [レストラン]
 *     summary: レストラン更新
 *     description: レストラン情報を更新します（オーナー専用）
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: レストランID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               image:
 *                 type: string
 *               address:
 *                 type: string
 *               phone:
 *                 type: string
 *               category:
 *                 type: string
 *               is_open:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: 更新成功
 *       401:
 *         description: 認証エラー
 *       403:
 *         description: 権限エラー
 *       404:
 *         description: レストランが見つからない
 */
router.put('/:id', authMiddleware, roleMiddleware('restaurant'), (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { name, description, image, address, phone, category, is_open } = req.body;

  db.run(
    `UPDATE restaurants 
     SET name = ?, description = ?, image = ?, address = ?, phone = ?, category = ?, is_open = ?
     WHERE id = ? AND user_id = ?`,
    [name, description, image, address, phone, category, is_open, id, req.user!.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Error updating restaurant' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Restaurant not found or unauthorized' });
      }
      res.json({ message: 'Restaurant updated successfully' });
    }
  );
});

export default router;
