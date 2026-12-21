import { useState } from 'react';
import { Alert, Button, Container, Paper, Stack, TextField, Typography } from '@mui/material';
import { api } from './api';

export default function Auth({ onLogin }) {
  const [isSignup, setSignup] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onLogin(await api(isSignup ? '/signup' : '/login', form));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const field = (name, label, type = 'text') => (
    <TextField label={label} type={type} required value={form[name]}
      onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
  );

  return (
    <Container maxWidth="xs" sx={{ pt: 8 }}>
      <Paper component="form" onSubmit={submit} sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={700}>{isSignup ? 'Create account' : 'Log in'}</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {isSignup && field('username', 'Username')}
          {field('email', 'Email', 'email')}
          {field('password', 'Password', 'password')}
          <Button type="submit" variant="contained" disabled={busy}>{isSignup ? 'Sign up' : 'Log in'}</Button>
          <Button onClick={() => { setSignup(!isSignup); setError(''); }}>
            {isSignup ? 'I already have an account' : 'Create a new account'}
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}
