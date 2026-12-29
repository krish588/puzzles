import {useState} from 'react';
import {History, Sparkles} from 'lucide-react';

export default function LoginPage({initialName, onLogin}) {
  const [name, setName] = useState(initialName);

  function submit(event) {
    event.preventDefault();
    const playerName = name.trim();
    if (playerName) onLogin(playerName);
  }

  return <main className="page-shell login-page">
    <section className="login-card panel">
      <div className="brand-icon"><History size={22}/></div>
      <div className="eyebrow"><Sparkles size={14}/> THE UPSC CHALLENGE</div>
      <h1>Welcome to<br/><em>UPSC Puzzles</em></h1>
      <p>Enter a player name to begin your journey through 300 levels of Indian history.</p>
      <form className="login-form" onSubmit={submit}>
        <label htmlFor="player-name">Player name</label>
        <input id="player-name" autoComplete="nickname" maxLength={24} onChange={event=>setName(event.target.value)} placeholder="Your name" required value={name}/>
        <button className="primary-button" type="submit">Continue to levels</button>
      </form>
      <small className="local-login-note">Your name and progress are saved only in this browser.</small>
    </section>
  </main>;
}
