'use client';

import * as React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Link from 'next/link';
import { api, type Project } from '@/lib/api';
import { AppShell } from '@/components/AppShell';
import { StatusChip } from '@/components/StatusChip';

export default function DashboardPage() {
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api
      .listProjects()
      .then(setProjects)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <Typography variant="h4" gutterBottom>
        Transformation projects
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Dirty-to-pristine detailing videos for TikTok, Reels and Shorts.
      </Typography>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          Could not reach the AutoFlip API: {error}
        </Typography>
      )}

      {loading && <Typography>Loading projects…</Typography>}

      {!loading && !error && projects.length === 0 && (
        <Box sx={{ p: 4, border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
          <Typography sx={{ mb: 2 }}>
            No projects yet. Upload a before and after photo to generate your first video.
          </Typography>
          <Button component={Link} href="/projects/new" variant="contained">
            Create project
          </Button>
        </Box>
      )}

      <Stack spacing={2}>
        {projects.map((project) => (
          <Card key={project._id} variant="outlined">
            <CardContent>
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'center' }}>
                {project.afterImage && (
                  <CardMedia
                    component="img"
                    image={project.afterImage}
                    alt="After"
                    sx={{ width: 120, height: 160, borderRadius: 1, objectFit: 'cover' }}
                  />
                )}
                <Box sx={{ flexGrow: 1, minWidth: 220 }}>
                  <Typography variant="h6">
                    {project.businessName || project.service || 'Untitled project'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {project.service ?? 'Full detail'} · created {new Date(project.createdAt).toLocaleDateString()}
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <StatusChip status={project.status} />
                  </Box>
                </Box>
                <Button component={Link} href={`/projects/${project._id}`} variant="outlined">
                  Open
                </Button>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </AppShell>
  );
}
