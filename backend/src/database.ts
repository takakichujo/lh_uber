import sqlite3 from 'sqlite3';
import path from 'path';

const db = new sqlite3.Database(path.join(__dirname, '../data/database.sqlite'), (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        address TEXT,
        role TEXT NOT NULL CHECK(role IN ('customer', 'restaurant', 'driver')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Restaurants table
    db.run(`
      CREATE TABLE IF NOT EXISTS restaurants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        image TEXT,
        address TEXT NOT NULL,
        phone TEXT NOT NULL,
        category TEXT NOT NULL,
        rating REAL DEFAULT 0,
        delivery_time TEXT DEFAULT '30-40',
        delivery_fee REAL DEFAULT 300,
        min_order REAL DEFAULT 0,
        is_open BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // Menu items table
    db.run(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        restaurant_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        image TEXT,
        category TEXT NOT NULL,
        is_available BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
      )
    `);

    // Orders table
    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        restaurant_id INTEGER NOT NULL,
        driver_id INTEGER,
        status TEXT NOT NULL DEFAULT 'pending',
        subtotal REAL NOT NULL,
        delivery_fee REAL NOT NULL,
        tax REAL NOT NULL,
        total REAL NOT NULL,
        delivery_address TEXT NOT NULL,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
        FOREIGN KEY (driver_id) REFERENCES users(id)
      )
    `);

    // Order items table
    db.run(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        menu_item_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        name TEXT NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
      )
    `);

    console.log('Database tables initialized');
    seedDatabase();
  });
}

