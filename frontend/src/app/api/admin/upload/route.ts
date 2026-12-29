import { randomBytes } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { getServerSessionUser } from '@/lib/server-auth';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/avif': 'avif',
};

const ALLOWED_FOLDERS = new Set([
  'destinations',
  'heroes',
  'nearby',
  'packages',
  'fleet',
  'drivers',
  'guides',
]);

export async function POST(request: Request) {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } },
      { status: 401 }
    );
  }

  if (
    user.role !== 'SUPER_ADMIN' &&
    user.role !== 'AGENCY_ADMIN' &&
    user.role !== 'MANAGER'
  ) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'Manager or Admin access required.' } },
      { status: 403 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const rawFolder = formData.get('folder');
    const folder =
      typeof rawFolder === 'string' && ALLOWED_FOLDERS.has(rawFolder)
        ? rawFolder
        : 'destinations';

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_FILE', message: 'Please choose an image file.' } },
        { status: 400 }
      );
    }

    const ext = ALLOWED_MIME_TO_EXT[file.type];
    if (!ext) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'UNSUPPORTED_TYPE',
            message: 'Only WebP, JPG, PNG, and AVIF images are supported.',
          },
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: 'Image must be smaller than 5 MB.',
          },
        },
        { status: 400 }
      );
    }

    const uniqueName = `${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`;
    const targetDir = path.join(process.cwd(), 'public', 'images', 'uploads', folder);
    await mkdir(targetDir, { recursive: true });

    const arrayBuffer = await file.arrayBuffer();
    await writeFile(path.join(targetDir, uniqueName), Buffer.from(arrayBuffer));

    const publicUrl = `/images/uploads/${folder}/${uniqueName}`;
    return NextResponse.json({ success: true, data: { url: publicUrl } }, { status: 201 });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'UPLOAD_FAILED', message: 'Could not save uploaded image.' },
      },
      { status: 500 }
    );
  }
}
