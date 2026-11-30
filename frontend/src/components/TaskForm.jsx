import { useEffect, useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import api, { messageFromError } from '../services/api.js';
import { PRIORITIES, STATUSES, inputDate } from '../utils.js';
import { useToast } from '../context/ToastContext.jsx';

const blank = { title: '', description: '', priority: 'Medium', status: 'To Do', dueDate: '', project: '', tags: [], subtasks: [] };

export default function TaskForm({ task, projects, onClose, onSaved }) {
  const [form, setForm] = useState(blank);
  const [tagText, setTagText] = useState('');
  const [subtaskText, setSubtaskText] = useState('');
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();
  useEffect(() => {
    if (task) setForm({ title: task.title || '', description: task.description || '', priority: task.priority || 'Medium', status: task.status || 'To Do', dueDate: inputDate(task.dueDate), project: task.project?._id || task.project || '', tags: task.tags || [], subtasks: task.subtasks || [] });
    else setForm(blank);
  }, [task]);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const addTag = (event) => {
    event.preventDefault();
    const tag = tagText.trim().replace(/^#/, '');
    if (tag && !form.tags.includes(tag)) update('tags', [...form.tags, tag]);
    setTagText('');
  };
  const addSubtask = (event) => {
    event.preventDefault();
    if (subtaskText.trim()) update('subtasks', [...form.subtasks, { title: subtaskText.trim(), completed: false }]);
    setSubtaskText('');
  };
  async function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) return notify('Give your task a title first', 'error');
    setSaving(true);
    const payload = { ...form, title: form.title.trim(), project: form.project || null, dueDate: form.dueDate || null };
    try {
      if (task?._id) await api.patch(`/tasks/${task._id}`, payload);
      else await api.post('/tasks', payload);
      notify(task?._id ? 'Task updated' : 'Task created');
      onSaved();
    } catch (error) {
      notify(messageFromError(error), 'error');
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="modal task-form" onSubmit={submit}>
        <div className="modal-heading"><div><span className="eyebrow">{task?._id ? 'MAKE A LITTLE PROGRESS' : 'GET IT OUT OF YOUR HEAD'}</span><h2>{task?._id ? 'Edit task' : 'A new task'}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
        <label className="field-label">Task name<input autoFocus maxLength="180" required placeholder="What needs your attention?" value={form.title} onChange={(e) => update('title', e.target.value)} /></label>
        <label className="field-label">A few details<textarea rows="3" maxLength="3000" placeholder="Add a note or context..." value={form.description} onChange={(e) => update('description', e.target.value)} /></label>
        <div className="form-grid">
          <label className="field-label">Status<select value={form.status} onChange={(e) => update('status', e.target.value)}>{STATUSES.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="field-label">Priority<select value={form.priority} onChange={(e) => update('priority', e.target.value)}>{PRIORITIES.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="field-label">Due date<input type="date" value={form.dueDate} onChange={(e) => update('dueDate', e.target.value)} /></label>
          <label className="field-label">Project<select value={form.project} onChange={(e) => update('project', e.target.value)}><option value="">No project</option>{projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}</select></label>
        </div>
        <div className="field-label">Tags<div className="chip-editor">{form.tags.map((tag) => <button type="button" className="tag-chip removable" key={tag} onClick={() => update('tags', form.tags.filter((item) => item !== tag))}>#{tag} ×</button>)}<input value={tagText} onChange={(e) => setTagText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addTag(e); }} placeholder="Add a tag and press Enter" /></div></div>
        <div className="field-label">Subtasks<div className="subtask-editor">{form.subtasks.map((item, index) => <div className="subtask-edit-row" key={`${item.title}-${index}`}><input type="checkbox" checked={item.completed} onChange={(e) => update('subtasks', form.subtasks.map((sub, i) => i === index ? { ...sub, completed: e.target.checked } : sub))} /><span>{item.title}</span><button type="button" className="quiet-button" onClick={() => update('subtasks', form.subtasks.filter((_, i) => i !== index))}><Trash2 size={14} /></button></div>)}<div className="add-subtask"><Plus size={15} /><input value={subtaskText} onChange={(e) => setSubtaskText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addSubtask(e); }} placeholder="Add a small step..." /><button type="button" className="quiet-button" onClick={addSubtask}>Add</button></div></div></div>
        <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : task?._id ? 'Save changes' : 'Create task'}</button></div>
      </form>
    </div>
  );
}
