import { api } from '../utils/api';

export const getAllUsers = async (page = 1, limit = 50) => {
  try {
    const response = await api.get('/admin/get_all', {
      params: { page, limit }
    });
    
    if (response.data.success) {
      return {
        users: response.data.data,
        pagination: response.data.pagination
      };
    } else {
      throw new Error('Failed to fetch users');
    }
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};
