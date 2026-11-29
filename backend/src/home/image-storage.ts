import { BadRequestException } from '@nestjs/common';

import { Readable } from 'stream';
import { ReadableStream } from 'stream/web';

import * as fs from 'fs';
import * as path from 'path';

export type ImageType = 'user' | 'product';

export const IMAGE_TYPES: ImageType[] = ['user', 'product'];

export interface StoredImage {
  stream: Readable;
  contentType: string;
}

/**
 * Where the avatars live. The database only keeps the file name,
 * so moving between the two stores does not touch the rows.
 */
export abstract class ImageStorage {
  abstract save(type: ImageType, name: string, file: Buffer, contentType: string): Promise<void>;
  abstract read(type: ImageType, name: string): Promise<StoredImage | null>;
  abstract remove(type: ImageType, name: string): Promise<void>;
}

const CONTENT_TYPES = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
};

const contentTypeOf = (name: string) =>
  CONTENT_TYPES[name.split('.').pop()?.toLowerCase()] || 'application/octet-stream';

/** Local folder, for development and the docker setup */
export class DiskImageStorage extends ImageStorage {
  constructor(private root: string) {
    super();
  }

  async save(type: ImageType, name: string, file: Buffer) {
    await fs.promises.mkdir(path.join(this.root, type), { recursive: true });
    await fs.promises.writeFile(this.pathOf(type, name), file);
  }

  async read(type: ImageType, name: string) {
    const file = this.pathOf(type, name);
    if (!fs.existsSync(file)) {
      return null;
    }
    return { stream: fs.createReadStream(file), contentType: contentTypeOf(name) };
  }

  async remove(type: ImageType, name: string) {
    await fs.promises.rm(this.pathOf(type, name), { force: true });
  }

  private pathOf(type: ImageType, name: string) {
    const file = path.resolve(this.root, type, name);
    //The API validates the params before they reach here; this is the last line of defense
    if (!file.startsWith(path.resolve(this.root) + path.sep)) {
      throw new BadRequestException('Invalid image path');
    }
    return file;
  }
}

/**
 * Private Vercel Blob store: a serverless function forgets whatever it writes to disk.
 * The SDK is imported lazily so local development on older Node never loads it.
 */
export class BlobImageStorage extends ImageStorage {
  constructor(private token: string) {
    super();
  }

  private async blob() {
    return import('@vercel/blob');
  }

  async save(type: ImageType, name: string, file: Buffer, contentType: string) {
    const { put } = await this.blob();
    await put(`${type}/${name}`, file, {
      access: 'private',
      contentType,
      addRandomSuffix: false,
      allowOverwrite: true,
      token: this.token,
    });
  }

  async read(type: ImageType, name: string) {
    const { get } = await this.blob();
    const result = await get(`${type}/${name}`, { access: 'private', token: this.token });
    if (!result || result.statusCode !== 200) {
      return null;
    }
    return {
      //The Node 18 typings do not declare Readable.fromWeb; it exists at runtime since Node 17
      stream: (Readable as unknown as { fromWeb: (s: ReadableStream) => Readable }).fromWeb(
        result.stream as ReadableStream
      ),
      contentType: result.blob.contentType,
    };
  }

  async remove(type: ImageType, name: string) {
    const { del } = await this.blob();
    await del(`${type}/${name}`, { token: this.token });
  }
}
