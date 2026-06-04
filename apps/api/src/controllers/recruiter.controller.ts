import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError, catchAsync } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export const getProfile = catchAsync(async (req: AuthRequest, res: Response) => {
  const recruiter = await prisma.recruiter.findUnique({
    where: { userId: req.user!.id },
    include: {
      user: { select: { email: true } },
      jobs: {
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { applications: true } } },
      },
    },
  });

  if (!recruiter) {
    throw new AppError('Recruiter profile not found', 404);
  }

  res.json({ success: true, data: recruiter });
});

export const updateProfile = catchAsync(async (req: AuthRequest, res: Response) => {
  const recruiter = await prisma.recruiter.update({
    where: { userId: req.user!.id },
    data: req.body,
  });

  res.json({ success: true, data: recruiter });
});
