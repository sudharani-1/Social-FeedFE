import { useState } from 'react';
import { Alert, Avatar, Box, Button, Card, CardActions, CardContent, CardHeader, Stack, TextField, Typography } from '@mui/material';
import { ChatBubbleOutline, Favorite, FavoriteBorder } from '@mui/icons-material';
import { api } from './api';

export default function PostCard({ post, username, onChange }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [liking, setLiking] = useState(false);
  const [sending, setSending] = useState(false);
  const liked = post.likes.includes(username);

  async function like() {
    setLiking(true);
    setError('');
    // Update the screen first, undo if the server fails
    onChange({ ...post, likes: liked ? post.likes.filter((u) => u !== username) : [...post.likes, username] });
    try {
      onChange(await api(`/posts/${post._id}/like`, {}));
    } catch (e) {
      onChange(post);
      setError(e.message);
    }
    setLiking(false);
  }

  async function comment(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setError('');
    try {
      onChange(await api(`/posts/${post._id}/comments`, { text }));
      setText('');
    } catch (err) {
      setError(err.message);
    }
    setSending(false);
  }

  return (
    <Card>
      <CardHeader avatar={<Avatar sx={{ bgcolor: 'primary.main' }}>{post.username[0].toUpperCase()}</Avatar>}
        title={<Typography fontWeight={700}>{post.username}</Typography>}
        subheader={new Date(post.createdAt).toLocaleString()} />
      {post.text && <CardContent sx={{ pt: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.text}</CardContent>}
      {post.image && <Box component="img" src={post.image} alt={`Posted by ${post.username}`} sx={{ width: '100%', display: 'block' }} />}
      <CardActions>
        <Button onClick={like} disabled={liking} startIcon={liked ? <Favorite color="error" /> : <FavoriteBorder />}>
          {post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}
        </Button>
        <Button onClick={() => setOpen(!open)} startIcon={<ChatBubbleOutline />}>
          {post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}
        </Button>
      </CardActions>
      <Box sx={{ px: 2, pb: 1 }}>
        {post.likes.length > 0 && <Typography variant="body2" color="text.secondary">Liked by {post.likes.join(', ')}</Typography>}
        {error && <Alert severity="error">{error}</Alert>}
        {open && (
          <Stack spacing={1} sx={{ py: 1 }}>
            {post.comments.map((c) => (
              <Typography key={c._id} variant="body2" sx={{ overflowWrap: 'anywhere' }}><b>{c.username}</b> {c.text}</Typography>
            ))}
            <Stack component="form" direction="row" spacing={1} onSubmit={comment}>
              <TextField size="small" fullWidth placeholder="Write a comment" value={text}
                onChange={(e) => setText(e.target.value)} slotProps={{ htmlInput: { maxLength: 500 } }} />
              <Button type="submit" variant="contained" disabled={sending || !text.trim()}>Send</Button>
            </Stack>
          </Stack>
        )}
      </Box>
    </Card>
  );
}
