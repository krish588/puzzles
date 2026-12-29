import {useState} from 'react';
import {Check, ChevronLeft, ChevronRight, Lock, LogOut, Play} from 'lucide-react';
import {ALL_LEVELS_UNLOCKED, getPuzzleDetails, LEVELS_PER_PAGE} from './gameData.js';

export default function LevelsPage({playerName, unlockedLevel, levelCount, sheets, sheetError, onRetrySheetData, onSelectLevel, onLogout}) {
  const pageCount=Math.max(1,Math.ceil(levelCount/LEVELS_PER_PAGE));
  const [page, setPage] = useState(Math.floor((unlockedLevel - 1) / LEVELS_PER_PAGE));
  const visiblePage=Math.min(page,pageCount-1);
  const firstLevel = visiblePage * LEVELS_PER_PAGE + 1;
  const visibleLevels = Array.from(
    {length: Math.max(0,Math.min(LEVELS_PER_PAGE,levelCount-firstLevel+1))},
    (_, index) => firstLevel + index
  );

  return <main className="page-shell levels-page">
    <header className="page-topbar">
      <div className="brand">
        <div className="brand-icon"><Play size={18}/></div>
        <div><div className="brand-name">UPSC <span>PUZZLES</span></div><div className="brand-sub">SHEET-BASED PUZZLES · LEARN THROUGH PLAY</div></div>
      </div>
      <div className="player-controls"><span>Welcome, <strong>{playerName}</strong></span><button className="subtle-button" onClick={onLogout}><LogOut size={15}/> Log out</button></div>
    </header>
    <section className="levels-content">
      <div className="levels-heading">
        <div><div className="section-kicker">YOUR HISTORY JOURNEY</div><h1>Choose a puzzle</h1><p>{ALL_LEVELS_UNLOCKED?`${levelCount} puzzles are currently available.`:'Complete a puzzle to unlock the next one.'}</p></div>
        <div className="unlocked-count">{ALL_LEVELS_UNLOCKED?`All ${levelCount} puzzles unlocked`:<>Unlocked through <strong>{unlockedLevel}</strong> / {levelCount}</>}</div>
      </div>
      {sheetError&&<div className="sheet-warning" role="status"><span>{sheetError}</span><button className="subtle-button" onClick={onRetrySheetData}>Retry sheet</button></div>}
      <div className="levels-grid">
        {visibleLevels.map(level=>{
          const details=getPuzzleDetails(sheets,level);
          const locked=!ALL_LEVELS_UNLOCKED&&level>unlockedLevel;
          const current=!ALL_LEVELS_UNLOCKED&&level===unlockedLevel;
          return <button key={level} className={`level-tile ${locked?'locked':''} ${current?'current':''}`} disabled={locked} onClick={()=>onSelectLevel(level)}>
            <span className="level-tile-number">{locked?<Lock size={15}/>:level<unlockedLevel?<Check size={17}/>:String(level).padStart(2,'0')}</span>
            <strong>Puzzle {level}</strong>
            <small>{details.sheetName} · Puzzle {details.puzzleNumber}</small>
            <span className="level-tile-meta">{details.pairs.length} pairs</span>
            {current&&<span className="current-tag">NEXT</span>}
          </button>;
        })}
      </div>
      <nav className="level-pagination" aria-label="Level pages">
        <button className="subtle-button" disabled={visiblePage===0} onClick={()=>setPage(value=>Math.max(0,value-1))}><ChevronLeft size={16}/> Previous</button>
        <span>Page {visiblePage+1} of {pageCount}</span>
        <button className="subtle-button" disabled={visiblePage===pageCount-1} onClick={()=>setPage(value=>Math.min(pageCount-1,value+1))}>Next <ChevronRight size={16}/></button>
      </nav>
    </section>
  </main>;
}
