import { Flower2, Plus } from 'lucide-react';
export default function EmptyState({ title = 'A little breathing room', text = 'Nothing here yet. Add something you want to make room for.', onAction, action = 'Add a task' }) {
  return <div className="empty-state"><div className="empty-flower"><Flower2 size={28} /></div><h3>{title}</h3><p>{text}</p>{onAction && <button className="button button-primary" onClick={onAction}><Plus size={16} />{action}</button>}</div>;
}
