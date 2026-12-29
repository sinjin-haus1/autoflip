import { Injectable } from '@nestjs/common';

/**
 * Narration scripts for auto detailing transformations.
 * Auto detailers publish short "dirty to pristine" before/after videos on
 * TikTok, Reels and Shorts — the voiceover names the transformation so the
 * viewer wants to see the result.
 */
@Injectable()
export class VoiceoverCopyService {
  buildScript(options: { businessName?: string; service?: string; before?: string; after?: string }): string {
    const business = options.businessName?.trim();
    const service = options.service?.trim() || 'full detail';
    const before = options.before?.trim() || 'this car was overdue for a detail';
    const after = options.after?.trim() || 'now it looks brand new';

    const lines = [
      `Watch this ${service} transform a car in seconds.`,
      `Before: ${before}.`,
      `After: ${after}.`,
      business ? `${business} is ready for you. Save this for your next detail.` : 'Save this for your next detail.',
    ];

    return lines.join(' ');
  }

  /** Short caption + hashtag bundle for the social publish step. */
  buildCaption(options: { businessName?: string; service?: string; hashtags?: string[] }): string {
    const base = options.service?.trim()
      ? `${options.service} transformation — before vs after`
      : 'Before vs after — full detailing transformation';

    const defaultTags = ['#autodetailing', '#cardetailing', '#detailtok', '#cartok', '#beforeandafter'];
    const tags = options.hashtags?.length ? options.hashtags : defaultTags;

    return [base, ...tags].join(' ');
  }
}
