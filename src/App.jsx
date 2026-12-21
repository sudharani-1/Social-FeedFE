import { useEffect, useState } from 'react';
import { Alert, AppBar, Button, Container, Stack, Toolbar, Typography } from '@mui/material';
import { api } from './api';
import Auth from './Auth.jsx';
import CreatePost from './CreatePost.jsx';
import PostCard from './PostCard.jsx';

export default function App() {
  const [username, setUsername] = useState(localStorage.getItem('username'));
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function load(before) {
    setLoading(true);
    setError('');
    try {
      const data = await api('/posts' + (before ? `?before=${before}` : ''));
      setPosts((old) => (before ? [...old, ...data] : data));
      setHasMore(data.length === 10);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }

  useEffect(() => { if (username) load(); }, [username]);

  function login(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
    setUsername(data.username);
  }
  function logout() {
    localStorage.clear();
    setUsername(null);
    setPosts([]);
  }

  if (!username) return <Auth onLogin={login} />;

  const update = (post) => setPosts((old) => old.map((p) => (p._id === post._id ? post : p)));

  return (
    <>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>Social</Typography>
          <Typography noWrap sx={{ mr: 1 }}>{username}</Typography>
          <Button color="inherit" onClick={logout}>Log out</Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 2 }}>
        <Stack spacing={2}>
          <CreatePost onCreated={(post) => setPosts((old) => [post, ...old])} />
          {error && <Alert severity="error">{error}</Alert>}
          {posts.map((p) => <PostCard key={p._id} post={p} username={username} onChange={update} />)}
          {!loading && !error && !posts.length && <Typography align="center">No posts yet. Share the first one.</Typography>}
          {loading && <Typography align="center">Loading…</Typography>}
          {hasMore && !loading && <Button onClick={() => load(posts.at(-1).createdAt)}>Load older posts</Button>}
        </Stack>
      </Container>
    </>
  );
}
