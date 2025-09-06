
import React, { useState } from 'react';

interface LoginScreenProps {
  onLogin: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple hardcoded credentials for demonstration
    if (username === 'admin' && password === 'password') {
      setError('');
      onLogin();
    } else {
      setError('Credenciais inválidas. Tente "admin" e "password".');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md bg-surface rounded-2xl shadow-2xl p-8 space-y-6 transform transition-all hover:scale-105 duration-300">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-on-surface">Bem-vindo</h1>
          <p className="text-on-surface-secondary mt-2">Faça login para gerenciar seu estoque.</p>
        </div>
        
        {error && (
          <div className="bg-danger/20 border border-danger text-danger px-4 py-3 rounded-lg text-center">
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="text-sm font-bold text-on-surface-secondary block mb-2">Usuário</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full px-4 py-3 bg-background border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-bold text-on-surface-secondary block mb-2">Senha</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="password"
              className="w-full px-4 py-3 bg-background border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary transition-transform transform hover:scale-105"
          >
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;
