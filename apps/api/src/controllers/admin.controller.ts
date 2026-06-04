import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError, catchAsync } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export const getAllUsers = catchAsync(async (req: AuthRequest, res: Response) => {
  const { page = '1', limit = '10', role, search } = req.query as Record<string, string>;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const where: any = {};
  if (role) where.role = role;
  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { candidate: { firstName: { contains: search, mode: 'insensitive' } } },
      { candidate: { lastName: { contains: search, mode: 'insensitive' } } },
      { recruiter: { firstName: { contains: search, mode: 'insensitive' } } },
      { recruiter: { companyName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        candidate: { select: { firstName: true, lastName: true } },
        recruiter: { select: { firstName: true, lastName: true, companyName: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  res.json({
    success: true,
    data: users,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const toggleUserStatus = catchAsync(async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
  });

  if (!user) throw new AppError('User not found', 404);
  if (user.role === 'ADMIN') throw new AppError('Cannot deactivate admin accounts', 400);

  const updated = await prisma.user.update({
    where: { id: req.params.id },
    data: { isActive: !user.isActive },
    select: { id: true, email: true, isActive: true },
  });

  res.json({ success: true, data: updated });
});

export const deleteUser = catchAsync(async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
  });

  if (!user) throw new AppError('User not found', 404);
  if (user.role === 'ADMIN') throw new AppError('Cannot delete admin accounts', 400);

  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'User deleted' });
});

export const getAllJobsAdmin = catchAsync(async (req: AuthRequest, res: Response) => {
  const { page = '1', limit = '10', search } = req.query as Record<string, string>;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const where: any = {};
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { recruiter: { companyName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        recruiter: { select: { companyName: true, firstName: true, lastName: true } },
        _count: { select: { applications: true } },
      },
    }),
    prisma.job.count({ where }),
  ]);

  res.json({
    success: true,
    data: jobs,
    pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
  });
});

export const deleteJobAdmin = catchAsync(async (req: AuthRequest, res: Response) => {
  const job = await prisma.job.findUnique({ where: { id: req.params.id } });
  if (!job) throw new AppError('Job not found', 404);

  await prisma.job.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Job deleted' });
});

export const getStats = catchAsync(async (_req: AuthRequest, res: Response) => {
  const [totalUsers, totalJobs, totalApplications, usersByRole, recentApplications] =
    await Promise.all([
      prisma.user.count(),
      prisma.job.count(),
      prisma.application.count(),
      prisma.user.groupBy({ by: ['role'], _count: { role: true } }),
      prisma.application.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          candidate: { select: { firstName: true, lastName: true } },
          job: { select: { title: true, recruiter: { select: { companyName: true } } } },
        },
      }),
    ]);

  const activeJobs = await prisma.job.count({ where: { isActive: true } });

  const applicationsByStatus = await prisma.application.groupBy({
    by: ['status'],
    _count: { status: true },
  });

  res.json({
    success: true,
    data: {
      totalUsers,
      totalJobs,
      activeJobs,
      totalApplications,
      usersByRole: usersByRole.reduce((acc: any, item) => {
        acc[item.role] = item._count.role;
        return acc;
      }, {}),
      applicationsByStatus: applicationsByStatus.reduce((acc: any, item) => {
        acc[item.status] = item._count.status;
        return acc;
      }, {}),
      recentApplications,
    },
  });
});
