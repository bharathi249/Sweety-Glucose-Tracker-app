import { env } from '../config/env.js';
import * as authService from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.nodeEnv === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.registerUser(req.validatedBody);

  res.cookie('token', token, cookieOptions);
  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser(req.validatedBody);

  res.cookie('token', token, cookieOptions);
  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: { user, token },
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  res.status(200).json({
    success: true,
    data: { user },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateUserProfile(
    req.user.id,
    req.validatedBody
  );
  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changeUserPassword(req.user.id, req.validatedBody);
  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});
