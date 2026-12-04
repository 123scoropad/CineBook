
const API_URL = import.meta.env.VITE_API_URL;

const authRequest = async (endpoint, userData) => {
  const response = await fetch(`${API_URL}/users/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Authentication failed');
  }

  return data;
};

export const registerUser = (userData) =>
  authRequest('register', userData);

export const loginUser = (userData) =>
  authRequest('login', userData);

export const saveAuth = (data) => {
  localStorage.setItem('cinebook_token', data.token);
  localStorage.setItem('cinebook_user', JSON.stringify(data.user));
};

export const getCurrentUser = () => {
  const user = localStorage.getItem('cinebook_user');

  return user ? JSON.parse(user) : null;
};

export const logoutUser = () => {
  localStorage.removeItem('cinebook_token');
  localStorage.removeItem('cinebook_user');
};
