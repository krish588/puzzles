import {useEffect, useRef, useState} from 'react';
import {ArrowLeft, Heart, RotateCcw, Sparkles, Trophy} from 'lucide-react';
import {getLevelDetails, makeBoard, MAX_LEVEL, PAIRS} from './gameData.js';

export default function PuzzlePage({level, onBack, onLevelComplete}) {
  const details = getLevelDetails(level);
  const [board, setBoard] = useState(()=>makeBoard(details.pairIndices, details.columns));
  const [selected, setSelected] = useState([]);
  const [matched, setMatched] = useState([]);
  const [lives, setLives] = useState(details.lives);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('Choose two tiles to find a historical match.');
  const [levelTransition, setLevelTransition] = useState(false);
  const completionTimer = useRef(null);
  const finished = matched.length === details.pairIndices.length;
  const gameOver = lives === 0 || finished;
  const progress = Math.round(matched.length / details.pairIndices.length * 100);

  useEffect(()=>()=>window.clearTimeout(completionTimer.current),[]);

  function restart() {
    window.clearTimeout(completionTimer.current);
    setBoard(makeBoard(details.pairIndices,details.columns));
    setSelected([]);
    setMatched([]);
    setLives(details.lives);
    setScore(0);
    setLevelTransition(false);
    setMessage('Choose two tiles to find a historical match.');
  }

  function continueToLevels() {
    window.clearTimeout(completionTimer.current);
    onLevelComplete(level);
  }

  function choose(tile) {
    if(gameOver||matched.includes(tile.pair)||selected.some(item=>item.id===tile.id))return;
    if(selected.length===0){setSelected([tile]);return;}
    const first=selected[0];
    setSelected([first,tile]);
    if(first.pair===tile.pair){
      const nextMatched=[...matched,first.pair];
      setMatched(nextMatched);
      setScore(value=>value+20);
      setMessage(`Match! ${PAIRS[first.pair].a} ↔ ${PAIRS[first.pair].b} · +20 points.`);
      setSelected([]);
      if(nextMatched.length===details.pairIndices.length){
        setLevelTransition(true);
        completionTimer.current=window.setTimeout(()=>onLevelComplete(level),900);
      }
    }else{
      setLives(value=>Math.max(0,value-1));
      setMessage('Not a match — one life lost.');
      window.setTimeout(()=>setSelected([]),650);
    }
  }

  return <div className="app-shell puzzle-screen">
    <header className="puzzle-topbar">
      <button className="subtle-button" onClick={onBack}><ArrowLeft size={17}/> Levels</button>
      <div className="puzzle-level">LEVEL {level} <span>/ {MAX_LEVEL}</span></div>
      <button className="icon-btn" onClick={restart} aria-label="Restart level" title="Restart level"><RotateCcw size={17}/></button>
    </header>
    <main className="puzzle-main">
      <section className="puzzle-stats" aria-label="Score and lives">
        <div className="puzzle-stat score-stat"><span>SCORE</span><strong>{score}</strong></div>
        <div className="puzzle-stat lives-stat"><span>LIVES</span><div className="hearts">{Array.from({length:details.lives},(_,index)=><Heart key={index} size={21} fill={index<lives?'currentColor':'none'} className={index<lives?'alive':'lost'}/>)}</div></div>
      </section>
      <section className="game-panel puzzle-board-panel">
        <div className="progress-line"><div className="progress-track"><div className="progress-fill" style={{width:`${progress}%`}}/></div><span>{matched.length}/{details.pairIndices.length}</span></div>
        <div className={`board ${levelTransition?'level-transition':''}`} style={{gridTemplateColumns:`repeat(${details.columns},minmax(0,1fr))`}} aria-label={`Level ${level} board with ${details.pairIndices.length} pairs`}>
          {board.map((tile,index)=>{
            const isMatched=matched.includes(tile.pair);
            const isSelected=selected.some(item=>item.id===tile.id);
            return <button key={tile.id} onClick={()=>choose(tile)} disabled={gameOver||isMatched||isSelected} className={`tile ${isSelected?'selected':''} ${isMatched?'matched':''}`}>
              <span className="tile-index">{String(index+1).padStart(2,'0')}</span><b>{tile.label}</b><small>{isMatched?'MATCHED':tile.tag}</small>
            </button>;
          })}
        </div>
        <div className={`message ${gameOver?'result':''}`}>
          {gameOver?<><Trophy size={18}/><span>{finished?(level===MAX_LEVEL?'All 300 levels complete!':'Level complete — next level unlocked.'):`Out of lives. Score: ${score}`}</span><button onClick={finished?continueToLevels:restart}>{finished?'Levels':'Retry'}</button></>:<><Sparkles size={16}/><span>{message}</span></>}
        </div>
      </section>
    </main>
  </div>;
}
