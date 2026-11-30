import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarDays, MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import api, { messageFromError } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { dateLabel } from '../utils.js';
import EmptyState from '../components/EmptyState.jsx';

export default function ProjectsPage() {
  const { changed, refreshKey, openProject, openTask, projects, search } = useOutletContext();
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [projectList, setProjects] = useState(projects);

  useEffect(() => {
    api.get('/projects')
      .then(({ data }) => setProjects(data.projects))
      .catch((error) => notify(messageFromError(error), 'error'))
      .finally(() => setLoading(false));
  }, [refreshKey, notify]);
  useEffect(() => setProjects(projects), [projects]);

  const visible = projectList.filter((project) =>
    `${project.name} ${project.description}`.toLowerCase().includes(search.toLowerCase())
  );

  async function remove(project) {
    if (!window.confirm(`Delete “${project.name}”? Its tasks will be kept without a project.`)) return;
    try {
      await api.delete(`/projects/${project._id}`);
      notify('Project deleted');
      changed();
    } catch (error) {
      notify(messageFromError(error), 'error');
    }
  }

  let projectContent;
  if (loading) {
    projectContent = <div className="loading-inline">Gathering your projects…</div>;
  } else if (visible.length) {
    projectContent = (
      <div className="project-grid">
        {visible.map((project) => (
          <ProjectCard key={project._id} project={project} onEdit={openProject} onDelete={remove} onTask={() => openTask({ project: project._id })} />
        ))}
      </div>
    );
  } else {
    projectContent = (
      <div className="project-empty">
        <EmptyState
          title={search ? 'No matching projects' : 'Your project garden is waiting'}
          text={search ? 'Try another search.' : 'Create a project to give your tasks a little structure.'}
          onAction={openProject}
          action="Create a project"
        />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-heading-row">
        <div><span className="eyebrow">THE BIGGER PICTURE</span><h1>Your projects</h1><p>Give the related things a home of their own.</p></div>
        <button className="button button-primary" onClick={openProject}><Plus size={16} /> New project</button>
      </div>
      {projectContent}
    </div>
  );
}

function ProjectCard({ project, onEdit, onDelete, onTask }) {
  return (
    <article className={`project-card project-card-${project.color}`}>
      <div className="project-card-top">
        <span className={`project-icon ${project.color}`}>{project.icon || '✳'}</span>
        <div className="project-card-actions">
          <button className="icon-button tiny" onClick={() => onEdit(project)} title="Edit project"><MoreHorizontal size={17} /></button>
          <button className="icon-button tiny delete-button" onClick={() => onDelete(project)} title="Delete project"><Trash2 size={14} /></button>
        </div>
      </div>
      <span className="project-status">{project.status}</span>
      <h2>{project.name}</h2>
      <p>{project.description || 'A little space to bring your plans together.'}</p>
      <div className="project-card-progress">
        <div className="progress-label"><span>Progress</span><b>{project.progress || 0}%</b></div>
        <div className="progress-track"><span style={{ width: `${project.progress || 0}%` }} /></div>
        <small>{project.completedCount || 0} of {project.taskCount || 0} tasks complete</small>
      </div>
      <div className="project-card-footer">
        {project.deadline && <span><CalendarDays size={14} /> Due {dateLabel(project.deadline)}</span>}
        <button onClick={onTask}>Add task <ArrowUpRight size={14} /></button>
      </div>
    </article>
  );
}
