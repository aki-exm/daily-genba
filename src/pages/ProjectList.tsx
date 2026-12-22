import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as db from '../services/db';

const ProjectList: React.FC = () => {
  const [projects, setProjects] = useState<db.Project[]>([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchProjects = useCallback(async () => {
    const data = await db.getProjects();
    setProjects(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  const handleSubmit = async (e: React.BaseSyntheticEvent) => {
    e.preventDefault();
    if (!name) {
      alert('現場名を入力してください');
      return;
    }

    if (editingId !== null) {
      await db.updateProject(editingId, { name });
      setEditingId(null);
    } else {
      await db.addProject({ name, status: '進行中' });
    }

    setName('');
    void fetchProjects();
  };

  const handleEdit = (p: db.Project) => {
    const targetId = p.id;
    if (targetId !== undefined) {
      setEditingId(targetId);
      setName(p.name);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('この現場を削除しますか？\n※この現場に関連付けられた日報の現場名が表示されなくなる可能性があります。')) return;
    await db.deleteProject(id);
    void fetchProjects();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
  };

  if (loading) return <div className="container">読み込み中...</div>;

  const activeProjects = projects.filter(p => !p.isDeleted);

  return (
    <div className="container">
      <header>
        <h1>現場設定</h1>
        <button onClick={() => { void navigate('/'); }} className="btn btn-secondary btn-back">戻る</button>
      </header>

      <main>
        <div className={editingId !== null ? 'card card-editing' : 'card'}>
          <h3>{editingId !== null ? '現場情報を修正' : '現場の新規登録'}</h3>
          <form onSubmit={(e) => { void handleSubmit(e); }}>
            <div className="form-group">
              <label>現場名 *</label>
              <input type="text" value={name} onChange={(e) => { setName(e.target.value); }} placeholder="例：港区改修工事" />
            </div>
            <div className="form-actions">
              {editingId !== null && (
                <button type="button" onClick={() => { cancelEdit(); }} className="btn btn-secondary flex-1">中止</button>
              )}
              <button type="submit" className={editingId !== null ? 'btn btn-success flex-2' : 'btn btn-success flex-2 mt-8'}>
                {editingId !== null ? '更新を保存' : '現場を追加'}
              </button>
            </div>
          </form>
        </div>

        <h3>登録済み現場</h3>
        {activeProjects.length === 0 ? <p>登録された現場はありません</p> : (
          <div className="card table-card">
            <table className="mobile-table project-table">
              <thead>
                <tr>
                  <th>現場名</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {activeProjects.map(p => (
                  <tr key={p.id}>
                    <td data-label="現場名" className="project-name-cell">{p.name}</td>
                    <td data-label="操作">
                      <div className="table-actions">
                        <button onClick={() => { handleEdit(p); }} className="btn btn-info btn-xs">修正</button>
                        <button onClick={() => {
                          const targetId = p.id;
                          if (targetId !== undefined) {
                            void handleDelete(targetId);
                          }
                        }} className="btn btn-danger btn-xs">削除</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProjectList;
