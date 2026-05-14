// client/src/components/Login.jsx
import React, { useState } from 'react';

function Login() {
  const [usn, setUsn] = useState('');
  const [password, setPassword] = useState('');

  // Paste the function here
  async function handleLogin(e) {
    e.preventDefault(); // Prevent page reload on form submit
    const response = await fetch('http://localhost:5000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usn, password })
    });

    const data = await response.json();
    if (response.ok) {
      localStorage.setItem('token', data.token); 
      alert("Logged in!");
      // Redirect user to the jobs page here
    } else {
      alert(data.message);
    }
  }

  return (
    <form onSubmit={handleLogin}>
      <input type="text" value={usn} onChange={(e) => setUsn(e.target.value)} placeholder="USN" />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
      <button type="submit">Log In</button>
    </form>
  );
}

export default Login;