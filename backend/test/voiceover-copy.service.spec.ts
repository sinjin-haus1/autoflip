import { VoiceoverCopyService } from '../src/video/voiceover-copy.service';

describe('VoiceoverCopyService', () => {
  const service = new VoiceoverCopyService();

  it('builds a narration script that mentions the service and the business', () => {
    const script = service.buildScript({
      businessName: 'Sunjset Auto Spa',
      service: 'ceramic coating',
      before: 'swirled paint under the sun',
      after: 'mirror gloss finish',
    });

    expect(script).toContain('ceramic coating');
    expect(script).toContain('swirled paint under the sun');
    expect(script).toContain('mirror gloss finish');
    expect(script).toContain('Sunjset Auto Spa');
  });

  it('falls back to generic wording when no details are supplied', () => {
    const script = service.buildScript({});
    expect(script).toContain('overdue for a detail');
    expect(script).toContain('brand new');
  });

  it('builds a caption with default hashtags', () => {
    const caption = service.buildCaption({ service: 'full detail' });
    expect(caption).toContain('before vs after');
    expect(caption).toContain('#autodetailing');
    expect(caption).toContain('#beforeandafter');
  });

  it('uses custom hashtags when provided', () => {
    const caption = service.buildCaption({ hashtags: ['#custom'] });
    expect(caption).toContain('#custom');
    expect(caption).not.toContain('#autodetailing');
  });
});
