import { createReadStream } from 'node:fs';
import type { MediaKind } from '@learnverse/types';
import type { Request, Response } from 'express';
import { ForbiddenError, ValidationError } from '../../lib/errors.js';
import { successResponse } from '../../lib/response.js';
import { verifyMediaContentAccess } from './media-signing.js';
import {
  createMediaFolder,
  deleteMediaAsset,
  deleteMediaFolder,
  getMediaAsset,
  getMediaContent,
  listMediaAssets,
  listMediaFolders,
  replaceMediaAsset,
  updateMediaAsset,
  updateMediaFolder,
  uploadMediaAsset,
} from './media.service.js';

function header(req: Request, name: string) {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
}

function decodeHeader(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new ValidationError('Invalid encoded upload metadata');
  }
}

function uploadMetadata(req: Request) {
  const filename = header(req, 'x-media-filename');
  const kind = header(req, 'x-media-kind') as MediaKind | undefined;
  const mimeType = header(req, 'x-media-mime');
  const folderId = header(req, 'x-media-folder-id');
  const name = header(req, 'x-media-name');
  if (!filename || !kind || !mimeType) {
    throw new ValidationError('Filename, media kind, and MIME type are required');
  }
  if (!Buffer.isBuffer(req.body)) throw new ValidationError('A binary file body is required');
  return {
    filename: decodeHeader(filename),
    kind,
    mimeType,
    folderId: folderId || null,
    name: name ? decodeHeader(name) : undefined,
    buffer: req.body,
  };
}

export async function listMediaAssetsHandler(req: Request, res: Response) {
  const result = await listMediaAssets(req.query as never);
  res.json(successResponse(result, req.requestId));
}

export async function getMediaAssetHandler(req: Request, res: Response) {
  const result = await getMediaAsset(req.params.assetId!);
  res.json(successResponse(result, req.requestId));
}

export async function uploadMediaAssetHandler(req: Request, res: Response) {
  const result = await uploadMediaAsset({
    ...uploadMetadata(req),
    uploadedById: req.user!.sub,
  });
  res.status(201).json(successResponse(result, req.requestId));
}

export async function replaceMediaAssetHandler(req: Request, res: Response) {
  const metadata = uploadMetadata(req);
  const result = await replaceMediaAsset(req.params.assetId!, metadata);
  res.json(successResponse(result, req.requestId));
}

export async function updateMediaAssetHandler(req: Request, res: Response) {
  const result = await updateMediaAsset(req.params.assetId!, req.body);
  res.json(successResponse(result, req.requestId));
}

export async function deleteMediaAssetHandler(req: Request, res: Response) {
  const result = await deleteMediaAsset(req.params.assetId!);
  res.json(successResponse(result, req.requestId));
}

export async function mediaContentHandler(req: Request, res: Response) {
  const assetId = req.params.assetId!;
  const exp = typeof req.query.exp === 'string' ? req.query.exp : undefined;
  const sig = typeof req.query.sig === 'string' ? req.query.sig : undefined;
  if (!verifyMediaContentAccess(assetId, exp, sig)) {
    throw new ForbiddenError('Invalid or expired media content signature');
  }

  const content = await getMediaContent(assetId);
  const range = req.headers.range;
  res.setHeader('Content-Type', content.mimeType);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
  res.setHeader(
    'Content-Disposition',
    `inline; filename*=UTF-8''${encodeURIComponent(content.filename)}`,
  );

  let start = 0;
  let end = content.sizeBytes - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) {
      res.status(416).setHeader('Content-Range', `bytes */${content.sizeBytes}`).end();
      return;
    }
    start = match[1] ? Number(match[1]) : 0;
    end = match[2] ? Math.min(Number(match[2]), end) : end;
    if (start > end || start >= content.sizeBytes) {
      res.status(416).setHeader('Content-Range', `bytes */${content.sizeBytes}`).end();
      return;
    }
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${content.sizeBytes}`);
  }
  res.setHeader('Content-Length', String(end - start + 1));
  const stream = createReadStream(content.path, { start, end });
  stream.on('error', () => {
    if (!res.headersSent) res.status(404);
    res.end();
  });
  stream.pipe(res);
}

export async function listMediaFoldersHandler(req: Request, res: Response) {
  const result = await listMediaFolders();
  res.json(successResponse(result, req.requestId));
}

export async function createMediaFolderHandler(req: Request, res: Response) {
  const result = await createMediaFolder({ ...req.body, createdById: req.user!.sub });
  res.status(201).json(successResponse(result, req.requestId));
}

export async function updateMediaFolderHandler(req: Request, res: Response) {
  const result = await updateMediaFolder(req.params.folderId!, req.body);
  res.json(successResponse(result, req.requestId));
}

export async function deleteMediaFolderHandler(req: Request, res: Response) {
  const result = await deleteMediaFolder(req.params.folderId!);
  res.json(successResponse(result, req.requestId));
}
