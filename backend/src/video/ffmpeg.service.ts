import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { spawn } from 'child_process';
import { mkdtemp, readdir, readFile, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { promisify } from 'util';

export interface TransitionOptions {
  /** Duration of each still image in the final cut (seconds). */
  stillDuration?: number;
  /** Crossfade duration between the before and after stills (seconds). */
  crossfadeDuration?: number;
  /** Voiceover narration, if present, is mixed over the cut. */
  voiceoverPath?: string;
  /** Rendered width/height of the vertical (9:16) output. */
  width?: number;
  height?: number;
}

export interface RenderResult {
  outputPath: string;
  durationSeconds: number;
  sizeBytes: number;
}

/**
 * Renders the AutoFlip core cut: a vertical before/after transformation video
 * with a slow Ken Burns push on both stills, a crossfade transition and an
 * optional voiceover track mixed to the audio bed.
 */
@Injectable()
export class FfmpegService {
  private readonly logger = new Logger(FfmpegService.name);

  constructor(private readonly configService: ConfigService) {}

  get ffmpegPath(): string {
    return this.configService.get<string>('video.ffmpegPath') || 'ffmpeg';
  }

  async renderTransition(
    beforeImagePath: string,
    afterImagePath: string,
    options: TransitionOptions = {},
  ): Promise<RenderResult> {
    const width = options.width ?? 1080;
    const height = options.height ?? 1920;
    const stillDuration = options.stillDuration ?? 3;
    const crossfade = options.crossfadeDuration ?? 0.8;

    const workDir = await mkdtemp(join(tmpdir(), 'autoflip-'));
    const outputPath = join(workDir, 'autoflip-cut.mp4');

    try {
      const beforeClip = join(workDir, 'before.mp4');
      const afterClip = join(workDir, 'after.mp4');

      await this.renderStill(beforeImagePath, beforeClip, width, height, stillDuration, 'in');
      await this.renderStill(afterImagePath, afterClip, width, height, stillDuration, 'out');

      const fadeOut = Math.max(0.1, stillDuration - crossfade);
      const filters = [
        `[0:v][1:v]xfade=transition=fade:duration=${crossfade}:offset=${fadeOut}[v]`,
        '[v]format=yuv420p[vout]',
      ].join(';');

      const args = [
        '-y',
        '-i', beforeClip,
        '-i', afterClip,
      ];

      if (options.voiceoverPath) {
        args.push('-i', options.voiceoverPath);
      } else {
        args.push('-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100');
      }

      args.push(
        '-filter_complex', filters,
        '-map', '[vout]',
        '-map', '2:a',
        '-c:a', 'aac',
        '-shortest',
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-r', '30',
        '-movflags', '+faststart',
        outputPath,
      );

      await this.run(args);

      const { size } = await readFile(outputPath).then((buf) => ({ size: buf.length }));
      const durationSeconds = await this.probeDuration(outputPath);

      return { outputPath, durationSeconds, sizeBytes: size };
    } catch (error) {
      this.logger.error(`Failed to render transition: ${(error as Error).message}`);
      await rm(workDir, { recursive: true, force: true });
      throw error;
    }
  }

  /** Renders a single still image into a short Ken Burns clip. */
  private async renderStill(
    imagePath: string,
    outputPath: string,
    width: number,
    height: number,
    duration: number,
    direction: 'in' | 'out',
  ): Promise<void> {
    const zoomExpr =
      direction === 'in'
        ? `zoompan=z='min(zoom+0.0015,1.25)':d=${Math.round(duration * 30)}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${width}x${height}:fps=30`
        : `zoompan=z='if(eq(on,0),1.25,max(zoom-0.0015,1.0))':d=${Math.round(duration * 30)}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${width}x${height}:fps=30`;

    const args = [
      '-y',
      '-loop', '1',
      '-i', imagePath,
      '-t', String(duration),
      '-vf', `scale=${width * 2}:${height * 2}:force_original_aspect_ratio=increase,crop=${width * 2}:${height * 2},${zoomExpr},format=yuv420p`,
      '-r', '30',
      '-c:v', 'libx264',
      '-preset', 'medium',
      outputPath,
    ];

    await this.run(args);
  }

  async probeDuration(filePath: string): Promise<number> {
    const args = [
      '-i', filePath,
      '-f', 'null',
      '-',
    ];
    try {
      const { stderr } = await this.run(args, { allowFailure: true });
      const match = /time=(\d+):(\d+):(\d+\.\d+)/.exec(stderr);
      if (!match) return 0;
      const [, h, m, s] = match;
      return Number(h) * 3600 + Number(m) * 60 + Number(s);
    } catch {
      return 0;
    }
  }

  private run(args: string[], opts: { allowFailure?: boolean } = {}): Promise<{ stdout: string; stderr: string }> {
    return new Promise((resolve, reject) => {
      const child = spawn(this.ffmpegPath, args);
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (d) => (stdout += d.toString()));
      child.stderr.on('data', (d) => (stderr += d.toString()));
      child.on('error', reject);
      child.on('close', (code) => {
        if (code !== 0 && !opts.allowFailure) {
          reject(new Error(`ffmpeg exited with code ${code}: ${stderr.split('\n').slice(-8).join('\n')}`));
          return;
        }
        resolve({ stdout, stderr });
      });
    });
  }

  /** Lists the rendered artifacts in a working directory (test/debug helper). */
  async listArtifacts(workDir: string): Promise<string[]> {
    return readdir(workDir);
  }
}
