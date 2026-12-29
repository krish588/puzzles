import {useState} from 'react';
import LoginPage from './LoginPage.jsx';
import LevelsPage from './LevelsPage.jsx';
import PuzzlePage from './PuzzlePage.jsx';
import {MAX_LEVEL} from './gameData.js';

function getSavedPlayerName() {
  return localStorage.getItem('hm-player-name') || '';
}

function getUnlockedLevel() {
  const saved = Number(localStorage.getItem('hm-level') || 1);
  return Number.isInteger(saved) && saved >= 1 && saved <= MAX_LEVEL ? saved : 1;
}

export default function App() {
  const [playerName, setPlayerName] = useState(getSavedPlayerName);
  const [unlockedLevel, setUnlockedLevel] = useState(getUnlockedLevel);
  const [page, setPage] = useState('login');
  const [currentLevel, setCurrentLevel] = useState(1);

  function login(name) {
    localStorage.setItem('hm-player-name', name);
    setPlayerName(name);
    setPage('levels');
  }

  function completeLevel(level) {
    const nextUnlocked = Math.min(MAX_LEVEL, Math.max(unlockedLevel, level + 1));
    localStorage.setItem('hm-level', String(nextUnlocked));
    setUnlockedLevel(nextUnlocked);
    setPage('levels');
  }

  function logout() {
    localStorage.removeItem('hm-player-name');
    setPlayerName('');
    setPage('login');
  }

  if (page === 'login') return <LoginPage initialName={playerName} onLogin={login}/>;
  if (page === 'levels') return <LevelsPage playerName={playerName} unlockedLevel={unlockedLevel} onSelectLevel={level=>{setCurrentLevel(level);setPage('puzzle');}} onLogout={logout}/>;
  return <PuzzlePage level={currentLevel} onBack={()=>setPage('levels')} onLevelComplete={completeLevel}/>;
}
