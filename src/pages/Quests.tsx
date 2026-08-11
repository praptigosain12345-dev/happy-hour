import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function Quests() {
  const { quests, points } = useApp();
  const navigate = useNavigate();

  return (
    <div className="og-app">
      <div className="og-app__header">
        <div className="og-app__title-row">
          <div>
            <p className="og-app__eyebrow">Quests</p>
            <h1 className="og-app__title">Level up locally</h1>
            <p className="og-access__lede" style={{ marginTop: 16 }}>
              Complete neighbourhood challenges to earn bonus points.
            </p>
          </div>
          <span className="og-app-header__pts">{points} pts</span>
        </div>
      </div>

      <div className="og-app__list" style={{ gap: 24 }}>
        {quests.map((q) => {
          const pct = Math.min(100, (q.progress / q.target) * 100);
          return (
            <div
              key={q.id}
              className={`card card--soft quest-card${q.completed ? ' completed' : ''}`}
              style={{ padding: 24 }}
            >
              <div className="row-between">
                <h3 className="display h3">{q.title}</h3>
                <span className="og-app-header__pass">+{q.reward}</span>
              </div>
              <p style={{ marginTop: 10, color: 'rgba(0,0,0,0.65)' }}>{q.description}</p>
              <div className="progress-track" style={{ marginTop: 18 }} aria-hidden>
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="row-between" style={{ marginTop: 14 }}>
                <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>
                  {q.completed
                    ? 'Completed!'
                    : `Progress: ${q.progress}/${q.target}`}
                </span>
                {!q.completed && (
                  <button
                    type="button"
                    className="og-app__area"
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
