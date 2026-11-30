import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronRight, Circle, Flame, Plus, Sparkles } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { messageFromError } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import TaskItem from '../components/TaskItem.jsx';
import EmptyState from '../components/EmptyState.jsx';
import useTaskActions from '../hooks/useTaskActions.js';

export default function Dashboard() {
  const { changed, refreshKey, openTask } = useOutletContext();
  const { user } = useAuth();
  const { notify } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const actions = useTaskActions(changed);
  useEffect(() => {
    setLoading(true);
    api.get('/dashboard').then(({ data: result }) => setData(result)).catch((error) => notify(messageFromError(error), 'error')).finally(() => setLoading(false));
  }, [refreshKey, notify]);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'there';
  return <div className="page dashboard-page">
    <div className="welcome-row"><div><span className="eyebrow">{new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}</span><h1>{greeting}, {firstName}<span className="greeting-flower">✿</span></h1><p>Let's make a little room for what matters today.</p></div><div className="welcome-actions"><span className="streak-badge"><Flame size={14} /> {data?.stats.streakDays || 0} day streak</span><button className="button button-primary" onClick={() => openTask()}><Plus size={16} /> Quick capture</button></div></div>
    {loading && !data ? <div className="loading-inline">Gathering your day…</div> : data && <>
      <section className="stats-grid">
        <div className="stat-card stat-progress"><div className="stat-head"><span>Daily progress</span><span className="stat-icon mint-icon"><Sparkles size={16} /></span></div><div className="progress-stat-row"><div className="progress-ring" style={{ '--progress': `${data.stats.completion}%` }}><div><b>{data.stats.completion}%</b><small>done</small></div></div><div><b className="stat-large">{data.stats.completed}<small> / {data.stats.total}</small></b><span className="stat-foot">tasks completed</span></div></div><div className="stat-footnote"><span><i className="legend-dot mint" />{data.stats.completed} done</span><span><i className="legend-dot pale" />{data.stats.pending + data.stats.inProgress} left</span></div></div>
        <StatCard title="All tasks" value={data.stats.total} foot="Everything on your plate" icon={<Check size={16} />} tone="peach" />
        <StatCard title="In progress" value={data.stats.inProgress} foot="You're in the flow" icon={<Circle size={16} />} tone="lavender" />
        <StatCard title="Overdue" value={data.stats.overdue} foot={data.stats.overdue ? 'A gentle nudge to revisit' : 'You’re all caught up'} icon={<Flame size={16} />} tone="yellow" />
      </section>
      <section className="dashboard-grid">
        <div className="panel weekly-panel"><div className="section-heading"><div><span className="eyebrow">YOUR RHYTHM</span><h2>A week in small wins</h2></div><span className="trend-note"><span className="trend-dot" /> Tasks completed</span></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data.weekly} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}><defs><linearGradient id="winsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9ccbb5" stopOpacity={0.42} /><stop offset="95%" stopColor="#9ccbb5" stopOpacity={0.03} /></linearGradient></defs><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--line)" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={10} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} /><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--ink)' }} /><Area type="monotone" dataKey="completed" name="Completed" stroke="#76aa91" strokeWidth={2.5} fill="url(#winsFill)" /></AreaChart></ResponsiveContainer></div><div className="chart-caption">Consistency is its own kind of progress.</div></div>
        <div className="panel today-panel"><div className="section-heading"><div><span className="eyebrow">ON YOUR PLATE</span><h2>Today's focus</h2></div><Link to="/today" className="text-link">See all <ArrowRight size={14} /></Link></div>{data.todayTasks.length ? <div className="today-list">{data.todayTasks.slice(0, 4).map((task) => <TaskItem key={task._id} task={task} compact onEdit={openTask} onToggle={actions.toggle} onDelete={actions.remove} />)}</div> : <EmptyState title="A clear day ahead" text="Nothing due today. Add a task whenever you're ready." onAction={() => openTask({ dueDate: new Date() })} action="Add for today" />}</div>
      </section>
      <section className="dashboard-grid bottom-grid">
        <div className="panel projects-panel"><div className="section-heading"><div><span className="eyebrow">IN THE WORKS</span><h2>Project garden</h2></div><Link to="/projects" className="text-link">All projects <ArrowRight size={14} /></Link></div>{data.projects.length ? <div className="mini-project-list">{data.projects.map((project) => <Link className="mini-project" to="/projects" key={project._id}><span className={`project-icon ${project.color}`}>{project.icon || '✳'}</span><span className="mini-project-info"><b>{project.name}</b><small>{project.completedCount || 0} of {project.taskCount || 0} tasks complete</small></span><span className="mini-progress"><i style={{ width: `${project.progress || 0}%` }} /></span><b className="progress-number">{project.progress || 0}%</b><ChevronRight size={15} className="muted-icon" /></Link>)}</div> : <EmptyState title="No projects just yet" text="Group related tasks into a project when it feels right." onAction={() => openTask()} action="Add a task" />}</div>
        <div className="panel radar-panel"><div className="section-heading"><div><span className="eyebrow">A GENTLE LOOK AHEAD</span><h2>On your radar</h2></div><Link to="/upcoming" className="text-link">All dates <ArrowRight size={14} /></Link></div><div className="radar-section"><div className="radar-label"><span>Coming up</span><b>{data.upcomingTasks.length}</b></div>{data.upcomingTasks.length ? data.upcomingTasks.slice(0, 3).map((task) => <TaskItem key={task._id} task={task} compact onEdit={openTask} onToggle={actions.toggle} onDelete={actions.remove} />) : <p className="radar-empty">No upcoming deadlines on the horizon.</p>}</div><div className="radar-section overdue-section"><div className="radar-label"><span>Past due</span><b className={data.overdueTasks.length ? 'overdue-count' : ''}>{data.overdueTasks.length}</b></div>{data.overdueTasks.length ? data.overdueTasks.slice(0, 2).map((task) => <TaskItem key={task._id} task={task} compact onEdit={openTask} onToggle={actions.toggle} onDelete={actions.remove} />) : <p className="radar-empty">Nothing overdue. Nicely done.</p>}</div></div>
        <div className="panel activity-panel"><div className="section-heading"><div><span className="eyebrow">LITTLE WINS</span><h2>Recent activity</h2></div><span className="activity-spark">✦</span></div>{data.activity.length ? <div className="activity-list">{data.activity.slice(0, 5).map((item) => <div className="activity-row" key={item._id}><span className="activity-timeline"><i /></span><div><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })} · {new Date(item.createdAt).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })}</small></div></div>)}</div> : <div className="activity-empty"><span>✿</span><p>Your first little win is just around the corner.</p></div>}</div>
      </section>
    </>}
  </div>;
}

function StatCard({ title, value, foot, icon, tone }) {
  return <div className={`stat-card stat-${tone}`}><div className="stat-head"><span>{title}</span><span className={`stat-icon ${tone}-icon`}>{icon}</span></div><b className="stat-large">{value}</b><span className="stat-foot">{foot}</span><span className="stat-decoration">✳</span></div>;
}
