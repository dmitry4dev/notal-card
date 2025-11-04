import pool from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {
  // Создание нового пользователя
  static async create(userData) {
    const { email, password } = userData;

    const hashedPassword = await bcrypt.hash(password, 12);

    const [result] = await pool.execute(
      'INSERT INTO users (email, password, user_data) VALUES (?, ?, ?)',
      [email, hashedPassword, JSON.stringify({ notes: [] })]
    );

    return result.insertId;
  }

  // Поиск пользователя по email
  static async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    return rows[0];
  }

  // Поиск пользователя по ID
  static async findById(id) {
    try {
      console.log('User.findById called with ID:', id);

      const [rows] = await pool.execute(
        'SELECT id, email, password, created_at, status, user_data FROM users WHERE id = ?',
        [id]
      );

      const user = rows[0];

      if (!user) {
        console.log('User not found for ID:', id);
        return null;
      }

      console.log('Raw user_data from DB:', user.user_data);
      console.log('Type of user_data:', typeof user.user_data);

      // Если user_data это строка, пытаемся распарсить
      if (user.user_data && typeof user.user_data === 'string') {
        try {
          user.user_data = JSON.parse(user.user_data);
          console.log('Parsed user_data:', user.user_data);
        } catch (error) {
          console.error('Error parsing user_data JSON:', error);
          // Если не удалось распарсить, устанавливаем по умолчанию
          user.user_data = { notes: [] };
        }
      } else if (!user.user_data) {
        console.log('No user_data, setting default');
        user.user_data = { notes: [] };
      } else {
        console.log('user_data is already object:', user.user_data);
      }

      return user;
    } catch (error) {
      console.error('User.findById error:', error);
      throw error;
    }
  }

  // Проверка пароля
  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Обновление данных пользователя
  static async update(userId, updateData) {
    const { status, user_data } = updateData;
    const updateFields = [];
    const updateValues = [];

    if (status) {
      updateFields.push('status = ?');
      updateValues.push(status);
    }

    if (user_data) {
      updateFields.push('user_data = ?');
      updateValues.push(JSON.stringify(user_data));
    }

    if (updateFields.length === 0) {
      throw new Error('No fields to update');
    }

    const [result] = await pool.execute(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      [...updateValues, userId]
    );

    return result.affectedRows > 0;
  }

  // Получение всех пользователей
  static async findAll() {
    const [rows] = await pool.execute(
      'SELECT id, email, created_at, status, user_data FROM users ORDER BY created_at DESC'
    );

    return rows.map(user => {
      // Обрабатываем user_data для каждого пользователя
      if (user.user_data && typeof user.user_data === 'string') {
        try {
          user.user_data = JSON.parse(user.user_data);
        } catch (error) {
          console.error('Error parsing user_data JSON:', error);
          user.user_data = { notes: [] };
        }
      } else if (!user.user_data) {
        user.user_data = { notes: [] };
      }
      return user;
    });
  }
}

export default User;
