import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import api, { messageFromError } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { dateKey } from '../utils.js';

export default function CalendarPage() {
  const { changed, refreshKey, openTask } = useOutletContext();
  const { notify } = useToast();
  const [tasks, setTasks] = useState([]);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selected, setSelected] = useState(() => dateKey(new Date()));
  const [view, setView] = useState('month');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let first;
    let last;
    if (view === 'week') {
      first = new Date(`${selected}T12:00:00`);
      first.setDate(first.getDate() - ((first.getDay() + 6) % 7));
      last = new Date(first);
      last.setDate(last.getDate() + 6);
    } else {
      first = new Date(month.getFullYear(), month.getMonth(), 1);
      last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    }
    const key = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const from = `${key(first)}T00:00:00.000Z`;
    const to = `${key(last)}T23:59:59.999Z`;
    api.get('/tasks', { params: { from, to } }).then(({ data }) => setTasks(data.tasks)).catch((error) => notify(messageFromError(error), 'error')).finally(() => setLoading(false));
  }, [month, refreshKey, notify, selected, view]);
  const cells = useMemo(() => {
    const anchor = view === 'week' ? new Date(`${selected}T12:00:00`) : new Date(month.getFullYear(), month.getMonth(), 1);
    const start = new Date(anchor);
    start.setDate(anchor.getDate() - ((anchor.getDay() + 6) % 7));
    const count = view === 'week' ? 7 : 42;
    return Array.from({ length: count }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [month, selected, view]);
  const dayTasks = tasks.filter((task) => dateKey(task.dueDate) === selected);
  const setDay = (date) => {
    setSelected(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`);
    if (date.getMonth() !== month.getMonth() || date.getFullYear() !== month.getFullYear()) setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
  };
  const todayKey = dateKey(new Date());
  function navigateDate(amount) {
    if (view === 'week') {
      const next = new Date(`${selected}T12:00:00`);
      next.setDate(next.getDate() + amount * 7);
      setDay(next);
    } else {
      const next = new Date(month.getFullYear(), month.getMonth() + amount, 1);
      setMonth(next);
      setDay(next);
    }
  }
  const heading = view === 'week'
    ? `${new Date(`${selected}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })} week`
    : month.toLocaleDateString('en', { month: 'long', year: 'numeric' });
  return <div className="page calendar-page"><div className="page-heading-row"><div><span className="eyebrow">A GENTLE LOOK AHEAD</span><h1>Your calendar</h1><p>Keep an eye on the dates that matter.</p></div><button className="button button-primary" onClick={() => openTask({ dueDate: selected })}><Plus size={16} /> Add to {selected === todayKey ? 'today' : 'this day'}</button></div>
    {loading && !tasks.length ? <div className="loading-inline">Laying out your month…</div> : <div className="calendar-layout"><section className="panel month-panel"><div className="month-toolbar"><div><h2>{heading}</h2><span>Take it day by day.</span></div><div className="month-controls"><div className="calendar-view-switch"><button className={view === 'month' ? 'selected' : ''} onClick={() => setView('month')}>Month</button><button className={view === 'week' ? 'selected' : ''} onClick={() => setView('week')}>Week</button></div><button className="icon-button" onClick={() => navigateDate(-1)} aria-label={view === 'week' ? 'Previous week' : 'Previous month'}><ChevronLeft size={18} /></button><button className="button button-quiet today-button" onClick={() => { const today = new Date(); setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setDay(today); }}>Today</button><button className="icon-button" onClick={() => navigateDate(1)} aria-label={view === 'week' ? 'Next week' : 'Next month'}><ChevronRight size={18} /></button></div></div>
      <div className="calendar-grid">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <div className="weekday" key={day}>{day}</div>)}{cells.map((date) => { const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; const forDay = tasks.filter((task) => dateKey(task.dueDate) === key); return <button key={key} className={`calendar-cell ${date.getMonth() !== month.getMonth() ? 'outside-month' : ''} ${selected === key ? 'selected-day' : ''} ${todayKey === key ? 'is-today' : ''}`} onClick={() => setDay(date)}><span className="calendar-date">{date.getDate()}</span><div className="calendar-events">{forDay.slice(0, 2).map((task) => <span key={task._id} className={`calendar-event ${task.project?.color || 'lavender'} ${task.status === 'Completed' ? 'event-done' : ''}`}>{task.title}</span>)}{forDay.length > 2 && <small>+{forDay.length - 2} more</small>}</div></button>; })}</div>
      <div className="calendar-legend"><span><i className="legend-dot peach" /> Peach</span><span><i className="legend-dot mint" /> Mint</span><span><i className="legend-dot lavender" /> Lavender</span><span><i className="legend-dot blue" /> Blue</span></div></section>
      <aside className="panel selected-day-panel"><span className="eyebrow">YOUR DAY</span><h2>{new Date(`${selected}T12:00:00`).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}</h2><div className="selected-day-list">{dayTasks.map((task) => <button key={task._id} className="calendar-task" onClick={() => openTask(task)}><span className={`calendar-task-dot ${task.project?.color || 'lavender'}`} /><span><b>{task.title}</b><small>{task.project?.name || task.priority} · {task.status}</small></span><ChevronRight size={15} /></button>)}{!dayTasks.length && <EmptyState title="A clear little day" text="Nothing is scheduled here yet." onAction={() => openTask({ dueDate: selected })} action="Add a task" />}</div></aside></div>}
  </div>;
}
