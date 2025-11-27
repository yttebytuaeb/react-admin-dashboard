import { authService } from '../../services/strapiAuth';

export const authApi = {
  login: authService.login,
  register: authService.register,
  forgotPassword: authService.forgotPassword,
  resetPassword: authService.resetPassword,
  getMe: authService.getMe,
  setToken: authService.setToken,
};