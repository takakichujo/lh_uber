import express, { Response } from 'express';
import db from '../database';
import { authMiddleware, roleMiddleware, AuthRequest } from '../middleware/auth';
import { MenuItem } from '../types';

const router = express.Router();

/**
 * @swagger
 * /menu/{id}:
 *   get:
 *     tags: [メニュー]
 *     summary: メニューアイテム詳細取得
 *     description: 指定されたIDのメニューアイテムを取得します
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: メニューID
 *     responses:
 *       200:
 *         description: メニューアイテム詳細
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuItem'
 *       404:
 *         description: メニューアイテムが見つからない
 */
router.get('/:id', (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  db.get('SELECT * FROM menu_items WHERE id = ?', [id], (err, item: MenuItem) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching menu item' });
    }
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json(item);
  });
});

/**
 * @swagger
 * /menu:
 *   post:
 *     tags: [メニュー]
 *     summary: メニューアイテム作成
 *     description: 新しいメニューアイテムを作成します（レストランオーナー専用）
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - restaurant_id
 *               - name
 *               - price
 *               - category
 *             properties:
 *               restaurant_id:
 *                 type: integer
 *                 description: レストランID
 *               name:
 *                 type: string
 *                 description: メニュー名
 *               description:
 *                 type: string
 *                 description: 説明
 *               price:
 *                 type: number
 *                 description: 価格
 *               image:
 *                 type: string
 *                 description: 画像URL
 *               category:
 *                 type: string
 *                 description: カテゴリー
 *     responses:
 *       201:
 *         description: メニューアイテム作成成功
 *       401:
 *         description: 認証エラー
 *       403:
 *         description: 権限エラー
 */
router.post('/', authMiddleware, roleMiddleware('restaurant'), (req: AuthRequest, res: Response) => {
  const { restaurant_id, name, description, price, image, category } = req.body;

  // Verify the restaurant belongs to the user
  db.get(
    'SELECT * FROM restaurants WHERE id = ? AND user_id = ?',
    [restaurant_id, req.user!.id],
    (err, restaurant) => {
      if (!restaurant) {
        return res.status(403).json({ error: 'Unauthorized' });
      }

      db.run(
        `INSERT INTO menu_items (restaurant_id, name, description, price, image, category)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [restaurant_id, name, description, price, image, category],
        function (err) {
          if (err) {
            return res.status(500).json({ error: 'Error creating menu item' });
          }
          res.status(201).json({ id: this.lastID, message: 'Menu item created successfully' });
        }
      );
    }
  );
});

/**
 * @swagger
 * /menu/{id}:
 *   put:
 *     tags: [メニュー]
 *     summary: メニューアイテム更新
 *     description: メニューアイテムを更新します（オーナー専用）
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: メニューID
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
 *               price:
 *                 type: number
 *               image:
 *                 type: string
 *               category:
 *                 type: string
 *               is_available:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: 更新成功
 *       401:
 *         description: 認証エラー
 *       403:
 *         description: 権限エラー
 */
router.put('/:id', authMiddleware, roleMiddleware('restaurant'), (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { name, description, price, image, category, is_available } = req.body;

  // Verify ownership
  db.get(
    `SELECT mi.* FROM menu_items mi
     JOIN restaurants r ON mi.restaurant_id = r.id
     WHERE mi.id = ? AND r.user_id = ?`,
    [id, req.user!.id],
    (err, item) => {
      if (!item) {
        return res.status(403).json({ error: 'Unauthorized' });
      }

      db.run(
        `UPDATE menu_items 
         SET name = ?, description = ?, price = ?, image = ?, category = ?, is_available = ?
         WHERE id = ?`,
        [name, description, price, image, category, is_available, id],
        function (err) {
          if (err) {
            return res.status(500).json({ error: 'Error updating menu item' });
          }
          res.json({ message: 'Menu item updated successfully' });
        }
      );
    }
  );
});

/**
 * @swagger
 * /menu/{id}:
 *   delete:
 *     tags: [メニュー]
 *     summary: メニューアイテム削除
 *     description: メニューアイテムを削除します（オーナー専用）
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: メニューID
 *     responses:
 *       200:
 *         description: 削除成功
 *       401:
 *         description: 認証エラー
 *       403:
 *         description: 権限エラー
 */
router.delete('/:id', authMiddleware, roleMiddleware('restaurant'), (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  // Verify ownership
  db.get(
    `SELECT mi.* FROM menu_items mi
     JOIN restaurants r ON mi.restaurant_id = r.id
     WHERE mi.id = ? AND r.user_id = ?`,
    [id, req.user!.id],
    (err, item) => {
      if (!item) {
        return res.status(403).json({ error: 'Unauthorized' });
      }

      db.run('DELETE FROM menu_items WHERE id = ?', [id], function (err) {
        if (err) {
          return res.status(500).json({ error: 'Error deleting menu item' });
        }
        res.json({ message: 'Menu item deleted successfully' });
      });
    }
  );
});

export default router;
