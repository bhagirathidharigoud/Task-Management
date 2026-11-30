import { useEffect, useMemo, useState } from 'react';
import { ArrowDownUp, ListFilter, Plus, SlidersHorizontal } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import api, { messageFromError } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { dateKey, PRIORITIES, STATUSES } from '../utils.js';
import TaskItem from '../components/TaskItem.jsx';
import EmptyState from '../components/EmptyState.jsx';
import useTaskActions from '../hooks/useTaskActions.js';

export default function TasksPage({ scope }) {
  const { changed, refreshKey, openTask, projects, search, title } = useOutletContext();
  const { notify } = useToast();
  const actions = useTaskActions(changed);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('All status');
  const [priority, setPriority] = useState('All priorities');
  const [project, setProject] = useState('All projects');
  const [sort, setSort] = useState('Smart priority');
  useEffect(() => {
    setLoading(true);
    api.get('/tasks').then(({ data }) => setTasks(data.tasks)).catch((error) => notify(messageFromError(error), 'error')).finally(() => setLoading(false));
  }, [refreshKey, notify]);
  const visible = useMemo(() => {
    const now = new Date();
    const today = dateKey(now);
    const tomorrow = dateKey(new Date(Date.now() + 86400000));
    let result = tasks.filter((task) => {
      const due = dateKey(task.dueDate);
      if (scope === 'today' && (!due || due !== today || task.status === 'Completed')) return false;
      if (scope === 'upcoming' && (!due || due < tomorrow || task.status === 'Completed')) return false;
      if (status !== 'All status' && task.status !== status) return false;
      if (priority !== 'All priorities' && task.priority !== priority) return false;
      if (project !== 'All projects' && task.project?._id !== project) return false;
      const query = search.trim().toLowerCase();
      if (query && ![task.title, task.description, ...(task.tags || []), task.project?.name].filter(Boolean).join(' ').toLowerCase().includes(query)) return false;
      return true;
    });
    result = [...result].sort((a, b) => {
      if (sort === 'Name') return a.title.localeCompare(b.title);
      if (sort === 'Priority') return PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority);
      if (sort === 'Recently created') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sort === 'Smart priority') {
        const score = (task) => {
          const priorityScore = { Low: 0, Medium: 1, High: 2, Urgent: 3 }[task.priority] || 0;
          const daysUntilDue = task.dueDate ? (new Date(task.dueDate).getTime() - Date.now()) / 86400000 : Infinity;
          return priorityScore * 2 + (daysUntilDue < 0 ? 6 : daysUntilDue <= 1 ? 4 : daysUntilDue <= 3 ? 2 : 0);
        };
        return score(b) - score(a);
      }
      return (a.dueDate ? new Date(a.dueDate).getTime() : Infinity) - (b.dueDate ? new Date(b.dueDate).getTime() : Infinity);
    });
    return result;
  }, [tasks, scope, status, priority, project, search, sort]);
  const heading = scope === 'today' ? "Today's tasks" : scope === 'upcoming' ? 'Coming up' : 'My tasks';
  const subt = scope === 'today' ? 'A gentle, focused list for today.' : scope === 'upcoming' ? 'The next things, at your own pace.' : 'Everything you have in mind, gathered in one place.';
  return <div className="page"><div className="page-heading-row"><div><span className="eyebrow">YOUR TASK SPACE</span><h1>{heading}</h1><p>{subt}</p></div><button className="button button-primary" onClick={() => openTask()}><Plus size={16} /> Add task</button></div>
    <div className="task-toolbar"><div className="toolbar-label"><SlidersHorizontal size={15} /> Refine</div><select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}><option>All status</option>{STATUSES.map((x) => <option key={x}>{x}</option>)}</select><select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)}><option>All priorities</option>{PRIORITIES.map((x) => <option key={x}>{x}</option>)}</select><select aria-label="Filter by project" value={project} onChange={(e) => setProject(e.target.value)}><option>All projects</option>{projects.map((x) => <option key={x._id} value={x._id}>{x.name}</option>)}</select><span className="toolbar-spacer" /><label className="sort-control"><ArrowDownUp size={14} /><select aria-label="Sort tasks" value={sort} onChange={(e) => setSort(e.target.value)}>{['Smart priority', 'Due date', 'Priority', 'Recently created', 'Name'].map((x) => <option key={x}>{x}</option>)}</select></label></div>
    {loading ? <div className="loading-inline">Gathering your tasks…</div> : visible.length ? <div className="task-list-panel"><div className="list-summary"><span><b>{visible.length}</b> {visible.length === 1 ? 'task' : 'tasks'}</span><span><ListFilter size={14} /> Thoughtfully sorted</span></div>{visible.map((task) => <TaskItem key={task._id} task={task} onEdit={openTask} onToggle={actions.toggle} onDelete={actions.remove} />)}</div> : <div className="task-empty-panel"><EmptyState title={search ? 'No matching tasks' : scope === 'today' ? 'Nothing due today' : scope === 'upcoming' ? 'No upcoming tasks' : 'A little breathing room'} text={search ? 'Try another phrase or loosen your filters.' : 'Add something when it comes to mind.'} onAction={() => openTask(scope === 'today' ? { dueDate: new Date() } : null)} action="Add a task" /></div>}
  </div>;
}
