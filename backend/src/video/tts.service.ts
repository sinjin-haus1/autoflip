import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { spawn } from 'child_process';
import { mkdtemp, readFile, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';

export interface VoiceoverResult {
  audioPath: string;
  provider: 'openai' | 'macos-say';
  characters: number;
}

/**
 * Turns a narration script into a voiceover track.
 *
 * Primary provider is the OpenAI speech endpoint (config: `tts.apiKey`,
 * `tts.model`, `tts.voice`). When no API key is configured it falls back to
 * the macOS `say` binary so the pipeline still produces a usable audio bed
 * offline.
 */
@Injectable()
export class TtsService {
  private readonly logger = new Logger(TtsService.name);

  constructor(private readonly configService: ConfigService) {}

  async synthesize(script: string): Promise<VoiceoverResult> {
    const text = script.trim();
    if (!text) {
      throw new Error('Cannot synthesize an empty voiceover script');
    }

    const apiKey = this.configService.get<string>('tts.apiKey');
    const workDir = await mkdtemp(join(tmpdir(), 'autoflip-tts-'));
    const audioPath = join(workDir, 'voiceover.mp3');

    if (apiKey) {
      try {
        await this.synthesizeWithOpenAi(text, apiKey, audioPath);
        return { audioPath, provider: 'openai', characters: text.length };
      } catch (error) {
        this.logger.warn(`OpenAI TTS failed (${(error as Error).message}); falling back to local voice`);
      }
    }

    await this.synthesizeWithSay(text, audioPath);
    return { audioPath, provider: 'macos-say', characters: text.length };
  }

  private async synthesizeWithOpenAi(text: string, apiKey: string, audioPath: string): Promise<void> {
    const model = this.configService.get<string>('tts.model') || 'gpt-4o-mini-tts';
    const voice = this.configService.get<string>('tts.voice') || 'alloy';
    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model, voice, input: text, response_format: 'mp3' }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI speech API returned ${response.status}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    await rm(audioPath, { force: true });
    const { writeFile } = await import('fs/promises');
    await writeFile(audioPath, buffer);
  }

  private async synthesizeWithSay(text: string, audioPath: string): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      const child = spawn('say', ['-o', audioPath.replace(/\.mp3$/, '.aiff'), text]);
      child.on('error', (error) =>
        reject(new Error(`Local TTS unavailable: ${error.message}`)),
      );
      child.on('close', (code) =>
        code === 0 ? resolve() : reject(new Error(`say exited with code ${code}`)),
      );
    });

    // Normalise the AIFF output to mp3 so ffmpeg and Cloudinary handle it uniformly.
    await new Promise<void>((resolve, reject) => {
      const child = spawn('ffmpeg', ['-y', '-i', audioPath.replace(/\.mp3$/, '.aiff'), audioPath]);
      child.on('error', reject);
      child.on('close', (code) =>
        code === 0 ? resolve() : reject(new Error(`ffmpeg audio convert failed (${code})`)),
      );
    });

    await readFile(audioPath);
  }
}
