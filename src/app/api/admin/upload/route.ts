import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { verifyAdminUser } from '@/lib/auth';
import { createAdminClient, createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const BUCKET = 'portfolio-assets';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

const ALLOWED_FOLDERS = new Set(['wallpaper', 'icons', 'projects', 'resume', 'videos']);

const MIME_EXT_MAP: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/ogg': 'ogv',
};

const isVideoMime = (mime: string) => mime.startsWith('video/');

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
        {
          error:
            folder === 'videos'
              ? 'Unsupported video format. Allowed formats: MP4, WebM, MOV, OGV.'
              : 'Unsupported file type. Allowed formats: PNG, JPG, WEBP, GIF, PDF.',
        },
        { status: 400 }
      );
    }

    if (folder === 'resume' && file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Resume uploads must be a PDF file.' },
        { status: 400 }
      );
    }

    if (folder === 'videos' && !isVideoMime(file.type)) {
      return NextResponse.json(
        { error: 'Window video uploads must be MP4, WebM, MOV, or OGV.' },
        { status: 400 }
      );
    }

    if (folder !== 'videos' && isVideoMime(file.type)) {
      return NextResponse.json(
        { error: 'Videos can only be uploaded in the Window Video section.' },
        { status: 400 }
      );
    }

    if (folder !== 'resume' && file.type === 'application/pdf') {
      return NextResponse.json(
        { error: 'Images in this section must be PNG, JPG, WEBP, or GIF.' },
        { status: 400 }
      );
    }

    const maxBytes = isVideoMime(file.type)
      ? MAX_VIDEO_BYTES
      : file.type === 'application/pdf'
      ? MAX_PDF_BYTES
      : MAX_IMAGE_BYTES;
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
      const lower = msg.toLowerCase();
      const isBucketMissing = lower.includes('bucket') || lower.includes('not found');
      const isMimeRejected = lower.includes('mime') || lower.includes('not supported');
      const isTooLarge = lower.includes('maximum allowed size') || lower.includes('exceeded');
      return NextResponse.json(
        {
          error: isBucketMissing
            ? 'Storage bucket "portfolio-assets" not found. Run supabase/migrations/20261229_site_settings_and_storage.sql or create a public bucket named "portfolio-assets" in Supabase Storage.'
            : isMimeRejected
            ? `Supabase Storage rejected "${file.type}". Add video MIME types (video/mp4, video/webm, video/quicktime, video/ogg) to the "portfolio-assets" bucket settings, or paste a hosted video URL.`
            : isTooLarge
            ? `Video exceeds your Supabase Storage bucket size limit. Increase the limit on "portfolio-assets" or paste a hosted video URL.`
            : msg,
        },
        { status: isBucketMissing ? 404 : isMimeRejected || isTooLarge ? 400 : 500 }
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
