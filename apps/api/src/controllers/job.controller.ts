import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError, catchAsync } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export const getAllJobs = catchAsync(async (req: AuthRequest, res: Response) => {
  const {
    page = '1',
    limit = '10',
    search,
    type,
    location,
    remote,
    salaryMin,
    salaryMax,
  } = req.query as Record<string, string>;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const where: any = { isActive: true };

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { recruiter: { companyName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  if (type) where.type = type;
  if (location) where.location = { contains: location, mode: 'insensitive' };
  if (remote === 'true') where.isRemote = true;
  if (salaryMin) where.salaryMin = { gte: parseInt(salaryMin) };
  if (salaryMax) where.salaryMax = { lte: parseInt(salaryMax) };

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        recruiter: {
          select: { companyName: true, companyLogo: true, location: true },
        },
        _count: { select: { applications: true } },
      },
    }),
    prisma.job.count({ where }),
  ]);

  const formattedJobs = jobs.map((job) => ({
    ...job,
    requirements: job.requirements ? job.requirements.split(',') : [],
  }));

  res.json({
    success: true,
    data: formattedJobs,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getJobById = catchAsync(async (req: AuthRequest, res: Response) => {
  const job = await prisma.job.findUnique({
    where: { id: req.params.id },
    include: {
      recruiter: {
        select: {
          id: true,
          companyName: true,
          companyDescription: true,
          companyLogo: true,
          companyWebsite: true,
          location: true,
        },
      },
      _count: { select: { applications: true } },
    },
  });

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  const formattedJob = {
    ...job,
    requirements: job.requirements ? job.requirements.split(',') : [],
  };

  res.json({ success: true, data: formattedJob });
});

export const createJob = catchAsync(async (req: AuthRequest, res: Response) => {
  const recruiter = await prisma.recruiter.findUnique({
    where: { userId: req.user!.id },
  });

  if (!recruiter) {
    throw new AppError('Recruiter profile not found', 404);
  }

  const data = { ...req.body };
  if (Array.isArray(data.requirements)) {
    data.requirements = data.requirements.join(',');
  }

  const job = await prisma.job.create({
    data: { ...data, recruiterId: recruiter.id },
    include: {
      recruiter: { select: { companyName: true } },
    },
  });

  const formattedJob = {
    ...job,
    requirements: job.requirements ? job.requirements.split(',') : [],
  };

  res.status(201).json({ success: true, data: formattedJob });
});

export const updateJob = catchAsync(async (req: AuthRequest, res: Response) => {
  const recruiter = await prisma.recruiter.findUnique({
    where: { userId: req.user!.id },
  });

  if (!recruiter) throw new AppError('Recruiter profile not found', 404);

  const job = await prisma.job.findFirst({
    where: { id: req.params.id, recruiterId: recruiter.id },
  });

  if (!job) throw new AppError('Job not found or not authorized', 404);

  const data = { ...req.body };
  if (Array.isArray(data.requirements)) {
    data.requirements = data.requirements.join(',');
  }

  const updated = await prisma.job.update({
    where: { id: req.params.id },
    data,
  });

  const formattedJob = {
    ...updated,
    requirements: updated.requirements ? updated.requirements.split(',') : [],
  };

  res.json({ success: true, data: formattedJob });
});

export const deleteJob = catchAsync(async (req: AuthRequest, res: Response) => {
  const recruiter = await prisma.recruiter.findUnique({
    where: { userId: req.user!.id },
  });

  if (!recruiter) throw new AppError('Recruiter profile not found', 404);

  const job = await prisma.job.findFirst({
    where: { id: req.params.id, recruiterId: recruiter.id },
  });

  if (!job) throw new AppError('Job not found or not authorized', 404);

  await prisma.job.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Job deleted' });
});

export const getMyJobs = catchAsync(async (req: AuthRequest, res: Response) => {
  const recruiter = await prisma.recruiter.findUnique({
    where: { userId: req.user!.id },
  });

  if (!recruiter) throw new AppError('Recruiter profile not found', 404);

  const jobs = await prisma.job.findMany({
    where: { recruiterId: recruiter.id },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { applications: true } } },
  });

  const formattedJobs = jobs.map((job) => ({
    ...job,
    requirements: job.requirements ? job.requirements.split(',') : [],
  }));

  res.json({ success: true, data: formattedJobs });
});

export const getJobApplicants = catchAsync(async (req: AuthRequest, res: Response) => {
  const recruiter = await prisma.recruiter.findUnique({
    where: { userId: req.user!.id },
  });

  if (!recruiter) throw new AppError('Recruiter profile not found', 404);

  const job = await prisma.job.findFirst({
    where: { id: req.params.id, recruiterId: recruiter.id },
  });

  if (!job) throw new AppError('Job not found or not authorized', 404);

  const applications = await prisma.application.findMany({
    where: { jobId: req.params.id },
    orderBy: { createdAt: 'desc' },
    include: {
      candidate: {
        select: {
          firstName: true,
          lastName: true,
          headline: true,
          skills: true,
          resumeUrl: true,
          avatarUrl: true,
          location: true,
          user: { select: { email: true } },
        },
      },
    },
  });

  const formattedApplications = applications.map((app) => {
    if (app.candidate) {
      return {
        ...app,
        candidate: {
          ...app.candidate,
          skills: app.candidate.skills ? app.candidate.skills.split(',') : [],
        },
      };
    }
    return app;
  });

  res.json({ success: true, data: formattedApplications });
});
