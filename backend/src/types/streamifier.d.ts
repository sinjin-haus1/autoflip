/**
 * `streamifier` ships no type declarations. Only the pieces AutoFlip uses are
 * declared here: turning a Buffer into a readable stream.
 */
declare module 'streamifier' {
  import { Readable } from 'stream';

  export function createReadStream(input: Buffer, options?: unknown): Readable;
  export function createReadStream(input: string, options?: unknown): Readable;
}
