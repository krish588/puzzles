import {useEffect, useState} from 'react';
import {Moon, Sun} from 'lucide-react';
import LoginPage from './LoginPage.jsx';
import LevelsPage from './LevelsPage.jsx';
import PuzzlePage from './PuzzlePage.jsx';
import {getPuzzleCount, PAIRS} from './gameData.js';
import {loadSheetTabs} from './sheetData.js';

const DEFAULT_SHEETS = [{name:'Built-in pairs',pairs:PAIRS}];

function getSavedPlayerName() {
  return localStorage.getItem('hm-player-name') || '';
}

function getUnlockedLevel() {
  const saved = Number(localStorage.getItem('hm-level') || 1);
  return Number.isInteger(saved) && saved >= 1 ? saved : 1;
}

function getSavedTheme() {
  return localStorage.getItem('hm-theme')==='dark'?'dark':'light';
}

export default function App() {
  const [playerName, setPlayerName] = useState(getSavedPlayerName);
  const [unlockedLevel, setUnlockedLevel] = useState(getUnlockedLevel);
  const [page, setPage] = useState('login');
  const [currentLevel, setCurrentLevel] = useState(1);
  const [sheets, setSheets] = useState(DEFAULT_SHEETS);
  const [sheetError, setSheetError] = useState('');
  const [sheetRetry, setSheetRetry] = useState(0);
  const [theme, setTheme] = useState(getSavedTheme);
  const levelCount=getPuzzleCount(sheets);
  const currentUnlockedLevel=Math.min(unlockedLevel,Math.max(1,levelCount));

  useEffect(()=>{
    document.documentElement.dataset.theme=theme;
    localStorage.setItem('hm-theme',theme);
    document.querySelector('meta[name="theme-color"]').setAttribute('content',theme==='dark'?'#111a1d':'#f3f6f4');
  },[theme]);

  useEffect(()=>{
    let active=true;
    loadSheetTabs()
      .then(loadedSheets=>{
        if(active){
          setSheets(loadedSheets);
          setSheetError('');
        }
      })
      .catch(error=>{
        if(active){
          const reason=error instanceof Error?error.message:String(error);
          setSheetError(`Google Sheets data is not ready. ${reason} Using built-in pairs for now.`);
        }
      });
    return ()=>{active=false;};
  },[sheetRetry]);

  function login(name) {
    localStorage.setItem('hm-player-name', name);
    setPlayerName(name);
    setPage('levels');
  }

  function completeLevel(level,isLastInSheet) {
    const nextUnlocked = Math.min(levelCount, Math.max(currentUnlockedLevel, level + 1));
    localStorage.setItem('hm-level', String(nextUnlocked));
    setUnlockedLevel(nextUnlocked);
    if(isLastInSheet&&level<levelCount){
      setCurrentLevel(level+1);
      setPage('puzzle');
      return;
    }
    setPage('levels');
  }

  function logout() {
    localStorage.removeItem('hm-player-name');
    setPlayerName('');
    setPage('login');
  }

  let content;
  if (page === 'login') content=<LoginPage initialName={playerName} onLogin={login}/>;
  else if (page === 'levels') content=<LevelsPage playerName={playerName} unlockedLevel={currentUnlockedLevel} levelCount={levelCount} sheets={sheets} sheetError={sheetError} onRetrySheetData={()=>setSheetRetry(value=>value+1)} onSelectLevel={level=>{setCurrentLevel(level);setPage('puzzle');}} onLogout={logout}/>;
  else content=<PuzzlePage key={`${currentLevel}-${levelCount}`} level={currentLevel} levelCount={levelCount} sheets={sheets} onBack={()=>setPage('levels')} onLevelComplete={completeLevel}/>;

  const nextTheme=theme==='light'?'dark':'light';
  return <>
    {content}
    <button className="theme-toggle" onClick={()=>setTheme(nextTheme)} aria-label={`Switch to ${nextTheme} theme`} aria-pressed={theme==='dark'} title={`Switch to ${nextTheme} theme`}>
      {theme==='light'?<Moon size={17}/>:<Sun size={17}/>}
      <span>{theme==='light'?'Dark mode':'Light mode'}</span>
    </button>
  </>;
}
