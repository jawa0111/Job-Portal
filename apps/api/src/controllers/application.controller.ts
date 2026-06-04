import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError, catchAsync } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendEmail, emailTemplates } from '../utils/email';

export const applyToJob = catchAsync(async (req: AuthRequest, res: Response) => {
  const { jobId, coverLetter } = req.body;

  const candidate = await prisma.candidate.findUnique({
    where: { userId: req.user!.id },
    include: { user: { select: { email: true } } },
  });

  if (!candidate) throw new AppError('Candidate profile not found', 404);

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      recruiter: {
        include: { user: { select: { email: true } } },
      },
    },
  });

  if (!job) throw new AppError('Job not found', 404);
  if (!job.isActive) throw new AppError('This job is no longer accepting applications', 400);

  // Check if already applied
  const existingApp = await prisma.application.findUnique({
    where: { candidateId_jobId: { candidateId: candidate.id, jobId } },
  });

  if (existingApp) throw new AppError('You have already applied to this job', 400);

  const application = await prisma.application.create({
    data: {
      candidateId: candidate.id,
      jobId,
      coverLetter,
      resumeUrl: candidate.resumeUrl,
    },
    include: {
      job: { select: { title: true } },
    },
  });

  // Send emails
  const appSubmittedEmail = emailTemplates.applicationSubmitted(job.title, job.recruiter.companyName);
  sendEmail({ to: candidate.user.email, ...appSubmittedEmail });

  const newApplicantEmail = emailTemplates.newApplicant(
    job.title,
    `${candidate.firstName} ${candidate.lastName}`
  );
  sendEmail({ to: job.recruiter.user.email, ...newApplicantEmail });

  res.status(201).json({ success: true, data: application });
});

export const getMyApplications = catchAsync(async (req: AuthRequest, res: Response) => {
  const candidate = await prisma.candidate.findUnique({
    where: { userId: req.user!.id },
  });

  if (!candidate) throw new AppError('Candidate profile not found', 404);

  const applications = await prisma.application.findMany({
    where: { candidateId: candidate.id },
    orderBy: { createdAt: 'desc' },
    include: {
      job: {
        select: {
          title: true,
          location: true,
          type: true,
          recruiter: {
            select: { companyName: true, companyLogo: true },
          },
        },
      },
    },
  });

  res.json({ success: true, data: applications });
});

export const updateApplicationStatus = catchAsync(async (req: AuthRequest, res: Response) => {
  const { status } = req.body;

  const recruiter = await prisma.recruiter.findUnique({
    where: { userId: req.user!.id },
  });

  if (!recruiter) throw new AppError('Recruiter profile not found', 404);

  const application = await prisma.application.findUnique({
    where: { id: req.params.id },
    include: {
      job: { select: { title: true, recruiterId: true } },
      candidate: {
        select: {
          firstName: true,
          user: { select: { email: true } },
        },
      },
    },
  });

  if (!application) throw new AppError('Application not found', 404);
  if (application.job.recruiterId !== recruiter.id) {
    throw new AppError('Not authorized to update this application', 403);
  }

  const updated = await prisma.application.update({
    where: { id: req.params.id },
    data: { status },
  });

  // Send email notification
  const statusEmail = emailTemplates.applicationStatusChanged(application.job.title, status);
  sendEmail({ to: application.candidate.user.email, ...statusEmail });

  res.json({ success: true, data: updated });
});

export const withdrawApplication = catchAsync(async (req: AuthRequest, res: Response) => {
  const candidate = await prisma.candidate.findUnique({
    where: { userId: req.user!.id },
  });

  if (!candidate) throw new AppError('Candidate profile not found', 404);

  const application = await prisma.application.findFirst({
    where: { id: req.params.id, candidateId: candidate.id },
  });

  if (!application) throw new AppError('Application not found', 404);
  if (application.status === 'WITHDRAWN') {
    throw new AppError('Application already withdrawn', 400);
  }

  const updated = await prisma.application.update({
    where: { id: req.params.id },
    data: { status: 'WITHDRAWN' },
  });

  res.json({ success: true, data: updated });
});
