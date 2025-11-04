import User from '../models/User.js';
import pool from '../config/database.js';

/**
 * Получение профиля текущего авторизованного пользователя
 */
export const getUserProfile = async (req, res) => {
  try {
    console.log('Get user profile for user ID:', req.user.id);

    const user = req.user;

    // Обрабатываем user_data - он может быть как строкой JSON, так и уже объектом
    let userData;
    if (user.user_data) {
      if (typeof user.user_data === 'string') {
        // Если это строка, парсим JSON
        userData = JSON.parse(user.user_data);
      } else {
        // Если это уже объект, используем как есть
        userData = user.user_data;
      }
    } else {
      // Если user_data нет, создаем пустой объект с notes
      userData = { notes: [] };
    }

    // Формируем ответ с данными пользователя
    const userProfile = {
      id: user.id,
      email: user.email,
      created_at: user.created_at,
      status: user.status || 'standard',
      user_data: userData
    };

    console.log('Sending user profile:', userProfile);

    res.json({
      success: true,
      user: userProfile
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении профиля',
      error: error.message
    });
  }
};

/**
 * Обновление профиля пользователя
 */
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, user_data } = req.body;

    const updateFields = [];
    const updateValues = [];

    if (status) {
      if (!['standard', 'premium'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Недопустимое значение статуса'
        });
      }
      updateFields.push('status = ?');
      updateValues.push(status);
    }

    if (user_data) {
      // Получаем текущие данные пользователя
      const currentUser = await User.findById(userId);

      // Обрабатываем текущие user_data
      let currentUserData;
      if (currentUser.user_data) {
        if (typeof currentUser.user_data === 'string') {
          currentUserData = JSON.parse(currentUser.user_data);
        } else {
          currentUserData = currentUser.user_data;
        }
      } else {
        currentUserData = { notes: [] };
      }

      // Мерджим с новыми данными
      const mergedUserData = { ...currentUserData, ...user_data };

      updateFields.push('user_data = ?');
      updateValues.push(JSON.stringify(mergedUserData));
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Нет данных для обновления'
      });
    }

    const [result] = await pool.execute(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      [...updateValues, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    // Получаем обновленные данные пользователя
    const updatedUser = await User.findById(userId);

    // Обрабатываем user_data для ответа
    let responseUserData;
    if (updatedUser.user_data) {
      if (typeof updatedUser.user_data === 'string') {
        responseUserData = JSON.parse(updatedUser.user_data);
      } else {
        responseUserData = updatedUser.user_data;
      }
    } else {
      responseUserData = { notes: [] };
    }

    res.json({
      success: true,
      message: 'Профиль успешно обновлен',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        created_at: updatedUser.created_at,
        status: updatedUser.status,
        user_data: responseUserData
      }
    });
  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при обновлении профиля',
      error: error.message
    });
  }
};

/**
 * Добавление текстовой заметки в массив пользователя
 */
export const addUserNote = async (req, res) => {
  try {
    const userId = req.user.id;
    const { note } = req.body;

    if (!note || typeof note !== 'string' || note.trim() === '') {
      console.log('❌ Invalid note data:', note);
      return res.status(400).json({
        success: false,
        message: 'Текст заметки обязателен и не должен быть пустым'
      });
    }

    console.log('✅ Note validation passed');

    // Получаем текущие данные пользователя
    const currentUser = await User.findById(userId);
    console.log('📋 Current user from DB:', currentUser);

    if (!currentUser) {
      console.log('❌ User not found');
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    console.log('✅ User found');

    // user_data уже должен быть объектом после findById
    let currentUserData = currentUser.user_data || {};
    console.log('📝 Current user_data:', currentUserData);

    // Инициализируем массив заметок если его нет
    if (!currentUserData.notes || !Array.isArray(currentUserData.notes)) {
      console.log('📝 Notes array not found or invalid, initializing');
      currentUserData.notes = [];
    }

    console.log('📝 Current notes:', currentUserData.notes);

    // Добавляем новую заметку с timestamp
    const newNote = {
      id: Date.now(),
      text: note.trim(),
      created_at: new Date().toISOString()
    };

    console.log('➕ Adding new note:', newNote);

    currentUserData.notes.push(newNote);

    console.log('📝 Updated user_data:', currentUserData);

    // Обновляем данные в базе - преобразуем обратно в JSON строку
    console.log('💾 Saving to database...');
    const userDataString = JSON.stringify(currentUserData);
    console.log('💾 Data to save (stringified):', userDataString);

    const [result] = await pool.execute(
      'UPDATE users SET user_data = ? WHERE id = ?',
      [userDataString, userId]
    );

    console.log('💾 Database update result:', result);
    console.log('💾 Affected rows:', result.affectedRows);

    if (result.affectedRows === 0) {
      console.log('❌ No rows affected - update failed');
      return res.status(404).json({
        success: false,
        message: 'Не удалось обновить данные пользователя'
      });
    }

    console.log('✅ Note added successfully to database');

    // Проверим, что данные действительно сохранились
    console.log('🔍 Verifying save...');
    const [verifyRows] = await pool.execute(
      'SELECT user_data FROM users WHERE id = ?',
      [userId]
    );

    if (verifyRows.length > 0) {
      console.log('🔍 Verified saved data:', verifyRows[0].user_data);
    }

    res.json({
      success: true,
      message: 'Заметка успешно добавлена',
      note: newNote,
      user_data: currentUserData
    });
  } catch (error) {
    console.error('❌ Add user note error:', error);
    console.error('❌ Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при добавлении заметки',
      error: error.message
    });
  }
};

/**
 * Удаление заметки пользователя
 */
export const deleteUserNote = async (req, res) => {
  try {
    const userId = req.user.id;
    const { noteId } = req.params;

    console.log('Delete note request:', { userId, noteId });

    // Получаем текущие данные пользователя
    const currentUser = await User.findById(userId);

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    // Обрабатываем user_data
    let currentUserData = currentUser.user_data || {};

    // Инициализируем массив заметок если его нет
    if (!currentUserData.notes || !Array.isArray(currentUserData.notes)) {
      return res.status(404).json({
        success: false,
        message: 'Заметки не найдены'
      });
    }

    // Находим индекс заметки для удаления
    const noteIndex = currentUserData.notes.findIndex(note => note.id === parseInt(noteId) || note.id == noteId);

    if (noteIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Заметка не найдена'
      });
    }

    // Удаляем заметку
    const deletedNote = currentUserData.notes.splice(noteIndex, 1)[0];

    // Обновляем данные в базе
    const [result] = await pool.execute(
      'UPDATE users SET user_data = ? WHERE id = ?',
      [JSON.stringify(currentUserData), userId]
    );

    if (result.affectedRows === 0) {
      return res.status(500).json({
        success: false,
        message: 'Не удалось обновить данные пользователя'
      });
    }

    res.json({
      success: true,
      message: 'Заметка успешно удалена',
      deleted_note: deletedNote
    });
  } catch (error) {
    console.error('Delete user note error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при удалении заметки',
      error: error.message
    });
  }
};
