import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { verifyAdminUser } from '@/lib/auth';
import { createAdminClient, createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const BUCKET = 'portfolio-assets';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_FOLDERS = new Set(['wallpaper', 'icons', 'projects', 'resume']);

const MIME_EXT_MAP: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
};

export async function POST(req: Request) {
  try {
    const authResult = await verifyAdminUser();
    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { error: 'Unauthorized: Please sign in as an administrator.' },
        { status: 401 }
      );
    }
    if (!authResult.isAdmin) {
      return NextResponse.json(
        { error: 'Forbidden: Administrator privileges required.' },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const rawFolder = String(formData.get('folder') || 'projects').trim().toLowerCase();
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'projects';

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please select a valid file to upload.' },
        { status: 400 }
      );
    }

    const ext = MIME_EXT_MAP[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed formats: PNG, JPG, WEBP, GIF, PDF.' },
        { status: 400 }
      );
    }

    if (folder === 'resume' && file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Resume uploads must be a PDF file.' },
        { status: 400 }
      );
    }

    if (folder !== 'resume' && file.type === 'application/pdf') {
      return NextResponse.json(
        { error: 'Images in this section must be PNG, JPG, WEBP, or GIF.' },
        { status: 400 }
      );
    }

    const maxBytes = file.type === 'application/pdf' ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
    if (file.size <= 0 || file.size > maxBytes) {
      const maxMb = Math.round(maxBytes / (1024 * 1024));
      return NextResponse.json(
        { error: `File size must be under ${maxMb} MB.` },
        { status: 400 }
      );
    }

    // Use server-only service role client when available; otherwise use the authenticated admin session
    const storageClient = createAdminClient() ?? (await createClient());
    if (!storageClient) {
      return NextResponse.json(
        { error: 'Supabase Storage is not configured.' },
        { status: 503 }
      );
    }

    const filePath = `${folder}/${randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await storageClient.storage
      .from(BUCKET)
      .upload(filePath, buffer, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      const msg = uploadError.message || 'Upload failed';
      const isBucketMissing =
        msg.toLowerCase().includes('bucket') || msg.toLowerCase().includes('not found');
      return NextResponse.json(
        {
          error: isBucketMissing
            ? 'Storage bucket "portfolio-assets" not found. Run supabase/migrations/20261229_site_settings_and_storage.sql or create a public bucket named "portfolio-assets" in Supabase Storage.'
            : msg,
        },
        { status: isBucketMissing ? 404 : 500 }
      );
    }

    const { data: publicData } = storageClient.storage.from(BUCKET).getPublicUrl(filePath);
    const url = publicData?.publicUrl;

    if (!url) {
      return NextResponse.json(
        { error: 'Uploaded file, but could not resolve its public URL.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ url, path: filePath });
  } catch (err: any) {
    console.error('Error in /api/admin/upload:', err);
    return NextResponse.json(
      { error: err?.message || 'Unexpected upload error.' },
      { status: 500 }
    );
  }
}
