import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import api, { messageFromError } from '../services/api.js';
import { COLORS, inputDate } from '../utils.js';
import { useToast } from '../context/ToastContext.jsx';

const blank = { name: '', description: '', color: 'lavender', icon: '✳', startDate: '', deadline: '', status: 'Active' };
export default function ProjectForm({ project, onClose, onSaved }) {
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();
  useEffect(() => setForm(project?._id ? { name: project.name, description: project.description || '', color: project.color || 'lavender', icon: project.icon || '✳', startDate: inputDate(project.startDate), deadline: inputDate(project.deadline), status: project.status || 'Active' } : blank), [project]);
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const payload = { ...form, startDate: form.startDate || null, deadline: form.deadline || null };
    try {
      if (project?._id) await api.patch(`/projects/${project._id}`, payload);
      else await api.post('/projects', payload);
      notify(project?._id ? 'Project updated' : 'Project created');
      onSaved();
    } catch (error) {
      notify(messageFromError(error), 'error');
    } finally {
      setSaving(false);
    }
  }
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><form className="modal project-form" onSubmit={submit}>
    <div className="modal-heading"><div><span className="eyebrow">MAKE SPACE FOR A BIGGER THING</span><h2>{project?._id ? 'Edit project' : 'Create a project'}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={19} /></button></div>
    <label className="field-label">Project name<input autoFocus required maxLength="100" placeholder="e.g. Spring refresh" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
    <label className="field-label">Description<textarea rows="3" placeholder="What does success look like?" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
    <div className="form-grid"><label className="field-label">Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{['Planning', 'Active', 'On hold', 'Completed'].map((status) => <option key={status}>{status}</option>)}</select></label><label className="field-label">Icon<input maxLength="30" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} /></label><label className="field-label">Start date<input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label><label className="field-label">Deadline<input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></label></div>
    <div className="field-label">Project color<div className="color-options">{COLORS.map((color) => <button type="button" key={color} title={color} aria-label={color} className={`color-option ${color} ${form.color === color ? 'selected' : ''}`} onClick={() => setForm({ ...form, color })} />)}</div></div>
    <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : project?._id ? 'Save project' : 'Create project'}</button></div>
  </form></div>;
}
