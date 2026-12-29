'use client';

import * as React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useParams } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { StatusChip } from '@/components/StatusChip';
import { api, type Project, type VideoJob } from '@/lib/api';

const PLATFORMS = [
  { key: 'tiktok', label: 'TikTok' },
  { key: 'instagram', label: 'Instagram Reels' },
  { key: 'youtube', label: 'YouTube Shorts' },
] as const;

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id as string;

  const [project, setProject] = React.useState<Project | null>(null);
  const [jobs, setJobs] = React.useState<VideoJob[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const refresh = React.useCallback(async () => {
    try {
      const [loadedProject, loadedJobs] = await Promise.all([
        api.getProject(projectId),
        api.listVideoJobs(projectId),
      ]);
      setProject(loadedProject);
      setJobs(loadedJobs);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [projectId]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const handleGenerate = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const job = await api.generateVideo(projectId);
      setNotice(`Video ready${job.durationSeconds ? ` (${Math.round(job.durationSeconds)}s)` : ''}.`);
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async (platform: 'tiktok' | 'instagram' | 'youtube', jobId: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await api.publishVideo(jobId, platform);
      setNotice(`${platform}: ${result.message}`);
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const latestJob = jobs[0];

  return (
    <AppShell>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          {project?.businessName || 'Project'}
        </Typography>
        {project && <StatusChip status={project.status} />}
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {notice && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Stills
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Box
                    component="img"
                    src={project?.beforeImage}
                    alt="Before"
                    sx={{ width: '100%', borderRadius: 2, bgcolor: 'background.paper' }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Before
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Box
                    component="img"
                    src={project?.afterImage}
                    alt="After"
                    sx={{ width: '100%', borderRadius: 2, bgcolor: 'background.paper' }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    After
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {project?.videoUrl && (
            <Card variant="outlined" sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Rendered video
                </Typography>
                <Box
                  component="video"
                  src={project.videoUrl}
                  controls
                  sx={{ width: '100%', maxWidth: 320, borderRadius: 2 }}
                />
                {project.caption && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    {project.caption}
                  </Typography>
                )}
              </CardContent>
            </Card>
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Generate
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Renders a 1080x1920 cut with a Ken Burns push, crossfade and AI voiceover.
              </Typography>
              <Button
                variant="contained"
                fullWidth
                onClick={handleGenerate}
                disabled={busy || !project?.beforeImage || !project?.afterImage}
              >
                {busy ? 'Working…' : 'Generate video'}
              </Button>
              {(!project?.beforeImage || !project?.afterImage) && (
                <Typography variant="caption" color="text.secondary">
                  Both a before and after photo are required.
                </Typography>
              )}
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Publish
              </Typography>
              {jobs.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  Generate a video first, then push it to your channels.
                </Typography>
              )}
              <Stack spacing={2}>
                {jobs.map((job) => (
                  <Box key={job._id}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                      <Chip size="small" label={job.status} variant="outlined" />
                      {job.durationSeconds && (
                        <Typography variant="caption" color="text.secondary">
                          {Math.round(job.durationSeconds)}s
                        </Typography>
                      )}
                    </Stack>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {PLATFORMS.map((platform) => (
                        <Button
                          key={platform.key}
                          size="small"
                          variant="outlined"
                          disabled={busy || job.status !== 'completed'}
                          onClick={() => handlePublish(platform.key, job._id)}
                        >
                          {platform.label}
                        </Button>
                      ))}
                    </Stack>
                  </Box>
                ))}
              </Stack>
              {latestJob?.error && (
                <Typography variant="caption" color="error">
                  {latestJob.error}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </AppShell>
  );
}
