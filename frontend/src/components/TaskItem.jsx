import { CalendarDays, Check, Circle, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { dateLabel } from '../utils.js';

export default function TaskItem({ task, onEdit, onDelete, onToggle, compact = false }) {
  const overdue = task.dueDate && new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0)) && task.status !== 'Completed';
  return <article className={`task-item ${task.status === 'Completed' ? 'is-completed' : ''} ${compact ? 'compact' : ''}`}>
    <button className="check-task" onClick={() => onToggle(task)} title={task.status === 'Completed' ? 'Reopen task' : 'Mark complete'} aria-label={task.status === 'Completed' ? 'Reopen task' : 'Complete task'}>{task.status === 'Completed' ? <Check size={14} /> : <Circle size={17} />}</button>
    <div className="task-main"><button className="task-title" onClick={() => onEdit(task)}>{task.title}</button>{!compact && task.description && <p className="task-description">{task.description}</p>}<div className="task-meta">
      <span className={`priority-dot ${task.priority?.toLowerCase()}`}>{task.priority}</span>
      {task.dueDate && <span className={`task-due ${overdue ? 'overdue' : ''}`}><CalendarDays size={13} />{dateLabel(task.dueDate)}</span>}
      {task.project?.name && <span className={`project-pill ${task.project.color || 'lavender'}`}>{task.project.name}</span>}
      {(task.tags || []).slice(0, 3).map((tag) => <span className="tag-chip" key={tag}>#{tag}</span>)}
    </div></div>
    <div className="task-actions"><span className={`status-pill status-${task.status?.replace(/\s/g, '-').toLowerCase()}`}>{task.status}</span><button className="icon-button tiny" onClick={() => onEdit(task)} title="Edit"><Pencil size={14} /></button><button className="icon-button tiny delete-button" onClick={() => onDelete(task)} title="Delete"><Trash2 size={14} /></button></div>
  </article>;
}
