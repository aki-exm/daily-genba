import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as db from '../services/db';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';

const ProjectList: React.FC = () => {
  const [projects, setProjects] = useState<db.Project[]>([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { toast, showToast, clearToast } = useToast();
  const navigate = useNavigate();

  const fetchProjects = useCallback(async () => {
    try {
      const data = await db.getProjects();
      setProjects(data);
      setLoading(false);
    } catch {
      setLoading(false);
      showToast('現場一覧の読み込みに失敗しました。', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  const handleSubmit = async (e: React.BaseSyntheticEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError('現場名を入力してください');
      return;
    }

    setFormError(null);

    try {
      setIsSubmitting(true);
      if (editingId !== null) {
        await db.updateProject(editingId, { name: trimmedName });
        setEditingId(null);
        showToast(`現場「${trimmedName}」を更新しました`);
      } else {
        await db.addProject({ name: trimmedName, status: '進行中' });
        showToast(`現場「${trimmedName}」を追加しました`);
      }

      setName('');
      await fetchProjects();
    } catch {
      showToast('保存に失敗しました。もう一度お試しください。', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (p: db.Project) => {
    const targetId = p.id;
    if (targetId !== undefined) {
      setFormError(null);
      setEditingId(targetId);
      setName(p.name);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDelete = async (p: db.Project) => {
    const targetId = p.id;
    if (targetId === undefined) return;
    if (!window.confirm(`「${p.name}」を削除しますか？\n※この現場に関連付けられた日報の現場名は残ります。`)) return;
    try {
      await db.deleteProject(targetId);
      await fetchProjects();
      showToast(`現場「${p.name}」を削除しました`, 'info');
    } catch {
      showToast('削除に失敗しました。もう一度お試しください。', 'error');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setFormError(null);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-state" role="status">読み込み中...</div>
      </div>
    );
  }

  const activeProjects = projects.filter(p => !p.isDeleted);
  const isEditing = editingId !== null;
  let submitLabel = isEditing ? '更新を保存' : '現場を追加';
  if (isSubmitting) {
    submitLabel = isEditing ? '更新中...' : '追加中...';
  }

  return (
    <div className="container">
      <header className="header-row">
        <h1>現場設定</h1>
        <button
          type="button"
          onClick={() => { void navigate('/'); }}
          className="btn btn-secondary btn-back"
        >
          戻る
        </button>
      </header>

      <main>
        <div className={isEditing ? 'card card-editing' : 'card'}>
          <h2 className={isEditing ? 'card-heading card-heading-editing' : 'card-heading'}>
            {isEditing ? '現場情報を修正' : '現場の新規登録'}
          </h2>
          {formError && (
            <div className="form-error" role="alert">
              {formError}
            </div>
          )}
          <form onSubmit={(e) => { void handleSubmit(e); }} noValidate>
            <div className="form-group">
              <label htmlFor="project-name-input">現場名 *</label>
              <input
                id="project-name-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="例：港区改修工事"
              />
            </div>
            <div className="form-actions">
              {isEditing && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={isSubmitting}
                  className="btn btn-secondary flex-1"
                >
                  中止
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary flex-2"
              >
                {submitLabel}
              </button>
            </div>
          </form>
        </div>

        <section aria-label="登録済み現場一覧">
          <h2 className="section-heading">登録済み現場（{activeProjects.length}件）</h2>
          {activeProjects.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">登録された現場はまだありません</p>
              <p className="empty-state-desc">
                上のフォームからよく行く現場名を追加すると、日報入力画面で選べるようになります。
              </p>
            </div>
          ) : (
            <div className="project-list">
              {activeProjects.map(p => (
                <div key={p.id} className="card project-item">
                  <span className="project-item-name">{p.name}</span>
                  <div className="project-item-actions">
                    <button
                      type="button"
                      onClick={() => { handleEdit(p); }}
                      className="btn btn-secondary btn-xs"
                    >
                      修正
                    </button>
                    <button
                      type="button"
                      onClick={() => { void handleDelete(p); }}
                      className="btn btn-danger btn-xs"
                    >
                      削除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
};

export default ProjectList;