function seedDatabase() {
  // Check if data already exists
  db.get('SELECT COUNT(*) as count FROM restaurants', (err, row: any) => {
    if (!err && row.count === 0) {
      console.log('Seeding database with sample data...');
      
      // Sample restaurants data
      const restaurants = [
        {
          user_id: 1,
          name: 'マクドナルド 渋谷店',
          description: '世界中で愛されるハンバーガーチェーン',
          image: 'https://images.unsplash.com/photo-1555992336-fb0d29498b13?w=800',
          address: '東京都渋谷区渋谷1-1-1',
          phone: '03-1234-5678',
          category: 'ファストフード',
          rating: 4.2,
          delivery_time: '20-30',
          delivery_fee: 150,
          min_order: 500
        },
        {
          user_id: 1,
          name: 'スターバックス 新宿店',
          description: 'プレミアムコーヒーとスイーツ',
          image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800',
          address: '東京都新宿区新宿3-3-3',
          phone: '03-2345-6789',
          category: 'カフェ',
          rating: 4.5,
          delivery_time: '15-25',
          delivery_fee: 200,
          min_order: 300
        },
        {
          user_id: 1,
          name: '寿司処 まぐろ亭',
          description: '新鮮な寿司と刺身',
          image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800',
          address: '東京都港区六本木2-2-2',
          phone: '03-3456-7890',
          category: '和食',
          rating: 4.7,
          delivery_time: '40-50',
          delivery_fee: 400,
          min_order: 1500
        },
        {
          user_id: 1,
          name: 'ピザハット 品川店',
          description: '焼きたての本格ピザ',
          image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800',
          address: '東京都品川区品川4-4-4',
          phone: '03-4567-8901',
          category: 'イタリアン',
          rating: 4.1,
          delivery_time: '30-40',
          delivery_fee: 250,
          min_order: 1000
        },
        {
          user_id: 1,
          name: 'ラーメン横丁',
          description: '本格醤油ラーメン',
          image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800',
          address: '東京都豊島区池袋5-5-5',
          phone: '03-5678-9012',
          category: 'ラーメン',
          rating: 4.4,
          delivery_time: '25-35',
          delivery_fee: 100,
          min_order: 700
        },
        {
          user_id: 1,
          name: 'カレーハウス CoCo壱番屋',
          description: 'カスタマイズ可能なカレー',
          image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800',
          address: '東京都中野区中野6-6-6',
          phone: '03-6789-0123',
          category: 'カレー',
          rating: 4.3,
          delivery_time: '20-30',
          delivery_fee: 180,
          min_order: 600
        }
      ];

      restaurants.forEach((restaurant) => {
        db.run(
          `INSERT INTO restaurants (user_id, name, description, image, address, phone, category, rating, delivery_time, delivery_fee, min_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [restaurant.user_id, restaurant.name, restaurant.description, restaurant.image, restaurant.address, 
           restaurant.phone, restaurant.category, restaurant.rating, restaurant.delivery_time, 
           restaurant.delivery_fee, restaurant.min_order],
          function(err) {
            if (err) {
              console.error('Error inserting restaurant:', err);
            } else {
              // Insert menu items for each restaurant
              insertMenuItems(this.lastID, restaurant.category);
            }
          }
        );
      });
    }
  });
}

function insertMenuItems(restaurantId: number, category: string) {
  let menuItems: any[] = [];

  switch (category) {
    case 'ファストフード':
      menuItems = [
        { name: 'ビッグマック', description: 'ジューシーなビーフパティとスペシャルソース', price: 450, category: 'バーガー', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400' },
        { name: 'てりやきマックバーガー', description: '照り焼きソースの和風バーガー', price: 380, category: 'バーガー', image: 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400' },
        { name: 'マックフライポテト L', description: 'カリッとした黄金色のフライドポテト', price: 320, category: 'サイド', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400' },
        { name: 'チキンマックナゲット 10ピース', description: 'サクサクのチキンナゲット', price: 480, category: 'サイド', image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400' },
        { name: 'コカ・コーラ M', description: '冷たいコーラ', price: 200, category: 'ドリンク', image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400' }
      ];
      break;
    case 'カフェ':
      menuItems = [
        { name: 'カフェラテ Tall', description: 'エスプレッソとスチームミルク', price: 450, category: 'コーヒー', image: 'https://images.unsplash.com/photo-1561882468-9110e03e0f78?w=400' },
        { name: 'キャラメルマキアート', description: '甘いキャラメルとエスプレッソ', price: 520, category: 'コーヒー', image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400' },
        { name: 'ニューヨークチーズケーキ', description: '濃厚でクリーミーなチーズケーキ', price: 480, category: 'スイーツ', image: 'https://images.unsplash.com/photo-1524351199678-941a58a3df50?w=400' },
        { name: 'チョコレートマフィン', description: 'しっとりチョコマフィン', price: 350, category: 'スイーツ', image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400' },
        { name: 'サンドイッチセット', description: 'ハムとチーズのサンドイッチ', price: 680, category: 'フード', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400' }
      ];
      break;
    case '和食':
      menuItems = [
        { name: '特上にぎり10貫', description: '厳選したネタの握り寿司', price: 2800, category: '寿司', image: 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=400' },
        { name: 'まぐろづくし', description: 'まぐろの刺身盛り合わせ', price: 2200, category: '刺身', image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400' },
        { name: 'ちらし寿司', description: '彩り豊かなちらし寿司', price: 1800, category: '寿司', image: 'https://images.unsplash.com/photo-1564489563601-c53cfc451e93?w=400' },
        { name: '天ぷら盛り合わせ', description: 'サクサクの天ぷら', price: 1500, category: '揚げ物', image: 'https://images.unsplash.com/photo-1600803907087-f56d462fd26b?w=400' },
        { name: 'お味噌汁', description: '具だくさんの味噌汁', price: 200, category: 'スープ', image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400' }
      ];
      break;
    case 'イタリアン':
      menuItems = [
        { name: 'マルゲリータ Lサイズ', description: 'トマト、モッツァレラ、バジル', price: 2200, category: 'ピザ', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400' },
        { name: 'クワトロフォルマッジ', description: '4種のチーズピザ', price: 2600, category: 'ピザ', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400' },
        { name: 'ペパロニピザ', description: 'スパイシーなペパロニ', price: 2400, category: 'ピザ', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400' },
        { name: 'シーザーサラダ', description: 'クリーミーなシーザードレッシング', price: 680, category: 'サイド', image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400' },
        { name: 'ガーリックブレッド', description: '香ばしいガーリックトースト', price: 480, category: 'サイド', image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=400' }
      ];
      break;
    case 'ラーメン':
      menuItems = [
        { name: '醤油ラーメン', description: '伝統の醤油スープ', price: 850, category: 'ラーメン', image: 'https://images.unsplash.com/photo-1591814468924-caf88d1232e1?w=400' },
        { name: '味噌ラーメン', description: 'コクのある味噌スープ', price: 900, category: 'ラーメン', image: 'https://images.unsplash.com/photo-1623341214825-9f4f963727da?w=400' },
        { name: 'とんこつラーメン', description: '濃厚豚骨スープ', price: 950, category: 'ラーメン', image: 'https://images.unsplash.com/photo-1632709810780-b5a4343cebec?w=400' },
        { name: 'チャーシュー追加', description: 'ジューシーなチャーシュー3枚', price: 350, category: 'トッピング', image: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=400' },
        { name: '餃子 6個', description: '焼きたての餃子', price: 450, category: 'サイド', image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400' }
      ];
      break;
    case 'カレー':
      menuItems = [
        { name: 'ビーフカレー', description: 'ジューシーな牛肉のカレー', price: 750, category: 'カレー', image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400' },
        { name: 'チキンカレー', description: '柔らかいチキンのカレー', price: 680, category: 'カレー', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400' },
        { name: 'ポークカレー', description: '定番ポークカレー', price: 700, category: 'カレー', image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=400' },
        { name: 'カツカレー', description: 'サクサクのカツをトッピング', price: 980, category: 'カレー', image: 'https://images.unsplash.com/photo-1609501676725-7186f017a4b7?w=400' },
        { name: 'チーズトッピング', description: 'とろけるチーズ', price: 150, category: 'トッピング', image: 'https://images.unsplash.com/photo-1552767059-ce182ead6c1b?w=400' }
      ];
      break;
  }

  menuItems.forEach((item) => {
    db.run(
      `INSERT INTO menu_items (restaurant_id, name, description, price, category, image)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [restaurantId, item.name, item.description, item.price, item.category, item.image]
    );
  });
}

export default db;

