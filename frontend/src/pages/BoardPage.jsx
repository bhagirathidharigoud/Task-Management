import { useEffect, useState } from 'react';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import { CalendarDays, Circle, Plus } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import api, { messageFromError } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { STATUSES, dateLabel } from '../utils.js';
import EmptyState from '../components/EmptyState.jsx';
import useTaskActions from '../hooks/useTaskActions.js';

export default function BoardPage() {
  const { changed, refreshKey, openTask } = useOutletContext();
  const { notify } = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const actions = useTaskActions(changed);
  useEffect(() => {
    api.get('/tasks').then(({ data }) => setTasks(data.tasks)).catch((error) => notify(messageFromError(error), 'error')).finally(() => setLoading(false));
  }, [refreshKey, notify]);
  function dragEnd({ active, over }) {
    if (!over) return;
    const task = tasks.find((item) => item._id === active.id);
    if (task && STATUSES.includes(over.id) && task.status !== over.id) actions.changeStatus(task._id, over.id);
  }
  return <div className="page board-page"><div className="page-heading-row"><div><span className="eyebrow">SEE THE FLOW</span><h1>Kanban board</h1><p>Move work along, one small step at a time.</p></div><button className="button button-primary" onClick={() => openTask()}><Plus size={16} /> Add task</button></div>{loading ? <div className="loading-inline">Setting up your board…</div> : <DndContext onDragEnd={dragEnd}><div className="kanban-board">{STATUSES.map((status, index) => <KanbanColumn key={status} status={status} index={index} tasks={tasks.filter((task) => task.status === status)} onEdit={openTask} onAdd={() => openTask({ status })} />)}</div></DndContext>}</div>;
}

function KanbanColumn({ status, index, tasks, onEdit, onAdd }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const count = tasks.length;
  return <section ref={setNodeRef} className={`kanban-column column-${index} ${isOver ? 'is-over' : ''}`}><div className="column-heading"><span className={`column-dot dot-${index}`} /><h2>{status}</h2><span className="column-count">{count}</span><button className="icon-button tiny" onClick={onAdd} title="Add task"><Plus size={15} /></button></div><div className="kanban-cards">{tasks.map((task) => <DraggableTask key={task._id} task={task} onEdit={onEdit} />)}{!count && <div className="column-empty">Drop a task here</div>}</div></section>;
}

function DraggableTask({ task, onEdit }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task._id });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: isDragging ? 5 : undefined } : undefined;
  return <article ref={setNodeRef} style={style} className={`kanban-card ${isDragging ? 'dragging' : ''}`} {...attributes} {...listeners} onDoubleClick={() => onEdit(task)}>
    <div className="kanban-card-top"><span className={`priority-dot ${task.priority.toLowerCase()}`}>{task.priority}</span><button className="kanban-card-edit" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onEdit(task); }}>Edit</button></div>
    <button className="kanban-card-title" onPointerDown={(e) => e.stopPropagation()} onClick={() => onEdit(task)}>{task.title}</button>
    {task.description && <p>{task.description}</p>}
    <div className="kanban-card-foot">{task.dueDate && <span className="task-due"><CalendarDays size={13} />{dateLabel(task.dueDate)}</span>}{task.subtasks?.length > 0 && <span className="subtask-count"><Circle size={12} />{task.subtasks.filter((x) => x.completed).length}/{task.subtasks.length}</span>}{task.project?.name && <span className={`project-pill ${task.project.color || 'lavender'}`}>{task.project.name}</span>}</div>
    {(task.tags || []).length > 0 && <div className="kanban-tags">{task.tags.slice(0, 3).map((tag) => <span className="tag-chip" key={tag}>#{tag}</span>)}</div>}
  </article>;
}
