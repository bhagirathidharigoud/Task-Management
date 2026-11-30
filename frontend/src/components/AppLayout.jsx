import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Activity, BarChart3, Bell, CalendarDays, CheckSquare, ChevronDown, CircleHelp, Clock3, FolderKanban, LayoutDashboard, ListTodo, LogOut, Menu, Moon, Plus, Search, Settings, Sun, X } from 'lucide-react';
import Logo from './Logo.jsx';
import TaskForm from './TaskForm.jsx';
import ProjectForm from './ProjectForm.jsx';
import api, { messageFromError } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { initials } from '../utils.js';

const links = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'My tasks', to: '/tasks', icon: ListTodo },
  { label: 'Today', to: '/today', icon: CheckSquare },
  { label: 'Upcoming', to: '/upcoming', icon: CalendarDays },
  { label: 'Kanban board', to: '/board', icon: FolderKanban },
  { label: 'Projects', to: '/projects', icon: FolderKanban },
  { label: 'Calendar', to: '/calendar', icon: CalendarDays },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 }
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [taskModal, setTaskModal] = useState(null);
  const [projectModal, setProjectModal] = useState(null);
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [focusOpen, setFocusOpen] = useState(false);
  const [dark, setDark] = useState(localStorage.getItem('taskora-theme') === 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('taskora-theme', dark ? 'dark' : 'light');
  }, [dark]);
  useEffect(() => {
    api.get('/projects').then(({ data }) => setProjects(data.projects)).catch((error) => notify(messageFromError(error), 'error'));
    api.get('/activity').then(({ data }) => setActivities(data.activity)).catch(() => {});
  }, [refreshKey, notify]);
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const changed = () => setRefreshKey((key) => key + 1);
  const openTask = (task = null) => setTaskModal(task || {});
  const title = links.find((item) => item.to === location.pathname)?.label || (location.pathname === '/settings' ? 'Settings' : 'Taskora');
  const childrenContext = { openTask, openProject: (project = null) => setProjectModal(project || {}), changed, refreshKey, projects, search, title };
  return <div className="app-shell">
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
    <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-top"><Logo /><button className="icon-button mobile-close" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
      <button className="workspace-switch" type="button"><span className="workspace-icon">t</span><span><b>Personal space</b><small>Your workspace</small></span><ChevronDown size={15} /></button>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="main-nav">{links.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{label === 'My tasks' && <span className="nav-count">{projects.length || ''}</span>}</NavLink>)}</nav>
      <div className="sidebar-project-heading"><span className="nav-caption">YOUR PROJECTS</span><button className="icon-button tiny" onClick={() => setProjectModal({})} title="Add project"><Plus size={15} /></button></div>
      <div className="sidebar-projects">{projects.slice(0, 5).map((project) => <NavLink to="/projects" className="project-nav" key={project._id}><span className={`project-color-dot ${project.color}`} />{project.name}<span className="project-nav-count">{project.taskCount || ''}</span></NavLink>)}{projects.length === 0 && <span className="sidebar-hint">Your projects will live here</span>}</div>
      <div className="sidebar-bottom">
        <button className="nav-link" onClick={() => setFocusOpen(true)}><Clock3 size={17} /><span>Focus mode</span><span className="shortcut">⌘ F</span></button>
        <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/settings"><Settings size={17} /><span>Settings</span></NavLink>
        <div className="user-card"><div className="avatar">{initials(user?.name)}</div><span className="user-copy"><b>{user?.name}</b><small>{user?.email}</small></span><button className="icon-button tiny" title="Sign out" onClick={() => { logout(); navigate('/login'); }}><LogOut size={15} /></button></div>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)}><Menu size={19} /></button><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><b>{title}</b></div></div>
        <div className="topbar-actions"><label className="search-box"><Search size={16} /><input placeholder="Search anything..." value={search} onChange={(e) => setSearch(e.target.value)} /><kbd>⌘ K</kbd>{search && <button onClick={() => setSearch('')} className="search-clear"><X size={14} /></button>}</label>
          <button className="icon-button theme-toggle" title="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          <div className="notification-wrap"><button className={`icon-button notification-button ${notificationsOpen ? 'is-selected' : ''}`} title="Activity" onClick={() => setNotificationsOpen(!notificationsOpen)}><Bell size={18} />{activities.length > 0 && <i />}</button>{notificationsOpen && <div className="notification-popover"><div className="popover-heading"><b>Recent activity</b><button onClick={() => setNotificationsOpen(false)}><X size={15} /></button></div>{activities.length ? activities.slice(0, 5).map((item) => <div className="activity-mini" key={item._id}><span className="activity-icon"><Activity size={14} /></span><span>{item.message}<small>{new Date(item.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</small></span></div>) : <div className="notification-empty">Your updates will appear here.</div>}</div>}</div>
          <div className="profile-wrap"><button className="profile-trigger" onClick={() => setMenuOpen(!menuOpen)}><span className="avatar small">{initials(user?.name)}</span><ChevronDown size={14} /></button>{menuOpen && <div className="profile-menu"><b>{user?.name}</b><small>{user?.email}</small><button onClick={() => { setMenuOpen(false); navigate('/settings'); }}><Settings size={15} /> Settings</button><button onClick={() => { logout(); navigate('/login'); }}><LogOut size={15} /> Sign out</button></div>}</div>
          <button className="button button-primary quick-add" onClick={() => openTask()}><Plus size={16} /><span>New task</span></button>
        </div></header>
      <div className="page-content"><Outlet context={childrenContext} /></div>
    </main>
    {taskModal !== null && <TaskForm task={taskModal} projects={projects} onClose={() => setTaskModal(null)} onSaved={() => { setTaskModal(null); changed(); }} />}
    {projectModal !== null && <ProjectForm project={projectModal} onClose={() => setProjectModal(null)} onSaved={() => { setProjectModal(null); changed(); }} />}
    {focusOpen && <FocusModal onClose={() => setFocusOpen(false)} />}
  </div>;
}

function FocusModal({ onClose }) {
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => {
      if (value <= 1) { window.clearInterval(timer); setRunning(false); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
  const remainder = (seconds % 60).toString().padStart(2, '0');
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className="modal focus-modal"><div className="modal-heading"><div><span className="eyebrow">A LITTLE SPACE TO FOCUS</span><h2>One thing at a time</h2></div><button className="icon-button" onClick={onClose}><X size={18} /></button></div><div className="timer-face"><span>{minutes}:{remainder}</span><small>MINUTES OF FOCUS</small></div><div className="focus-controls"><button className="button button-primary" onClick={() => setRunning(!running)}>{running ? 'Pause' : seconds === 0 ? 'Finished' : 'Start focus'}</button><button className="button button-quiet" onClick={() => { setRunning(false); setSeconds(25 * 60); }}>Reset</button></div><p className="focus-note">A gentle 25-minute Pomodoro. Your timer stays right here in your browser.</p></div></div>;
}
