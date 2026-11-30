import api, { messageFromError } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function useTaskActions(changed) {
  const { notify } = useToast();
  async function toggle(task) {
    try {
      await api.patch(`/tasks/${task._id}`, { status: task.status === 'Completed' ? 'To Do' : 'Completed' });
      notify(task.status === 'Completed' ? 'Task reopened' : 'Nicely done — task completed');
      changed();
    } catch (error) {
      notify(messageFromError(error), 'error');
    }
  }
  async function remove(task) {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      notify('Task deleted');
      changed();
    } catch (error) {
      notify(messageFromError(error), 'error');
    }
  }
  async function changeStatus(taskId, status) {
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      changed();
    } catch (error) {
      notify(messageFromError(error), 'error');
    }
  }
  return { toggle, remove, changeStatus };
}
