import { useEffect, useState } from 'react';
import './App.css';

const API = 'http://localhost:4000/api';

function AuthForm({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const url = `${API}/auth/${mode}`;
      const body = mode === 'register' ? { username, email, password } : { email, password };
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error');
      if (mode === 'login') {
        onLogin(data.token);
      } else {
        setMsg('Registered. You can now login.');
        setMode('login');
      }
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div className="auth">
      <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
      <form onSubmit={submit}>
        {mode === 'register' && (
          <div>
            <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
          </div>
        )}
        <div>
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div>
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        <div>
          <button type="submit">{mode === 'login' ? 'Login' : 'Register'}</button>
          <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Switch to Register' : 'Switch to Login'}
          </button>
        </div>
        {msg && <div className="msg">{msg}</div>}
      </form>
    </div>
  );
}

function TodoApp({ token, onLogout }) {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await fetch(`${API}/todos`, { headers });
    if (res.ok) {
      setTodos(await res.json());
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const res = await fetch(`${API}/todos`, { method: 'POST', headers, body: JSON.stringify({ text }) });
    if (res.ok) {
      const newTodo = await res.json();
      setTodos(t => [...t, newTodo]);
      setText('');
    }
  };

  const toggle = async (id) => {
    const res = await fetch(`${API}/todos/${id}/toggle`, { method: 'PATCH', headers });
    if (res.ok) {
      const changed = await res.json();
      setTodos(t => t.map(x => x.id === id ? changed : x));
    }
  };

  const remove = async (id) => {
    const res = await fetch(`${API}/todos/${id}`, { method: 'DELETE', headers });
    if (res.status === 204) {
      setTodos(t => t.filter(x => x.id !== id));
    }
  };

  const removeCompleted = async () => {
    const res = await fetch(`${API}/todos`, { method: 'DELETE', headers });
    if (res.status === 204) load();
  };

  return (
    <div className="todo">
      <div className="top">
        <h2>Todos</h2>
        <button onClick={onLogout}>Logout</button>
      </div>
      <form onSubmit={add}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="What needs to be done?" />
        <button type="submit">+</button>
      </form>
      <ul>
        {todos.map(t => (
          <li key={t.id} style={{ textDecoration: t.completed ? 'line-through' : 'none' }}>
            <input type="checkbox" checked={t.completed} onChange={() => toggle(t.id)} />
            {t.text}
            <button onClick={() => remove(t.id)}>x</button>
          </li>
        ))}
      </ul>
      <div>
        <button onClick={removeCompleted}>Remove checked</button>
        <div>{todos.filter(t => t.completed).length} checked</div>
      </div>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  const handleLogin = (tok) => {
    localStorage.setItem('token', tok);
    setToken(tok);
  };
  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  return (
    <div className="App">
      {!token ? <AuthForm onLogin={handleLogin} /> : <TodoApp token={token} onLogout={handleLogout} />}
    </div>
  );
}

export default App;