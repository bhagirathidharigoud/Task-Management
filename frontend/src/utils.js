export const STATUSES = ['To Do', 'In Progress', 'In Review', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
export const COLORS = ['peach', 'mint', 'lavender', 'blue', 'yellow', 'rose'];
export const dateKey = (date) => date ? new Date(date).toISOString().slice(0, 10) : '';
export const dateLabel = (date) => date ? new Date(date).toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : 'No date';
export const inputDate = (date) => date ? new Date(date).toISOString().slice(0, 10) : '';
export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
