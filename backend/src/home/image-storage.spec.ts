import { BadRequestException } from '@nestjs/common';

import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import { DiskImageStorage } from './image-storage';

describe('DiskImageStorage', () => {
  let root: string;
  let storage: DiskImageStorage;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'img-store-'));
    storage = new DiskImageStorage(root);
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('saves, reads and removes an image inside the root', async () => {
    const content = Buffer.from('fake-png');
    await storage.save('user', '1.png', content);

    const stored = await storage.read('user', '1.png');
    expect(stored?.contentType).toBe('image/png'); // content type comes from the extension
    const chunks: Buffer[] = [];
    for await (const chunk of stored.stream) {
      chunks.push(chunk as Buffer);
    }
    expect(Buffer.concat(chunks).equals(content)).toBe(true);

    await storage.remove('user', '1.png');
    expect(await storage.read('user', '1.png')).toBeNull();
  });

  it('rejects names that escape the storage root', async () => {
    //'../x.png' lands back inside the root (read just misses); '../../x.png' escapes it
    await expect(storage.read('user', '../../x.png' as never)).rejects.toBeInstanceOf(BadRequestException);
    await expect(storage.save('user', '../../x.png', Buffer.from('x'))).rejects.toBeInstanceOf(BadRequestException);
    await expect(storage.remove('user', '../../x.png' as never)).rejects.toBeInstanceOf(BadRequestException);
    expect(await storage.read('user', '../x.png' as never)).toBeNull();
  });

  it('rejects types that escape the storage root', async () => {
    await expect(storage.read('..' as never, 'x.png')).rejects.toBeInstanceOf(BadRequestException);
  });
});
