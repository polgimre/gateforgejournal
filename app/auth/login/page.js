'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import '@/app/styles/auth.css';

export default function Login() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // LOGIN
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: formData.username,
            password: formData.password
          })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Belépés sikertelen');

        // Token mentése (localStorage vagy cookie)
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', data.userId);
        
        router.push('/');
      } else {
        // REGISTER
        if (formData.password !== formData.confirmPassword) {
          throw new Error('A jelszavak nem egyeznek');
        }

        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: formData.username,
            email: formData.email,
            password: formData.password,
            firstName: formData.firstName,
            lastName: formData.lastName
          })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Regisztráció sikertelen');

        // Token mentése és belépés
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', data.userId);
        
        router.push('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-overlay"></div>
      
      <div className="auth-card min-inline-lg p-8">
        <div className="auth-header mb-6" style={{ textAlign: 'center' }}>
          <Image 
            src="/images/gf_journal.png" 
            alt="GateForge Journal" 
            width={300}
            height={100}
            style={{ width: 'auto', height: 'auto', margin: '0 auto', display: 'block' }}
          />
          <h1>{isLogin ? 'Belépés' : 'Regisztráció'}</h1>
          <p className="auth-subtitle">
            {isLogin 
              ? 'Jelentkezz be, hogy kezelhesd feladataidat'
              : 'Hozz létre új fiókot'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="error-message">{error}</div>}

          {/* REGISZTRÁCIÓNÁL MEGJELENŐ MEZŐK */}
          {!isLogin && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label>Keresztnév</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="Keresztnév"
                  />
                </div>
                <div className="form-group">
                  <label>Vezetéknév</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Vezetéknév"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="pl. you@example.com"
                  required
                />
              </div>
            </>
          )}

          {/* ÖSSZES MEZŐNÉL MEGJELENŐ MEZŐK */}
          <div className="form-group">
            <label>Felhasználónév</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Becenév"
              required
            />
          </div>

          <div className="form-group">
            <label>Jelszó</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          {/* REGISZTRÁCIÓNÁL JELSZÓM MEGERŐSÍTÉS */}
          {!isLogin && (
            <div className="form-group">
              <label>Jelszó megerősítése</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="auth-button"
          >
            {loading ? 'Betöltés...' : (isLogin ? 'Belépés' : 'Regisztráció')}
          </button>
        </form>

        <div className="auth-toggle">
          <p>
            {isLogin ? 'Nincs még fiókod?' : 'Már van fiókod?'}
            {' '}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setFormData({
                  username: '',
                  email: '',
                  password: '',
                  confirmPassword: '',
                  firstName: '',
                  lastName: ''
                });
              }}
              className="toggle-button"
            >
              {isLogin ? 'Regisztrálj' : 'Lépj be'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
