import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function Quests() {
  const { quests, points } = useApp();
  const navigate = useNavigate();

  return (
    <div className="page stack">
      <div className="row-between">
        <div>
          <p className="eyebrow">Quests</p>
          <h1 className="display h1">Level up locally</h1>
        </div>
        <span className="badge badge-points">{points} pts</span>
      </div>
      <p className="muted" style={{ fontWeight: 600 }}>
        Complete neighbourhood challenges to earn bonus points.
      </p>

      <div className="stack">
        {quests.map((q) => {
          const pct = Math.min(100, (q.progress / q.target) * 100);
          return (
            <div
              key={q.id}
              className={`card card--soft quest-card${q.completed ? ' completed' : ''}`}
            >
              <div className="row-between">
                <h3 className="display h3">{q.title}</h3>
                <span className="badge badge-points">+{q.reward}</span>
              </div>
              <p style={{ fontWeight: 600 }}>{q.description}</p>
              <div className="progress-track" aria-hidden>
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="row-between">
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                  {q.completed
                    ? 'Completed!'
                    : `Progress: ${q.progress}/${q.target}`}
                </span>
                {!q.completed && (
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() =>
                      navigate(q.id === 'q3' ? '/add' : '/explore')
                    }
                  >
                    {q.id === 'q3' ? 'Add spot' : 'Explore'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
