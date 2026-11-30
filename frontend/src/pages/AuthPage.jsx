import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Flower2 } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { messageFromError } from '../services/api.js';

export default function AuthPage({ mode }) {
  const { user, login, register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  if (user) return <Navigate to="/" replace />;
  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      if (mode === 'register') await register(form);
      else await login({ email: form.email, password: form.password });
      navigate('/', { replace: true });
    } catch (error) {
      notify(messageFromError(error), 'error');
    } finally {
      setLoading(false);
    }
  }
  return <div className="auth-page"><div className="auth-art"><div className="auth-art-top"><Logo /></div><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-card art-card-main"><div className="art-check"><Flower2 size={26} /></div><span className="eyebrow">A GENTLER WAY TO GET THINGS DONE</span><h2>Make room<br />for what matters.</h2><p>Bring your tasks, plans, and little wins together in one calm place.</p><div className="art-progress"><span style={{ width: '68%' }} /></div><small>A little progress, every day.</small></div><div className="art-sticky sticky-peach">take it<br />one thing<br />at a time ✿</div><div className="art-sticky sticky-blue">you've got<br />this!</div><div className="auth-footer">A softer place for your to-do list.</div></div><div className="auth-panel"><div className="auth-form-wrap"><div className="auth-mobile-logo"><Logo /></div><span className="eyebrow">{mode === 'register' ? 'START WITH A CLEAN SLATE' : 'WELCOME BACK'}</span><h1>{mode === 'register' ? 'Create your space' : 'Good to see you'}</h1><p className="auth-subtitle">{mode === 'register' ? 'A little more focus, a little less overwhelm.' : 'Pick up right where you left off.'}</p>
    <form className="auth-form" onSubmit={submit}>{mode === 'register' && <label className="field-label">Your name<input required autoComplete="name" maxLength="80" placeholder="How should we call you?" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>}<label className="field-label">Email address<input required type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label className="field-label">Password<span className="password-field"><input required type={showPassword ? 'text' : 'password'} minLength="8" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} placeholder="At least 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>{mode === 'register' && <small className="input-hint">Use at least 8 characters</small>}</label><button className="button button-primary auth-submit" disabled={loading}>{loading ? 'One moment…' : mode === 'register' ? 'Create account' : 'Sign in'}<ArrowRight size={17} /></button></form>
    <p className="auth-switch">{mode === 'register' ? 'Already have a space?' : 'New to Taskora?'} <button onClick={() => navigate(mode === 'register' ? '/login' : '/register')}>{mode === 'register' ? 'Sign in' : 'Create an account'}</button></p><p className="auth-privacy">Your work belongs to you. Always.</p></div></div></div>;
}
