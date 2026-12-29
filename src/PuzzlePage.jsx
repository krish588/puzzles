import {useEffect, useRef, useState} from 'react';
import {ArrowLeft, Heart, RotateCcw, Sparkles, Trophy} from 'lucide-react';
import {BOARD_COLUMNS, getPuzzleDetails, makeBoard} from './gameData.js';

export default function PuzzlePage({level, levelCount, sheets, onBack, onLevelComplete}) {
  const details=getPuzzleDetails(sheets,level);
  const levelPairs=details.pairs;
  const pairIndices=levelPairs.map((_,index)=>index);
  const maxLives=5;
  const [board, setBoard] = useState(()=>makeBoard(pairIndices,BOARD_COLUMNS,levelPairs));
  const [selected, setSelected] = useState([]);
  const [selectedFact, setSelectedFact] = useState(null);
  const [matched, setMatched] = useState([]);
  const [lives, setLives] = useState(maxLives);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('Choose two tiles to find a historical match.');
  const [levelTransition, setLevelTransition] = useState(false);
  const completionTimer = useRef(null);
  const finished = matched.length === levelPairs.length;
  const gameOver = lives === 0 || finished;
  const progress = Math.round(matched.length / levelPairs.length * 100);

  useEffect(()=>()=>window.clearTimeout(completionTimer.current),[]);

  function restart() {
    window.clearTimeout(completionTimer.current);
    setBoard(makeBoard(pairIndices,BOARD_COLUMNS,levelPairs));
    setSelected([]);
    setSelectedFact(null);
    setMatched([]);
    setLives(maxLives);
    setScore(0);
    setLevelTransition(false);
    setMessage('Choose two tiles to find a historical match.');
  }

  function continueToLevels() {
    window.clearTimeout(completionTimer.current);
    onLevelComplete(level,details.isLastInSheet);
  }

  function choose(tile) {
    if(gameOver||matched.includes(tile.pair)||selected.some(item=>item.id===tile.id))return;
    setSelectedFact(tile.pair);
    if(selected.length===0){setSelected([tile]);return;}
    const first=selected[0];
    setSelected([first,tile]);
    if(first.pair===tile.pair){
      const nextMatched=[...matched,first.pair];
      setMatched(nextMatched);
      setScore(value=>value+20);
      setMessage(`Match! ${levelPairs[first.pair].a} ↔ ${levelPairs[first.pair].b} · +20 points.`);
      setSelected([]);
      if(nextMatched.length===levelPairs.length){
        setLevelTransition(true);
        completionTimer.current=window.setTimeout(()=>onLevelComplete(level,details.isLastInSheet),900);
      }
    }else{
      setLives(value=>Math.max(0,value-1));
      setMessage('Not a match — one life lost.');
      window.setTimeout(()=>setSelected([]),650);
    }
  }

  return <div className="app-shell puzzle-screen">
    <header className="puzzle-topbar">
      <button className="subtle-button puzzle-back-button" onClick={onBack}><ArrowLeft size={14}/> Levels</button>
      <div className="puzzle-level">PUZZLE {level} <span>/ {levelCount} · {details.sheetName}</span></div>
      <button className="icon-btn" onClick={restart} aria-label="Restart level" title="Restart level"><RotateCcw size={17}/></button>
    </header>
    <main className="puzzle-main">
      <aside className="fact-panel" aria-live="polite">
        <span>FACT</span>
        <p>{selectedFact===null?'Select a tile to reveal its historical fact.':levelPairs[selectedFact].fact||'No fact provided for this pair.'}</p>
      </aside>
      <section className="puzzle-stats" aria-label="Score and lives">
        <div className="puzzle-stat score-stat"><span>SCORE</span><strong>{score}</strong></div>
        <div className="puzzle-stat lives-stat"><span>LIVES</span><div className="hearts">{Array.from({length:maxLives},(_,index)=><Heart key={index} size={21} fill={index<lives?'currentColor':'none'} className={index<lives?'alive':'lost'}/>)}</div></div>
      </section>
      <section className="game-panel puzzle-board-panel">
        <div className="progress-line"><div className="progress-track"><div className="progress-fill" style={{width:`${progress}%`}}/></div><span>{matched.length}/{levelPairs.length}</span></div>
        <div className={`board ${levelTransition?'level-transition':''}`} style={{gridTemplateColumns:`repeat(${BOARD_COLUMNS},minmax(0,1fr))`}} aria-label={`Puzzle ${level} board with ${levelPairs.length} pairs`}>
          {board.map((tile,index)=>{
            const isMatched=matched.includes(tile.pair);
            const isSelected=selected.some(item=>item.id===tile.id);
            return <button key={tile.id} onClick={()=>choose(tile)} disabled={gameOver||isMatched||isSelected} className={`tile ${isSelected?'selected':''} ${isMatched?'matched':''}`}>
              <span className="tile-index">{String(index+1).padStart(2,'0')}</span><b>{tile.label}</b><small>{isMatched?'MATCHED':tile.tag}</small>
            </button>;
          })}
          {Array.from({length:BOARD_COLUMNS*BOARD_COLUMNS-board.length},(_,index)=><div key={`empty-${index}`} className="tile-empty" aria-hidden="true"/>)}
        </div>
        <div className={`message ${gameOver?'result':''}`}>
          {gameOver?<><Trophy size={18}/><span>{finished?(level===levelCount?'All sheets complete!':details.isLastInSheet?`${details.sheetName} complete — next sheet ready.`:'Puzzle complete — next puzzle ready.'):`Out of lives. Score: ${score}`}</span><button onClick={finished?continueToLevels:restart}>{finished&&details.isLastInSheet&&level<levelCount?'Next sheet':finished?'Levels':'Retry'}</button></>:<><Sparkles size={16}/><span>{message}</span></>}
        </div>
      </section>
    </main>
  </div>;
}
