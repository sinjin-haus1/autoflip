import { spawnSync } from 'child_process';
import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { FfmpegService } from '../src/video/ffmpeg.service';

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0;

describe('FfmpegService', () => {
  const service = new FfmpegService({ get: () => 'ffmpeg' } as never);
  let workDir: string;

  beforeAll(() => {
    workDir = mkdtempSync(join(tmpdir(), 'autoflip-test-'));
    for (const [name, color] of [['before', '0x6b7280'], ['after', '0x00e5c7']]) {
      spawnSync('ffmpeg', [
        '-y',
        '-f', 'lavfi',
        '-i', `color=c=${color}:s=900x1200`,
        '-frames:v', '1',
        join(workDir, `${name}.jpg`),
      ]);
    }
  });

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true });
  });

  it('renders a vertical before/after cut', async () => {
    if (!hasFfmpeg) {
      console.warn('ffmpeg not available — skipping render test');
      return;
    }

    const result = await service.renderTransition(
      join(workDir, 'before.jpg'),
      join(workDir, 'after.jpg'),
      { stillDuration: 2, crossfadeDuration: 0.5 },
    );

    expect(result.sizeBytes).toBeGreaterThan(1000);
    expect(result.durationSeconds).toBeGreaterThan(3);
  }, 120000);
});
