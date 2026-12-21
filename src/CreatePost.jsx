import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material';
import { AddPhotoAlternate } from '@mui/icons-material';
import { api } from './api';

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function pick(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setError('Choose an image under 2 MB');
    const reader = new FileReader();
    reader.onload = () => { setImage(reader.result); setError(''); };
    reader.readAsDataURL(file);
  }

  async function submit() {
    setBusy(true);
    setError('');
    try {
      onCreated(await api('/posts', { text, image }));
      setText('');
      setImage('');
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  return (
    <Card>
      <CardContent>
        <Stack spacing={1.5}>
          <Typography fontWeight={700}>Create post</Typography>
          <TextField multiline minRows={2} placeholder="What's on your mind?" value={text}
            onChange={(e) => setText(e.target.value)} slotProps={{ htmlInput: { maxLength: 2000 } }} />
          {image && (
            <Box>
              <Box component="img" src={image} alt="Preview" sx={{ maxWidth: '100%', maxHeight: 220, borderRadius: 2 }} />
              <Button size="small" onClick={() => setImage('')}>Remove image</Button>
            </Box>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          <Stack direction="row" justifyContent="space-between">
            <Button component="label" startIcon={<AddPhotoAlternate />}>
              Photo<input hidden type="file" accept="image/*" onChange={pick} />
            </Button>
            <Button variant="contained" onClick={submit} disabled={busy || (!text.trim() && !image)}>Post</Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
