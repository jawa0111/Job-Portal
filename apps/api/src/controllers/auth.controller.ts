import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { AppError, catchAsync } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';
import { generateTokens, verifyRefreshToken } from '../utils/jwt';

export const register = catchAsync(async (req: AuthRequest, res: Response) => {
  const { email, password, role, firstName, lastName, companyName } = req.body;

  // Check if user exists
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError('Email already registered', 400);
  }

  // Validate recruiter has company name
  if (role === 'RECRUITER' && !companyName) {
    throw new AppError('Company name is required for recruiter accounts', 400);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user with profile
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role,
      ...(role === 'CANDIDATE'
        ? {
            candidate: {
              create: { firstName, lastName },
            },
          }
        : {
            recruiter: {
              create: { firstName, lastName, companyName: companyName! },
            },
          }),
    },
    select: {
      id: true,
      email: true,
      role: true,
      candidate: { select: { firstName: true, lastName: true } },
      recruiter: { select: { firstName: true, lastName: true, companyName: true } },
    },
  });

  const tokens = generateTokens(user.id);

  res.status(201).json({
    success: true,
    data: { user, ...tokens },
  });
});

export const login = catchAsync(async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      candidate: { select: { firstName: true, lastName: true } },
      recruiter: { select: { firstName: true, lastName: true, companyName: true } },
    },
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact admin.', 403);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const tokens = generateTokens(user.id);

  const { password: _, ...userWithoutPassword } = user;

  res.json({
    success: true,
    data: { user: userWithoutPassword, ...tokens },
  });
});

export const refreshToken = catchAsync(async (req: AuthRequest, res: Response) => {
  const { refreshToken: token } = req.body;

  if (!token) {
    throw new AppError('Refresh token is required', 400);
  }

  const decoded = verifyRefreshToken(token);
  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: { id: true, isActive: true },
  });

  if (!user || !user.isActive) {
    throw new AppError('Invalid refresh token', 401);
  }

  const tokens = generateTokens(user.id);

  res.json({
    success: true,
    data: tokens,
  });
});

export const getMe = catchAsync(async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
      candidate: true,
      recruiter: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    data: user,
  });
});
