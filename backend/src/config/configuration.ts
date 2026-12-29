export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/autoflip',
  },
  cloudinary: {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  },
  video: {
    ffmpegPath: process.env.FFMPEG_PATH || 'ffmpeg',
    outputFormat: process.env.VIDEO_OUTPUT_FORMAT || 'mp4',
  },
  tts: {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.TTS_MODEL || 'gpt-4o-mini-tts',
    voice: process.env.TTS_VOICE || 'alloy',
  },
  social: {
    tiktokAccessToken: process.env.TIKTOK_ACCESS_TOKEN,
    instagramAccessToken: process.env.INSTAGRAM_ACCESS_TOKEN,
    instagramAccountId: process.env.INSTAGRAM_ACCOUNT_ID,
    youtubeAccessToken: process.env.YOUTUBE_ACCESS_TOKEN,
    youtubeChannelId: process.env.YOUTUBE_CHANNEL_ID,
  },
});
