import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config({ path: '../../.env' });

const isCloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const localUploadsDir = path.join(__dirname, '../../uploads/resumes');

export const uploadToCloudinary = async (
  filePath: string,
  folder: string = 'job-portal/resumes'
): Promise<{ url: string; publicId: string }> => {
  if (!isCloudinaryConfigured) {
    fs.mkdirSync(localUploadsDir, { recursive: true });
    const fileName = `${Date.now()}-${path.basename(filePath)}`;
    const dest = path.join(localUploadsDir, fileName);
    fs.copyFileSync(filePath, dest);
    const baseUrl = process.env.API_PUBLIC_URL || `http://localhost:${process.env.API_PORT || 5001}`;
    return {
      url: `${baseUrl}/api/uploads/resumes/${fileName}`,
      publicId: `local:${fileName}`,
    };
  }

  const result = await cloudinary.uploader.upload(filePath, {
    folder,
    resource_type: 'raw',
    allowed_formats: ['pdf'],
  });
  return { url: result.secure_url, publicId: result.public_id };
};

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  if (publicId.startsWith('local:')) {
    const fileName = publicId.replace('local:', '');
    const filePath = path.join(localUploadsDir, fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return;
  }

  if (!isCloudinaryConfigured) return;

  await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
};

export default cloudinary;
