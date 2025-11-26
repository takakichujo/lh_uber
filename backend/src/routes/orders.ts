import express, { Response } from 'express';
import db from '../database';
import { authMiddleware, roleMiddleware, AuthRequest } from '../middleware/auth';
import { Order, OrderItem } from '../types';

const router = express.Router();

/**
 * @swagger
 * /orders:
 *   post:
 *     tags: [注文]
 *     summary: 注文作成
 *     description: 新しい注文を作成します
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderRequest'
 *     responses:
 *       201:
 *         description: 注文作成成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 message:
 *                   type: string
 *                 order:
 *                   $ref: '#/components/schemas/Order'
 *       400:
 *         description: バリデーションエラー
 *       401:
 *         description: 認証エラー
 */
router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
  const { restaurant_id, items, delivery_address, notes } = req.body;
  const user_id = req.user!.id;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item' });
  }

  // Calculate totals
  let subtotal = 0;
  items.forEach((item: any) => {
    subtotal += item.price * item.quantity;
  });

  // Get restaurant delivery fee
  db.get('SELECT delivery_fee FROM restaurants WHERE id = ?', [restaurant_id], (err, restaurant: any) => {
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    const delivery_fee = restaurant.delivery_fee;
    const tax = Math.round(subtotal * 0.1); // 10% tax
    const total = subtotal + delivery_fee + tax;

    // Insert order
    db.run(
      `INSERT INTO orders (user_id, restaurant_id, status, subtotal, delivery_fee, tax, total, delivery_address, notes)
       VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?)`,
      [user_id, restaurant_id, subtotal, delivery_fee, tax, total, delivery_address, notes],
      function (err) {
        if (err) {
          return res.status(500).json({ error: 'Error creating order' });
        }

        const order_id = this.lastID;

        // Insert order items
        const stmt = db.prepare(
          'INSERT INTO order_items (order_id, menu_item_id, quantity, price, name) VALUES (?, ?, ?, ?, ?)'
        );

        items.forEach((item: any) => {
          stmt.run([order_id, item.menu_item_id, item.quantity, item.price, item.name]);
        });

        stmt.finalize();

        res.status(201).json({
          id: order_id,
          message: 'Order created successfully',
          order: {
            id: order_id,
            user_id,
            restaurant_id,
            status: 'pending',
            subtotal,
            delivery_fee,
            tax,
            total,
            delivery_address,
            notes,
            items
          }
        });
      }
    );
  });
});

/**
 * @swagger
 * /orders/my-orders:
 *   get:
 *     tags: [注文]
 *     summary: ユーザーの注文履歴取得
 *     description: ログインユーザーの注文履歴を取得します
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 注文一覧
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Order'
 *       401:
 *         description: 認証エラー
 */
