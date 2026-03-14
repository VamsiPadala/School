import { useState, useEffect } from 'react'
import { 
  Plus, Trash2, Edit3, School as SchoolIcon, MapPin, User, Check, X, 
  Search, GraduationCap, LogIn, UserPlus, LogOut, Mail, Lock 
} from 'lucide-react'
import './App.css'

// Initial Mock Data for Schools
const INITIAL_SCHOOLS = [
  { id: 1, name: "Global International", location: "New York", principal: "Dr. Sarah Miller", students: 1200 },
  { id: 2, name: "Sunrise Public School", location: "London", principal: "John Doe", students: 850 }
];

function App() {
  // --- AUTH STATE ---
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [authData, setAuthData] = useState({ email: '', password: '', schoolName: '' });

  // --- SCHOOLS STATE ---
  const [schools, setSchools] = useState(() => {
    const saved = localStorage.getItem('schools');
    return saved ? JSON.parse(saved) : INITIAL_SCHOOLS;
  });
  const [formData, setFormData] = useState({ name: '', location: '', principal: '', students: '' });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // --- PERSISTENCE ---
  useEffect(() => {
    localStorage.setItem('schools', JSON.stringify(schools));
  }, [schools]);

  useEffect(() => {
    if (user) localStorage.setItem('currentUser', JSON.stringify(user));
    else localStorage.removeItem('currentUser');
  }, [user]);

  // --- AUTH LOGIC ---
  const handleAuth = (e) => {
    e.preventDefault();
    const allUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');

    if (authMode === 'register') {
      if (allUsers.find(u => u.email === authData.email)) {
        alert("User already exists!");
        return;
      }
      const newUser = { ...authData, id: Date.now() };
      localStorage.setItem('registeredUsers', JSON.stringify([...allUsers, newUser]));
      alert("Registration successful! Please login.");
      setAuthMode('login');
    } else {
      const foundUser = allUsers.find(u => u.email === authData.email && u.password === authData.password);
      if (foundUser) {
        setUser(foundUser);
      } else {
        alert("Invalid email or password!");
      }
    }
  };

  const handleLogout = () => {
    setUser(null);
    setAuthData({ email: '', password: '', schoolName: '' });
  };

  // --- CRUD OPERATIONS ---
  const handleCreate = (e) => {
    e.preventDefault();
    const newSchool = { ...formData, id: Date.now(), students: parseInt(formData.students) || 0 };
    setSchools([...schools, newSchool]);
    setFormData({ name: '', location: '', principal: '', students: '' });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    setSchools(schools.map(s => s.id === editingId ? { ...formData, id: editingId, students: parseInt(formData.students) } : s));
    setEditingId(null);
    setFormData({ name: '', location: '', principal: '', students: '' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this school?')) setSchools(schools.filter(s => s.id !== id));
  };

  const startEdit = (school) => {
    setEditingId(school.id);
    setFormData({ name: school.name, location: school.location, principal: school.principal, students: school.students });
  };

  // --- SEARCH FILTER ---
  const filteredSchools = schools.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- AUTH VIEW ---
  if (!user) {
    return (
      <div className="auth-overlay">
        <div className="auth-card animate-in">
          <div className="auth-header">
            <GraduationCap size={48} className="accent-color" />
            <h1>{authMode === 'login' ? 'Welcome Back' : 'Join EduManager'}</h1>
            <p>{authMode === 'login' ? 'Enter credentials to access dashboard' : 'Create your school administrator account'}</p>
          </div>
          
          <form onSubmit={handleAuth} className="auth-form">
            {authMode === 'register' && (
              <div className="form-group">
                <label>Primary School Name</label>
                <div className="input-wrapper">
                  <SchoolIcon size={18} className="input-icon" />
                  <input 
                    required 
                    value={authData.schoolName}
                    onChange={e => setAuthData({...authData, schoolName: e.target.value})}
                    placeholder="e.g. Heritage High"
                  />
                </div>
              </div>
            )}
            
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input 
                  type="email" 
                  required 
                  value={authData.email}
                  onChange={e => setAuthData({...authData, email: e.target.value})}
                  placeholder="admin@school.com"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input 
                  type="password" 
                  required 
                  value={authData.password}
                  onChange={e => setAuthData({...authData, password: e.target.value})}
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary auth-btn">
              {authMode === 'login' ? <><LogIn size={18}/> Login</> : <><UserPlus size={18}/> Register</>}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              {authMode === 'login' ? "Don't have an account?" : "Already registered?"}
              <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
                {authMode === 'login' ? 'Create Account' : 'Login Now'}
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // --- DASHBOARD VIEW ---
  return (
    <div className="app-container">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <GraduationCap size={48} className="logo-icon" />
            <div>
              <h1>EduManager</h1>
              <p>Admin: {user.email}</p>
            </div>
          </div>
          
          <div className="header-actions">
            <div className="search-bar">
              <Search size={20} className="search-icon" />
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button onClick={handleLogout} className="btn btn-secondary logout-btn" title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="form-container">
          <div className="card form-card">
            <div className="card-header">
              <SchoolIcon size={24} className="accent-color" />
              <h2>{editingId ? 'Edit Institution' : 'Register New School'}</h2>
            </div>
            <form onSubmit={editingId ? handleUpdate : handleCreate} className="school-form">
              <div className="form-group">
                <label>School Name</label>
                <div className="input-wrapper">
                  <SchoolIcon size={18} className="input-icon" />
                  <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Location</label>
                <div className="input-wrapper">
                  <MapPin size={18} className="input-icon" />
                  <input required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Principal</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input required value={formData.principal} onChange={e => setFormData({...formData, principal: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Students</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input type="number" required value={formData.students} onChange={e => setFormData({...formData, students: e.target.value})} />
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">{editingId ? 'Update' : 'Register'}</button>
                {editingId && <button type="button" onClick={() => {setEditingId(null); setFormData({name:'',location:'',principal:'',students:''})}} className="btn btn-secondary">Cancel</button>}
              </div>
            </form>
          </div>
        </div>

        <div className="list-container">
          <h3>Active Institutions ({filteredSchools.length})</h3>
          <div className="school-grid">
            {filteredSchools.map(school => (
              <div key={school.id} className="card school-card animate-in">
                <div className="card-badge">{school.students} Students</div>
                <div className="school-info">
                  <h3>{school.name}</h3>
                  <div className="info-row"><MapPin size={14} /> {school.location}</div>
                  <div className="info-row"><User size={14} /> Principal: {school.principal}</div>
                </div>
                <div className="card-footer">
                  <button onClick={() => startEdit(school)} className="action-btn edit"><Edit3 size={18} /></button>
                  <button onClick={() => handleDelete(school.id)} className="action-btn delete"><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
