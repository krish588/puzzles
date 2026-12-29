import {useState} from 'react';
import {Check, ChevronLeft, ChevronRight, Lock, LogOut, Play} from 'lucide-react';
import {getLevelDetails, LEVELS_PER_PAGE, MAX_LEVEL} from './gameData.js';

const pageCount = Math.ceil(MAX_LEVEL / LEVELS_PER_PAGE);

export default function LevelsPage({playerName, unlockedLevel, onSelectLevel, onLogout}) {
  const [page, setPage] = useState(Math.floor((unlockedLevel - 1) / LEVELS_PER_PAGE));
  const firstLevel = page * LEVELS_PER_PAGE + 1;
  const visibleLevels = Array.from(
    {length: Math.min(LEVELS_PER_PAGE, MAX_LEVEL - firstLevel + 1)},
    (_, index) => firstLevel + index
  );

  return <main className="page-shell levels-page">
    <header className="page-topbar">
      <div className="brand">
        <div className="brand-icon"><Play size={18}/></div>
        <div><div className="brand-name">UPSC <span>PUZZLES</span></div><div className="brand-sub">300 LEVELS · LEARN THROUGH PLAY</div></div>
      </div>
      <div className="player-controls"><span>Welcome, <strong>{playerName}</strong></span><button className="subtle-button" onClick={onLogout}><LogOut size={15}/> Log out</button></div>
    </header>
    <section className="levels-content">
      <div className="levels-heading">
        <div><div className="section-kicker">YOUR HISTORY JOURNEY</div><h1>Choose a level</h1><p>Complete a level to unlock the next one.</p></div>
        <div className="unlocked-count">Unlocked through <strong>{unlockedLevel}</strong> / {MAX_LEVEL}</div>
      </div>
      <div className="levels-grid">
        {visibleLevels.map(level=>{
          const details=getLevelDetails(level);
          const locked=level>unlockedLevel;
          const current=level===unlockedLevel;
          return <button key={level} className={`level-tile ${locked?'locked':''} ${current?'current':''}`} disabled={locked} onClick={()=>onSelectLevel(level)}>
            <span className="level-tile-number">{locked?<Lock size={15}/>:level<unlockedLevel?<Check size={17}/>:String(level).padStart(2,'0')}</span>
            <strong>Level {level}</strong>
            <small>{details.chapter.name}</small>
            <span className="level-tile-meta">{details.pairIndices.length} pairs · {details.lives} lives</span>
            {current&&<span className="current-tag">NEXT</span>}
          </button>;
        })}
      </div>
      <nav className="level-pagination" aria-label="Level pages">
        <button className="subtle-button" disabled={page===0} onClick={()=>setPage(value=>Math.max(0,value-1))}><ChevronLeft size={16}/> Previous</button>
        <span>Page {page+1} of {pageCount}</span>
        <button className="subtle-button" disabled={page===pageCount-1} onClick={()=>setPage(value=>Math.min(pageCount-1,value+1))}>Next <ChevronRight size={16}/></button>
      </nav>
    </section>
  </main>;
}
