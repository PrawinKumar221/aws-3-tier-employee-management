import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Users, Building2, LayoutDashboard, LogOut, Menu, X,
  Search, Plus, Pencil, Trash2, BriefcaseBusiness, UserCircle
} from 'lucide-react'
import api from './api'

function getError(error) {
  return error.response?.data?.message ||
    error.response?.data?.detail ||
    error.message ||
    'Something went wrong. Please try again.'
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('userRoles', JSON.stringify(data.roles || []))
      localStorage.setItem('userEmail', email)
      onLogin(data)
    } catch (err) {
      setError(getError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-mark"><BriefcaseBusiness size={28} /></div>
        <h2>Employee Management</h2>
        <p className="text-secondary mb-4">Sign in to your workspace</p>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={submit}>
          <label className="form-label">Email address</label>
          <input className="form-control mb-3" type="email" required
            autoComplete="username" value={email}
            onChange={e => setEmail(e.target.value)} />
          <label className="form-label">Password</label>
          <input className="form-control mb-4" type="password" required
            autoComplete="current-password" value={password}
            onChange={e => setPassword(e.target.value)} />
          <button className="btn btn-primary w-100" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="login-footnote">Secure access for authorized personnel</p>
      </div>
    </div>
  )
}

function Protected({ authenticated, children }) {
  return authenticated ? children : <Navigate to="/login" replace />
}

function App() {
  const [authenticated, setAuthenticated] = useState(
    Boolean(localStorage.getItem('accessToken'))
  )
  const [roles, setRoles] = useState(
    JSON.parse(localStorage.getItem('userRoles') || '[]')
  )
  const [email] = useState(localStorage.getItem('userEmail') || '')
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = roles.includes('ADMIN')

  function handleLogin(data) {
    setRoles(data.roles || [])
    setAuthenticated(true)
    navigate('/')
  }

  function logout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('userRoles')
    localStorage.removeItem('userEmail')
    setAuthenticated(false)
    setRoles([])
    navigate('/login')
  }

  useEffect(() => setMobileOpen(false), [location.pathname])

  return (
    <Routes>
      <Route path="/login" element={
        authenticated ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} />
      } />
      <Route path="/*" element={
        <Protected authenticated={authenticated}>
          <div className="app-layout">
            <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
              <div className="sidebar-brand">
                <div className="brand-mark small"><BriefcaseBusiness size={20} /></div>
                <span>People<span className="brand-light">Desk</span></span>
                <button className="mobile-close" onClick={() => setMobileOpen(false)}><X /></button>
              </div>
              <div className="nav-caption">WORKSPACE</div>
              <nav className="side-nav">
                <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
                  <LayoutDashboard size={19} /> Dashboard
                </Link>
                <Link to="/employees" className={location.pathname.startsWith('/employees') ? 'active' : ''}>
                  <Users size={19} /> Employees
                </Link>
                <Link to="/departments" className={location.pathname.startsWith('/departments') ? 'active' : ''}>
                  <Building2 size={19} /> Departments
                </Link>
              </nav>
              <div className="sidebar-bottom">
                <div className="profile">
                  <div className="avatar"><UserCircle size={24} /></div>
                  <div className="profile-info">
                    <strong>{email || 'Signed-in user'}</strong>
                    <span>{roles.join(', ') || 'User'}</span>
                  </div>
                </div>
                <button className="logout-btn" onClick={logout}><LogOut size={18} /> Sign out</button>
              </div>
            </aside>

            {mobileOpen && <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />}
            <main className="main-content">
              <header className="topbar">
                <button className="mobile-menu" onClick={() => setMobileOpen(true)}><Menu /></button>
                <div>
                  <span className="topbar-label">EMPLOYEE MANAGEMENT SYSTEM</span>
                </div>
                <span className="role-pill">{roles.join(' / ')}</span>
              </header>
              <div className="page-content">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/employees" element={<Employees isAdmin={isAdmin} />} />
                  <Route path="/departments" element={<Departments isAdmin={isAdmin} />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </main>
          </div>
        </Protected>
      } />
    </Routes>
  )
}

function Dashboard() {
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/employees'), api.get('/departments')])
      .then(([e, d]) => {
        setEmployees(Array.isArray(e.data) ? e.data : [])
        setDepartments(Array.isArray(d.data) ? d.data : [])
      })
      .catch(err => setError(getError(err)))
      .finally(() => setLoading(false))
  }, [])

  const active = employees.filter(e => e.employmentStatus === 'ACTIVE').length
  const onLeave = employees.filter(e => e.employmentStatus === 'ON_LEAVE').length

  return <>
    <div className="page-heading">
      <div><span className="eyebrow">OVERVIEW</span><h1>Dashboard</h1>
        <p>Here's an overview of your workforce.</p></div>
    </div>
    {error && <div className="alert alert-danger">{error}</div>}
    {loading ? <div className="loading">Loading dashboard...</div> : <>
      <div className="stats-grid">
        <Stat icon={<Users />} label="Total employees" value={employees.length} tone="blue" />
        <Stat icon={<UserCircle />} label="Active employees" value={active} tone="green" />
        <Stat icon={<Building2 />} label="Departments" value={departments.length} tone="purple" />
        <Stat icon={<BriefcaseBusiness />} label="On leave" value={onLeave} tone="orange" />
      </div>
      <section className="panel">
        <div className="panel-heading"><div><h3>Recent employees</h3><p>Latest employee records</p></div>
          <Link className="text-link" to="/employees">View all employees →</Link></div>
        <EmployeeTable employees={employees.slice(0, 5)} compact />
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h3>Departments</h3><p>Department overview</p></div>
          <Link className="text-link" to="/departments">View departments →</Link></div>
        {departments.length === 0 ? <Empty text="No departments found." /> :
          <div className="department-chips">{departments.map(d =>
            <div className="department-chip" key={d.id}><Building2 size={18} /><span>{d.departmentName}</span></div>
          )}</div>}
      </section>
    </>}
  </>
}

