import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@jobportal.com' },
    update: {},
    create: {
      email: 'admin@jobportal.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin created:', admin.email);

  // Create sample Recruiter
  const recruiterPassword = await bcrypt.hash('recruiter123', 12);
  const recruiterUser = await prisma.user.upsert({
    where: { email: 'recruiter@techcorp.com' },
    update: {},
    create: {
      email: 'recruiter@techcorp.com',
      password: recruiterPassword,
      role: 'RECRUITER',
      recruiter: {
        create: {
          firstName: 'Sarah',
          lastName: 'Mueller',
          companyName: 'TechCorp GmbH',
          companyDescription: 'Leading technology company in Berlin specializing in enterprise software solutions.',
          companyWebsite: 'https://techcorp.de',
          location: 'Berlin, Germany',
        },
      },
    },
    include: { recruiter: true },
  });
  console.log('✅ Recruiter created:', recruiterUser.email);

  // Create another recruiter
  const recruiter2Password = await bcrypt.hash('recruiter123', 12);
  const recruiterUser2 = await prisma.user.upsert({
    where: { email: 'hr@innovate.de' },
    update: {},
    create: {
      email: 'hr@innovate.de',
      password: recruiter2Password,
      role: 'RECRUITER',
      recruiter: {
        create: {
          firstName: 'Max',
          lastName: 'Schmidt',
          companyName: 'Innovate Solutions',
          companyDescription: 'Digital transformation consultancy helping businesses modernize their tech stack.',
          companyWebsite: 'https://innovate.de',
          location: 'Munich, Germany',
        },
      },
    },
    include: { recruiter: true },
  });
  console.log('✅ Recruiter 2 created:', recruiterUser2.email);

  // Create sample Candidate
  const candidatePassword = await bcrypt.hash('candidate123', 12);
  const candidateUser = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      password: candidatePassword,
      role: 'CANDIDATE',
      candidate: {
        create: {
          firstName: 'John',
          lastName: 'Doe',
          headline: 'Full Stack Developer | React & Node.js',
          bio: 'Passionate developer with 5 years of experience building scalable web applications.',
          skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'AWS'].join(','),
          location: 'Frankfurt, Germany',
          experience: {
            create: [
              {
                title: 'Senior Frontend Developer',
                company: 'Digital Agency GmbH',
                location: 'Frankfurt, Germany',
                startDate: new Date('2022-01-01'),
                current: true,
                description: 'Leading the frontend team in building modern web applications using React and Next.js.',
              },
              {
                title: 'Full Stack Developer',
                company: 'StartUp Inc.',
                location: 'Berlin, Germany',
                startDate: new Date('2019-06-01'),
                endDate: new Date('2021-12-31'),
                description: 'Built and maintained multiple SaaS products using Node.js and React.',
              },
            ],
          },
          education: {
            create: [
              {
                institution: 'Technical University of Munich',
                degree: 'Master of Science',
                fieldOfStudy: 'Computer Science',
                startDate: new Date('2017-10-01'),
                endDate: new Date('2019-05-31'),
                grade: '1.5',
              },
            ],
          },
        },
      },
    },
    include: { candidate: true },
  });
  console.log('✅ Candidate created:', candidateUser.email);

  // Create sample jobs
  if (recruiterUser.recruiter) {
    const jobs = await Promise.all([
      prisma.job.create({
        data: {
          recruiterId: recruiterUser.recruiter.id,
          title: 'Senior React Developer',
          description: 'We are looking for an experienced React developer to join our team and help build the next generation of our enterprise platform. You will work with a modern tech stack including React 18, TypeScript, and GraphQL.',
          requirements: ['5+ years React experience', 'TypeScript proficiency', 'GraphQL knowledge', 'Testing experience (Jest/Cypress)', 'CI/CD familiarity'].join(','),
          salaryMin: 70000,
          salaryMax: 95000,
          currency: 'EUR',
          location: 'Berlin, Germany',
          type: 'FULL_TIME',
          isRemote: true,
        },
      }),
      prisma.job.create({
        data: {
          recruiterId: recruiterUser.recruiter.id,
          title: 'Backend Engineer (Node.js)',
          description: 'Join our backend team to design and implement scalable microservices. You will be responsible for building RESTful APIs, managing databases, and ensuring system reliability.',
          requirements: ['3+ years Node.js', 'PostgreSQL experience', 'Docker & Kubernetes', 'Microservices architecture', 'API design'].join(','),
          salaryMin: 65000,
          salaryMax: 85000,
          currency: 'EUR',
          location: 'Berlin, Germany',
          type: 'FULL_TIME',
          isRemote: false,
        },
      }),
      prisma.job.create({
        data: {
          recruiterId: recruiterUser.recruiter.id,
          title: 'DevOps Intern',
          description: 'Great opportunity for students to learn DevOps practices in a real-world environment. You will help maintain our CI/CD pipelines and cloud infrastructure.',
          requirements: ['Basic Linux knowledge', 'Git proficiency', 'Interest in cloud computing', 'Currently enrolled in CS program'].join(','),
          salaryMin: 1200,
          salaryMax: 1800,
          currency: 'EUR',
          location: 'Berlin, Germany',
          type: 'INTERNSHIP',
          isRemote: true,
        },
      }),
    ]);
    console.log(`✅ ${jobs.length} jobs created for TechCorp`);
  }

  if (recruiterUser2.recruiter) {
    const jobs2 = await Promise.all([
      prisma.job.create({
        data: {
          recruiterId: recruiterUser2.recruiter.id,
          title: 'Full Stack Developer (Java/React)',
          description: 'We need a full stack developer to work on our digital transformation projects. You will be building applications using Spring Boot and React for enterprise clients.',
          requirements: ['Java/Spring Boot', 'React/Angular', 'SQL databases', 'Agile methodology', 'German language (B2+)'].join(','),
          salaryMin: 60000,
          salaryMax: 80000,
          currency: 'EUR',
          location: 'Munich, Germany',
          type: 'FULL_TIME',
          isRemote: false,
        },
      }),
      prisma.job.create({
        data: {
          recruiterId: recruiterUser2.recruiter.id,
          title: 'UX/UI Designer',
          description: 'Design beautiful and intuitive user interfaces for our consulting projects. Work closely with developers and product managers to deliver exceptional user experiences.',
          requirements: ['Figma proficiency', 'Design system experience', 'User research skills', 'Portfolio required', 'Communication skills'].join(','),
          salaryMin: 55000,
          salaryMax: 75000,
          currency: 'EUR',
          location: 'Munich, Germany',
          type: 'FULL_TIME',
          isRemote: true,
        },
      }),
    ]);
    console.log(`✅ ${jobs2.length} jobs created for Innovate Solutions`);
  }

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
