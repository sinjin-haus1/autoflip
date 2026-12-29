# AutoFlip

Faceless AI video generator for **auto detailers**. Upload a dirty shot and a
finished shot of the same vehicle; AutoFlip renders a vertical (1080×1920)
before/after transformation video with a Ken Burns push, a crossfade and an AI
voiceover, then pushes the cut to TikTok, Instagram Reels and YouTube Shorts.

The format is the one that already works on TikTok/Reels (`cartok`,
`detailtok`, `cardetailing`, `carkulture`): dirty-to-pristine transformation
videos with no face on camera.

## Repo layout

```
autoflip/
├── backend/    NestJS + MongoDB (Mongoose) + GraphQL (Apollo)
│   ├── src/video/     FFmpeg pipeline, TTS, voiceover copy, generator
│   ├── src/social/    TikTok / Instagram / YouTube publishing
│   ├── src/graphql/   Resolvers and schema types
│   ├── src/schemas/   Mongoose schemas
│   └── src/upload/    Cloudinary upload endpoints
└── frontend/   Next.js (App Router) + Material UI dashboard
```

## Backend

```bash
cd backend
npm install
npm run build
npm run start:dev     # http://localhost:3000/graphql
npm test              # unit + ffmpeg render test
```

### Environment

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection (default `mongodb://localhost:27017/autoflip`) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | image + video hosting |
| `OPENAI_API_KEY` | voiceover synthesis (falls back to macOS `say` when unset) |
| `TTS_MODEL` / `TTS_VOICE` | speech model/voice (default `gpt-4o-mini-tts` / `alloy`) |
| `FFMPEG_PATH` | ffmpeg binary (default `ffmpeg`) |
| `TIKTOK_ACCESS_TOKEN` | TikTok Content Posting API token |
| `INSTAGRAM_ACCESS_TOKEN` / `INSTAGRAM_ACCOUNT_ID` | Instagram Graph API credentials |
| `YOUTUBE_ACCESS_TOKEN` / `YOUTUBE_CHANNEL_ID` | YouTube Data API credentials |

### GraphQL API

| Operation | Purpose |
| --- | --- |
| `users` / `user` / `createUser` | detailer accounts |
| `projects(userId)` / `project(id)` / `createProject` / `deleteProject` | transformation projects |
| `videoJobs(projectId)` / `videoJob(id)` / `createVideoJob` | render jobs |
| `generateVideo(projectId, voiceoverEnabled)` | runs the full pipeline (download → TTS → ffmpeg → Cloudinary) |
| `publishVideo(input)` | publishes a finished job to TikTok / Instagram / YouTube |

### REST

| Endpoint | Purpose |
| --- | --- |
| `POST /upload/image` | multipart still upload → `{ url }` |
| `POST /upload/video` | multipart video upload → `{ url }` |

## Frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:3001
```

Point it at the backend with `NEXT_PUBLIC_API_URL` (default `http://localhost:3000`).

Screens:

- **Dashboard** (`/`) — all transformation projects with status chips.
- **New project** (`/projects/new`) — detailer account, business name, service
  type, before/after uploads (uploaded to Cloudinary through the backend).
- **Project detail** (`/projects/[id]`) — stills side by side, one-click
  *Generate video*, rendered preview, and publish buttons per platform.

## Pipeline

1. `VideoGeneratorService` downloads the before/after stills.
2. `VoiceoverCopyService` writes the narration (service, transformation,
   business name).
3. `TtsService` renders the voiceover (OpenAI speech, macOS `say` fallback).
4. `FfmpegService` renders both stills as Ken Burns clips, crossfades them,
   mixes the voiceover and writes a 1080×1920 H.264 MP4.
5. `CloudinaryService` uploads the cut and the project/job records are updated.
6. `SocialService` publishes the cut to the selected platform(s).