function Stat({ icon, label, value, tone }) {
  return <div className="stat-card">
    <div className={`stat-icon ${tone}`}>{icon}</div>
    <div><span>{label}</span><strong>{value}</strong></div>
  </div>
}

function Empty({ text }) {
  return <div className="empty-state"><Users size={30} /><p>{text}</p></div>
}

function EmployeeTable({ employees, compact = false, onEdit, onDelete, isAdmin }) {
  if (!employees.length) return <Empty text="No employees found." />
  return <div className="table-responsive">
    <table className="table employee-table align-middle">
      <thead><tr>
        <th>EMPLOYEE</th><th>DEPARTMENT ID</th><th>JOB TITLE</th><th>STATUS</th>
        {!compact && <th>EMAIL</th>}
        {!compact && <th>ACTIONS</th>}
      </tr></thead>
      <tbody>{employees.map(e => <tr key={e.id}>
        <td><div className="employee-cell"><div className="employee-avatar">
          {(e.firstName || '?')[0]}{(e.lastName || '')[0]}</div>
          <div><strong>{e.firstName} {e.lastName}</strong><small>{e.employeeCode}</small></div>
        </div></td>
        <td><span className="muted-cell">{e.departmentId || '—'}</span></td>
        <td>{e.jobTitle}</td>
        <td><span className={`status-badge ${(e.employmentStatus || '').toLowerCase()}`}>
          {(e.employmentStatus || '').replace('_', ' ')}</span></td>
        {!compact && <td>{e.email}</td>}
        {!compact && <td><div className="action-buttons">
          <button title="Edit employee" onClick={() => onEdit(e)}><Pencil size={16} /></button>
          {isAdmin && <button title="Delete employee" className="danger-action"
            onClick={() => onDelete(e)}><Trash2 size={16} /></button>}
        </div></td>}
      </tr>)}</tbody>
    </table>
  </div>
}

const emptyEmployee = {
  employeeCode: '', firstName: '', lastName: '', email: '', phone: '',
  departmentId: '', managerId: '', jobTitle: '',
  hireDate: '', employmentStatus: 'ACTIVE'
}

