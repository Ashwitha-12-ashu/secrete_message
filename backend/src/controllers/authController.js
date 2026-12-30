import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';
import { env } from '../config/env.js';
import { AUTH_COOKIE_NAME } from '../utils/constants.js';

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
    path: '/',
  };
}

export async function loginAdmin(req, res, next) {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const admin = await Admin.findOne({ username }).select('+passwordHash');
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    const token = jwt.sign(
      { sub: String(admin._id), role: admin.role },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

    return res.json({
      success: true,
      message: 'Signed in successfully.',
      admin: {
        id: String(admin._id),
        username: admin.username,
        displayName: admin.displayName,
        role: admin.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export function logoutAdmin(req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    path: '/',
  });
  return res.json({
    success: true,
    message: 'Signed out successfully.',
  });
}

export function getCurrentAdmin(req, res) {
  return res.json({
    success: true,
    admin: req.admin,
  });
}
