'use client';

import * as React from 'react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { api, type User } from '@/lib/api';

export default function NewProjectPage() {
  const router = useRouter();
  const [users, setUsers] = React.useState<User[]>([]);
  const [userId, setUserId] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [name, setName] = React.useState('');
  const [businessName, setBusinessName] = React.useState('');
  const [service, setService] = React.useState('Full detail');
  const [beforeFile, setBeforeFile] = React.useState<File | null>(null);
  const [afterFile, setAfterFile] = React.useState<File | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    api
      .listUsers()
      .then((result) => {
        setUsers(result);
        if (result.length > 0) setUserId(result[0]._id);
      })
      .catch(() => undefined);
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      let ownerId = userId;
      if (!ownerId) {
        if (!email || !name) {
          throw new Error('Add your email and name so projects can be tracked');
        }
        const user = await api.createUser(email, name);
        ownerId = user._id;
      }

      const beforeImage = beforeFile ? await api.uploadImage(beforeFile) : undefined;
      const afterImage = afterFile ? await api.uploadImage(afterFile) : undefined;

      const project = await api.createProject({
        userId: ownerId,
        beforeImage,
        afterImage,
        businessName: businessName || undefined,
        service: service || undefined,
      });

      router.push(`/projects/${project._id}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      <Typography variant="h4" gutterBottom>
        New transformation
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Upload the dirty shot and the finished shot — AutoFlip builds the vertical cut.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Card variant="outlined">
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    select
                    fullWidth
                    label="Detailer account"
                    value={userId}
                    onChange={(event) => setUserId(event.target.value)}
                    helperText="Pick an existing account or create a new one below"
                  >
                    {users.map((user) => (
                      <option key={user._id} value={user._id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Business name"
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    placeholder="Sunjset Auto Spa"
                  />
                </Grid>
              </Grid>

              {!userId && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      required
                      type="email"
                      label="Your email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      required
                      label="Your name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                  </Grid>
                </Grid>
              )}

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    select
                    fullWidth
                    label="Service"
                    value={service}
                    onChange={(event) => setService(event.target.value)}
                  >
                    {[
                      'Full detail',
                      'Interior detail',
                      'Ceramic coating',
                      'Paint correction',
                      'Headlight restore',
                      'Pressure wash',
                    ].map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Before photo"
                    type="file"
                    inputProps={{ accept: 'image/*' }}
                    onChange={(event) =>
                      setBeforeFile((event.target as HTMLInputElement).files?.[0] ?? null)
                    }
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="After photo"
                    type="file"
                    inputProps={{ accept: 'image/*' }}
                    onChange={(event) =>
                      setAfterFile((event.target as HTMLInputElement).files?.[0] ?? null)
                    }
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>

              {busy && <LinearProgress />}

              <Button type="submit" variant="contained" size="large" disabled={busy}>
                Create project
              </Button>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
