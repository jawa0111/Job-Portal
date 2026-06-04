import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError, catchAsync } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';
import { uploadToCloudinary, deleteFromCloudinary } from '../utils/cloudinary';
import fs from 'fs';

export const getProfile = catchAsync(async (req: AuthRequest, res: Response) => {
  const candidate = await prisma.candidate.findUnique({
    where: { userId: req.user!.id },
    include: {
      experience: { orderBy: { startDate: 'desc' } },
      education: { orderBy: { startDate: 'desc' } },
      user: { select: { email: true } },
    },
  });

  if (!candidate) {
    throw new AppError('Candidate profile not found', 404);
  }

  const formattedCandidate = {
    ...candidate,
    skills: candidate.skills ? candidate.skills.split(',') : [],
  };

  res.json({ success: true, data: formattedCandidate });
});

export const updateProfile = catchAsync(async (req: AuthRequest, res: Response) => {
  const data = { ...req.body };
  if (Array.isArray(data.skills)) {
    data.skills = data.skills.join(',');
  }

  const candidate = await prisma.candidate.update({
    where: { userId: req.user!.id },
    data,
    include: {
      experience: { orderBy: { startDate: 'desc' } },
      education: { orderBy: { startDate: 'desc' } },
    },
  });

  const formattedCandidate = {
    ...candidate,
    skills: candidate.skills ? candidate.skills.split(',') : [],
  };

  res.json({ success: true, data: formattedCandidate });
});

export const uploadResume = catchAsync(async (req: AuthRequest, res: Response) => {
  if (!req.file) {
    throw new AppError('No file uploaded', 400);
  }

  // Get existing candidate to check for old resume
  const existing = await prisma.candidate.findUnique({
    where: { userId: req.user!.id },
    select: { resumePublicId: true },
  });

  // Delete old resume from cloudinary if exists
  if (existing?.resumePublicId) {
    await deleteFromCloudinary(existing.resumePublicId);
  }

  // Upload to cloudinary
  const { url, publicId } = await uploadToCloudinary(req.file.path);

  // Clean up local file
  fs.unlinkSync(req.file.path);

  // Update candidate
  const candidate = await prisma.candidate.update({
    where: { userId: req.user!.id },
    data: { resumeUrl: url, resumePublicId: publicId },
  });

  res.json({ success: true, data: { resumeUrl: candidate.resumeUrl } });
});

export const deleteResume = catchAsync(async (req: AuthRequest, res: Response) => {
  const candidate = await prisma.candidate.findUnique({
    where: { userId: req.user!.id },
    select: { resumePublicId: true },
  });

  if (candidate?.resumePublicId) {
    await deleteFromCloudinary(candidate.resumePublicId);
  }

  await prisma.candidate.update({
    where: { userId: req.user!.id },
    data: { resumeUrl: null, resumePublicId: null },
  });

  res.json({ success: true, message: 'Resume deleted' });
});

export const addExperience = catchAsync(async (req: AuthRequest, res: Response) => {
  const candidate = await prisma.candidate.findUnique({
    where: { userId: req.user!.id },
  });

  if (!candidate) throw new AppError('Profile not found', 404);

  const experience = await prisma.experience.create({
    data: { ...req.body, candidateId: candidate.id },
  });

  res.status(201).json({ success: true, data: experience });
});

export const updateExperience = catchAsync(async (req: AuthRequest, res: Response) => {
  const candidate = await prisma.candidate.findUnique({ where: { userId: req.user!.id } });
  if (!candidate) throw new AppError('Profile not found', 404);

  const experience = await prisma.experience.findFirst({
    where: { id: req.params.id, candidateId: candidate.id },
  });
  if (!experience) throw new AppError('Experience not found', 404);

  const updated = await prisma.experience.update({
    where: { id: req.params.id },
    data: req.body,
  });

  res.json({ success: true, data: updated });
});

export const deleteExperience = catchAsync(async (req: AuthRequest, res: Response) => {
  const candidate = await prisma.candidate.findUnique({ where: { userId: req.user!.id } });
  if (!candidate) throw new AppError('Profile not found', 404);

  const experience = await prisma.experience.findFirst({
    where: { id: req.params.id, candidateId: candidate.id },
  });
  if (!experience) throw new AppError('Experience not found', 404);

  await prisma.experience.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Experience deleted' });
});

export const addEducation = catchAsync(async (req: AuthRequest, res: Response) => {
  const candidate = await prisma.candidate.findUnique({ where: { userId: req.user!.id } });
  if (!candidate) throw new AppError('Profile not found', 404);

  const education = await prisma.education.create({
    data: { ...req.body, candidateId: candidate.id },
  });

  res.status(201).json({ success: true, data: education });
});

export const updateEducation = catchAsync(async (req: AuthRequest, res: Response) => {
  const candidate = await prisma.candidate.findUnique({ where: { userId: req.user!.id } });
  if (!candidate) throw new AppError('Profile not found', 404);

  const education = await prisma.education.findFirst({
    where: { id: req.params.id, candidateId: candidate.id },
  });
  if (!education) throw new AppError('Education not found', 404);

  const updated = await prisma.education.update({
    where: { id: req.params.id },
    data: req.body,
  });

  res.json({ success: true, data: updated });
});

export const deleteEducation = catchAsync(async (req: AuthRequest, res: Response) => {
  const candidate = await prisma.candidate.findUnique({ where: { userId: req.user!.id } });
  if (!candidate) throw new AppError('Profile not found', 404);

  const education = await prisma.education.findFirst({
    where: { id: req.params.id, candidateId: candidate.id },
  });
  if (!education) throw new AppError('Education not found', 404);

  await prisma.education.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Education deleted' });
});
