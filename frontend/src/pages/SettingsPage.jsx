import { useEffect, useState } from 'react';
import { Check, LockKeyhole, Save, UserRound } from 'lucide-react';
import api, { messageFromError } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { initials } from '../utils.js';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { notify } = useToast();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  useEffect(() => setProfile({ name: user?.name || '', email: user?.email || '' }), [user]);
  async function saveProfile(event) {
    event.preventDefault();
    setSavingProfile(true);
    try { await api.patch('/auth/me', profile); await refreshUser(); notify('Your profile is up to date'); }
    catch (error) { notify(messageFromError(error), 'error'); }
    finally { setSavingProfile(false); }
  }
  async function savePassword(event) {
    event.preventDefault();
    if (password.newPassword !== password.confirm) return notify('Those new passwords do not match', 'error');
    setSavingPassword(true);
    try {
      await api.patch('/auth/me', { currentPassword: password.currentPassword, password: password.newPassword });
      setPassword({ currentPassword: '', newPassword: '', confirm: '' });
      notify('Password updated securely');
    } catch (error) { notify(messageFromError(error), 'error'); }
    finally { setSavingPassword(false); }
  }
  return <div className="page settings-page"><div className="page-heading-row"><div><span className="eyebrow">YOUR SPACE, YOUR WAY</span><h1>Settings</h1><p>Keep your account details feeling like you.</p></div></div>  <div className="settings-layout"><aside className="settings-nav"><a className="settings-nav-item active" href="#profile"><UserRound size={16} /> Profile</a><a className="settings-nav-item" href="#security"><LockKeyhole size={16} /> Security</a><div className="settings-theme-note"><span>☼</span><b>Theme is yours to choose</b><small>Use the moon or sun in the top bar to switch appearance.</small></div></aside><div className="settings-content">
      <section className="panel settings-panel" id="profile"><div className="settings-section-head"><span className="settings-section-icon peach-icon"><UserRound size={18} /></span><div><h2>Profile</h2><p>Your name and email address.</p></div></div><div className="profile-summary"><div className="avatar large">{initials(user?.name)}</div><div><b>{user?.name}</b><small>Taskora member</small></div><span className="verified-badge"><Check size={13} /> Personal space</span></div><form onSubmit={saveProfile} className="settings-form"><label className="field-label">Display name<input required maxLength="80" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label><label className="field-label">Email address<input required type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></label><div className="settings-save-row"><span>Changes are saved to your account.</span><button className="button button-primary" disabled={savingProfile}><Save size={15} />{savingProfile ? 'Saving…' : 'Save changes'}</button></div></form></section>
      <section className="panel settings-panel" id="security"><div className="settings-section-head"><span className="settings-section-icon lavender-icon"><LockKeyhole size={18} /></span><div><h2>Change password</h2><p>Choose a password with at least 8 characters.</p></div></div><form onSubmit={savePassword} className="settings-form"><label className="field-label">Current password<input type="password" required autoComplete="current-password" value={password.currentPassword} onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })} /></label><div className="form-grid"><label className="field-label">New password<input type="password" required minLength="8" autoComplete="new-password" value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })} /></label><label className="field-label">Confirm new password<input type="password" required minLength="8" autoComplete="new-password" value={password.confirm} onChange={(e) => setPassword({ ...password, confirm: e.target.value })} /></label></div><div className="settings-save-row"><span>Your password is encrypted before it is stored.</span><button className="button button-primary" disabled={savingPassword}><LockKeyhole size={15} />{savingPassword ? 'Updating…' : 'Update password'}</button></div></form></section>
    </div></div></div>;
}
