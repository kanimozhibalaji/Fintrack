import api from "./api";

const register = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials);

  if (response.data.token) {
    localStorage.setItem("fintrack_token", response.data.token);
  }

  return response.data;
};

const getProfile = async () => {
  const response = await api.get("/users/profile");
  return response.data;
};

const changePassword = async (passwordData) => {
  const response = await api.put("/auth/change-password", passwordData);
  return response.data;
};

const logout = () => {
  localStorage.removeItem("fintrack_token");
};
const updateProfile = async (profileData) => {
  const response = await api.put("/users/profile", profileData);
  return response.data;
};
const authService = {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  changePassword,
};

export default authService;