router.get('/my-orders', authMiddleware, (req: AuthRequest, res: Response) => {
  const user_id = req.user!.id;

  db.all(
    `SELECT o.*, r.name as restaurant_name, r.image as restaurant_image
     FROM orders o
     JOIN restaurants r ON o.restaurant_id = r.id
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [user_id],
    (err, orders: any[]) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching orders' });
      }

      // Get order items for each order
      const ordersWithItems = orders.map((order) => {
        return new Promise((resolve, reject) => {
          db.all(
            'SELECT * FROM order_items WHERE order_id = ?',
            [order.id],
            (err, items: OrderItem[]) => {
              if (err) reject(err);
              resolve({ ...order, items });
            }
          );
        });
      });

      Promise.all(ordersWithItems)
        .then((results) => res.json(results))
        .catch(() => res.status(500).json({ error: 'Error fetching order items' }));
    }
  );
});

/**
 * @swagger
 * /orders/restaurant/orders:
 *   get:
 *     tags: [注文]
 *     summary: レストランの注文一覧取得
 *     description: レストランオーナーの店舗への注文を取得します
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 注文一覧
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Order'
 *       401:
 *         description: 認証エラー
 *       403:
 *         description: 権限エラー
 */
router.get('/restaurant/orders', authMiddleware, roleMiddleware('restaurant'), (req: AuthRequest, res: Response) => {
  const user_id = req.user!.id;

  db.all(
    `SELECT o.*, u.name as customer_name, u.phone as customer_phone
     FROM orders o
     JOIN restaurants r ON o.restaurant_id = r.id
     JOIN users u ON o.user_id = u.id
     WHERE r.user_id = ?
     ORDER BY o.created_at DESC`,
    [user_id],
    (err, orders: any[]) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching orders' });
      }

      const ordersWithItems = orders.map((order) => {
        return new Promise((resolve, reject) => {
          db.all(
            'SELECT * FROM order_items WHERE order_id = ?',
            [order.id],
            (err, items: OrderItem[]) => {
              if (err) reject(err);
              resolve({ ...order, items });
            }
          );
        });
      });

      Promise.all(ordersWithItems)
        .then((results) => res.json(results))
        .catch(() => res.status(500).json({ error: 'Error fetching order items' }));
    }
  );
});

/**
 * @swagger
 * /orders/driver/available:
 *   get:
 *     tags: [注文]
 *     summary: 配達可能な注文一覧取得
 *     description: 配達員が受け取り可能な注文を取得します
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 配達可能な注文一覧
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Order'
 *       401:
 *         description: 認証エラー
 *       403:
 *         description: 権限エラー
 */
router.get('/driver/available', authMiddleware, roleMiddleware('driver'), (req: AuthRequest, res: Response) => {
  db.all(
    `SELECT o.*, r.name as restaurant_name, r.address as restaurant_address, r.phone as restaurant_phone
     FROM orders o
     JOIN restaurants r ON o.restaurant_id = r.id
     WHERE o.status = 'ready' AND o.driver_id IS NULL
     ORDER BY o.created_at ASC`,
    (err, orders: any[]) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching orders' });
      }
      res.json(orders);
    }
  );
});

/**
 * @swagger
 * /orders/driver/my-deliveries:
 *   get:
 *     tags: [注文]
 *     summary: 配達員の配達中注文取得
 *     description: 配達員が現在配達中の注文を取得します
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 配達中の注文一覧
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Order'
 *       401:
 *         description: 認証エラー
 *       403:
 *         description: 権限エラー
 */
router.get('/driver/my-deliveries', authMiddleware, roleMiddleware('driver'), (req: AuthRequest, res: Response) => {
  const driver_id = req.user!.id;

  db.all(
    `SELECT o.*, r.name as restaurant_name, r.address as restaurant_address, 
            u.name as customer_name, u.phone as customer_phone
     FROM orders o
     JOIN restaurants r ON o.restaurant_id = r.id
     JOIN users u ON o.user_id = u.id
     WHERE o.driver_id = ? AND o.status != 'delivered'
     ORDER BY o.created_at DESC`,
    [driver_id],
    (err, orders: any[]) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching orders' });
      }
      res.json(orders);
    }
  );
});

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     tags: [注文]
 *     summary: 注文詳細取得
 *     description: 指定されたIDの注文詳細を取得します
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 注文ID
 *     responses:
 *       200:
 *         description: 注文詳細
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Order'
 *       401:
 *         description: 認証エラー
 *       403:
 *         description: 権限エラー
 *       404:
 *         description: 注文が見つからない
 */
router.get('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const user_id = req.user!.id;

  db.get(
    `SELECT o.*, r.name as restaurant_name, r.image as restaurant_image, r.address as restaurant_address
     FROM orders o
     JOIN restaurants r ON o.restaurant_id = r.id
     WHERE o.id = ?`,
    [id],
    (err, order: any) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching order' });
      }
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Check authorization
      if (order.user_id !== user_id && req.user!.role !== 'restaurant' && req.user!.role !== 'driver') {
        return res.status(403).json({ error: 'Unauthorized' });
      }

      // Get order items
      db.all('SELECT * FROM order_items WHERE order_id = ?', [id], (err, items: OrderItem[]) => {
        if (err) {
          return res.status(500).json({ error: 'Error fetching order items' });
        }
        res.json({ ...order, items });
      });
    }
  );
});

/**
 * @swagger
 * /orders/{id}/status:
 *   patch:
 *     tags: [注文]
 *     summary: 注文ステータス更新
 *     description: 注文のステータスを更新します
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 注文ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, preparing, ready, picked_up, delivered, cancelled]
 *                 description: 新しいステータス
 *     responses:
 *       200:
 *         description: 更新成功
 *       400:
 *         description: 無効なステータス
 *       401:
 *         description: 認証エラー
 *       404:
 *         description: 注文が見つからない
 */
router.patch('/:id/status', authMiddleware, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  db.run(
    'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Error updating order' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Order not found' });
      }
      res.json({ message: 'Order status updated successfully', status });
    }
  );
});

/**
 * @swagger
 * /orders/{id}/assign-driver:
 *   post:
 *     tags: [注文]
 *     summary: 配達員を注文に割り当て
 *     description: 配達員が注文の配達を受け取ります
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 注文ID
 *     responses:
 *       200:
 *         description: 割り当て成功
 *       400:
 *         description: 注文が利用できない
 *       401:
 *         description: 認証エラー
 *       403:
 *         description: 権限エラー
 */
router.post('/:id/assign-driver', authMiddleware, roleMiddleware('driver'), (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const driver_id = req.user!.id;

  db.run(
    `UPDATE orders SET driver_id = ?, status = 'picked_up', updated_at = CURRENT_TIMESTAMP 
     WHERE id = ? AND status = 'ready' AND driver_id IS NULL`,
    [driver_id, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Error assigning driver' });
      }
      if (this.changes === 0) {
        return res.status(400).json({ error: 'Order not available' });
      }
      res.json({ message: 'Driver assigned successfully' });
    }
  );
});

export default router;