function Employees({ isAdmin }) {
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyEmployee)
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [e, d] = await Promise.all([api.get('/employees'), api.get('/departments')])
      setEmployees(Array.isArray(e.data) ? e.data : [])
      setDepartments(Array.isArray(d.data) ? d.data : [])
    } catch (err) { setError(getError(err)) }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  function openForm(employee = null) {
    setEditing(employee)
    setForm(employee ? {
      employeeCode: employee.employeeCode || '',
      firstName: employee.firstName || '',
      lastName: employee.lastName || '',
      email: employee.email || '',
      phone: employee.phone || '',
      departmentId: employee.departmentId || '',
      managerId: employee.managerId || '',
      jobTitle: employee.jobTitle || '',
      hireDate: employee.hireDate || '',
      employmentStatus: employee.employmentStatus || 'ACTIVE'
    } : { ...emptyEmployee })
    setFormOpen(true)
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const payload = { ...form, managerId: form.managerId || null }
    try {
      if (editing) await api.put(`/employees/${editing.id}`, payload)
      else await api.post('/employees', payload)
      setFormOpen(false)
      await load()
    } catch (err) { setError(getError(err)) }
    finally { setSaving(false) }
  }

  async function remove(employee) {
    if (!window.confirm(`Delete ${employee.firstName} ${employee.lastName}?`)) return
    try { await api.delete(`/employees/${employee.id}`); await load() }
    catch (err) { setError(getError(err)) }
  }

  const filtered = employees.filter(e =>
    [e.firstName, e.lastName, e.employeeCode, e.email, e.jobTitle]
      .some(v => (v || '').toLowerCase().includes(search.toLowerCase()))
  )

  return <>
    <div className="page-heading">
      <div><span className="eyebrow">WORKFORCE</span><h1>Employees</h1>
        <p>Manage employee records and information.</p></div>
      <button className="btn btn-primary" onClick={() => openForm()}><Plus size={18} /> Add employee</button>
    </div>
    {error && <div className="alert alert-danger">{error}</div>}
    <section className="panel">
      <div className="toolbar"><div className="search-box"><Search size={18} />
        <input placeholder="Search employees..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        <span className="result-count">{filtered.length} employees</span></div>
      {loading ? <div className="loading">Loading employees...</div> :
        <EmployeeTable employees={filtered} onEdit={openForm} onDelete={remove} isAdmin={isAdmin} />}
    </section>
    {formOpen && <Modal title={editing ? 'Edit employee' : 'Add employee'} onClose={() => setFormOpen(false)}>
      <form onSubmit={save}>
        <div className="form-grid">
          <Field label="Employee code" required><input className="form-control" required maxLength="30" value={form.employeeCode} onChange={e => setForm({ ...form, employeeCode: e.target.value })} /></Field>
          <Field label="Email" required><input className="form-control" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="First name" required><input className="form-control" required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} /></Field>
          <Field label="Last name" required><input className="form-control" required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} /></Field>
          <Field label="Phone"><input className="form-control" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></Field>
          <Field label="Job title" required><input className="form-control" required value={form.jobTitle} onChange={e => setForm({ ...form, jobTitle: e.target.value })} /></Field>
          <Field label="Department" required><select className="form-select" required value={form.departmentId} onChange={e => setForm({ ...form, departmentId: e.target.value })}>
            <option value="">Select department</option>{departments.map(d => <option key={d.id} value={d.id}>{d.departmentName}</option>)}
          </select></Field>
          <Field label="Manager (optional)"><select className="form-select" value={form.managerId} onChange={e => setForm({ ...form, managerId: e.target.value })}>
            <option value="">No manager</option>{employees.filter(e => e.id !== editing?.id).map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
          </select></Field>
          <Field label="Hire date" required><input className="form-control" type="date" required value={form.hireDate} onChange={e => setForm({ ...form, hireDate: e.target.value })} /></Field>
          <Field label="Employment status" required><select className="form-select" value={form.employmentStatus} onChange={e => setForm({ ...form, employmentStatus: e.target.value })}>
            <option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="ON_LEAVE">On leave</option>
          </select></Field>
        </div>
        <div className="modal-actions"><button type="button" className="btn btn-light" onClick={() => setFormOpen(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save employee'}</button></div>
      </form>
    </Modal>}
  </>
}

function Field({ label, required, children }) {
  return <div><label className="form-label">{label}{required ? ' *' : ''}</label>{children}</div>
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop-custom" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div className="form-modal"><div className="modal-heading"><h3>{title}</h3>
      <button onClick={onClose} aria-label="Close"><X /></button></div>{children}</div>
  </div>
}

function Departments({ isAdmin }) {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const { data } = await api.get('/departments')
      setDepartments(Array.isArray(data) ? data : [])
    } catch (err) { setError(getError(err)) }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  function openForm(department = null) {
    setEditing(department)
    setName(department?.departmentName || '')
    setDescription(department?.description || '')
    setFormOpen(true)
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = { departmentName: name, description }
      if (editing) await api.put(`/departments/${editing.id}`, payload)
      else await api.post('/departments', payload)
      setFormOpen(false)
      await load()
    } catch (err) { setError(getError(err)) }
    finally { setSaving(false) }
  }

  async function remove(department) {
    if (!window.confirm(`Delete department "${department.departmentName}"?`)) return
    try { await api.delete(`/departments/${department.id}`); await load() }
    catch (err) { setError(getError(err)) }
  }

  return <>
    <div className="page-heading"><div><span className="eyebrow">ORGANIZATION</span>
      <h1>Departments</h1><p>Manage your organization's departments.</p></div>
      <button className="btn btn-primary" onClick={() => openForm()}><Plus size={18} /> Add department</button>
    </div>
    {error && <div className="alert alert-danger">{error}</div>}
    <section className="panel">
      <div className="panel-heading"><div><h3>All departments</h3>
        <p>{departments.length} departments registered</p></div></div>
      {loading ? <div className="loading">Loading departments...</div> :
        departments.length === 0 ? <Empty text="No departments found." /> :
          <div className="department-list">{departments.map(d => <div className="department-row" key={d.id}>
            <div className="department-icon"><Building2 /></div>
            <div className="department-detail"><strong>{d.departmentName}</strong>
              <span>{d.description || 'No description provided'}</span></div>
            <div className="action-buttons"><button title="Edit department" onClick={() => openForm(d)}><Pencil size={16} /></button>
              {isAdmin && <button title="Delete department" className="danger-action" onClick={() => remove(d)}><Trash2 size={16} /></button>}</div>
          </div>)}</div>}
    </section>
    {formOpen && <Modal title={editing ? 'Edit department' : 'Add department'} onClose={() => setFormOpen(false)}>
      <form onSubmit={save}>
        <Field label="Department name" required><input className="form-control" required maxLength="100" value={name} onChange={e => setName(e.target.value)} /></Field>
        <div className="mt-3"><Field label="Description"><textarea className="form-control" rows="3" value={description} onChange={e => setDescription(e.target.value)} /></Field></div>
        <div className="modal-actions"><button type="button" className="btn btn-light" onClick={() => setFormOpen(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save department'}</button></div>
      </form>
    </Modal>}
  </>
}

export default App
