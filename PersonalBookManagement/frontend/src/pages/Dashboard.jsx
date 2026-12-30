import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import BookCard from '../components/BookCard'
import BookTable from '../components/BookTable'

const STATUS_FILTERS = ['All', 'To Read', 'Currently Reading', 'Completed']

const Dashboard = () => {
  const navigate = useNavigate()
  const { user, setUser, logout } = useAuth()

  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [viewMode, setViewMode] = useState('cards')

  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [profileRes, booksRes] = await Promise.all([
        api.get('/auth/profile'),
        api.get('/books'),
      ])

      const profileData = profileRes.data?.user || profileRes.data
      if (profileData) {
        setUser(profileData)
      }

      const fetchedBooks = Array.isArray(booksRes.data)
        ? booksRes.data
        : booksRes.data?.books || []
      setBooks(fetchedBooks)
    } catch (err) {
      if (err.response?.status === 401) {
        logout()
        navigate('/login', { replace: true })
        return
      }
      const message =
        err.response?.data?.message || 'Unable to load your books. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [logout, navigate, setUser])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const stats = useMemo(() => {
    const counts = {
      total: books.length,
      toRead: 0,
      reading: 0,
      completed: 0,
    }
    books.forEach((book) => {
      if (book.status === 'Completed') counts.completed += 1
      else if (book.status === 'Currently Reading') counts.reading += 1
      else counts.toRead += 1
    })
    return counts
  }, [books])

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return books.filter((book) => {
      const status = book.status || 'To Read'
      const matchesStatus = statusFilter === 'All' || status === statusFilter
      if (!matchesStatus) return false
      if (!query) return true
      return (
        book.title?.toLowerCase().includes(query) ||
        book.author?.toLowerCase().includes(query) ||
        book.category?.toLowerCase().includes(query)
      )
    })
  }, [books, searchQuery, statusFilter])

  return (
    <div className="dashboard-page">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="dashboard-main">
        <section className="dashboard-hero">
          <div>
            <h1>Welcome back, {user?.name || 'Reader'}</h1>
            <p className="dashboard-subtitle">
              Here is an overview of the books saved to your personal collection.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            Refresh
          </button>
        </section>

        <section className="stats-grid" aria-label="Reading summary">
          <div className="stat-card">
            <p className="stat-label">Total Books</p>
            <p className="stat-value">{loading ? '—' : stats.total}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">To Read</p>
            <p className="stat-value">{loading ? '—' : stats.toRead}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Currently Reading</p>
            <p className="stat-value">{loading ? '—' : stats.reading}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Completed</p>
            <p className="stat-value">{loading ? '—' : stats.completed}</p>
          </div>
        </section>

        {!loading && !error && books.length > 0 && (
          <section className="toolbar" aria-label="Filter and view controls">
            <div className="search-box">
              <svg
                className="search-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className="search-input"
                placeholder="Search by title, author, or category..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search books"
              />
            </div>

            <div className="toolbar-right">
              <div className="filter-pills" role="tablist" aria-label="Filter by status">
                {STATUS_FILTERS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === status}
                    className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="view-toggle" role="group" aria-label="Switch layout view">
                <button
                  type="button"
                  className={`view-btn ${viewMode === 'cards' ? 'active' : ''}`}
                  onClick={() => setViewMode('cards')}
                  aria-label="Card view"
                  title="Card view"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                </button>
                <button
                  type="button"
                  className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
                  onClick={() => setViewMode('table')}
                  aria-label="Table view"
                  title="Table view"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="8" y1="6" x2="21" y2="6" />
                    <line x1="8" y1="12" x2="21" y2="12" />
                    <line x1="8" y1="18" x2="21" y2="18" />
                    <line x1="3" y1="6" x2="3.01" y2="6" />
                    <line x1="3" y1="12" x2="3.01" y2="12" />
                    <line x1="3" y1="18" x2="3.01" y2="18" />
                  </svg>
                </button>
              </div>
            </div>
          </section>
        )}

        {loading && (
          <section className="books-grid" aria-label="Loading books">
            {[1, 2, 3].map((item) => (
              <div className="skeleton-card" key={item}>
                <div className="skeleton-line skeleton-sm" />
                <div className="skeleton-line skeleton-lg" />
                <div className="skeleton-line skeleton-md" />
              </div>
            ))}
          </section>
        )}

        {!loading && error && (
          <section className="state-card" role="alert">
            <div className="state-icon state-icon-error" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h3>Could not load your library</h3>
            <p>{error}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={fetchDashboardData}>
              Try Again
            </button>
          </section>
        )}

        {!loading && !error && books.length === 0 && (
          <section className="state-card">
            <div className="state-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <h3>Your library is empty</h3>
            <p>
              No books have been added to your account yet. Add books via the backend API (for
              example, using Postman) and refresh this page to see them here.
            </p>
          </section>
        )}

        {!loading && !error && books.length > 0 && filteredBooks.length === 0 && (
          <section className="state-card">
            <div className="state-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <h3>No matching books</h3>
            <p>No books match your current search or status filter.</p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSearchQuery('')
                setStatusFilter('All')
              }}
            >
              Clear filters
            </button>
          </section>
        )}

        {!loading && !error && filteredBooks.length > 0 && (
          <section aria-label="Your books">
            {viewMode === 'cards' ? (
              <div className="books-grid">
                {filteredBooks.map((book) => (
                  <BookCard key={book._id || `${book.title}-${book.author}`} book={book} />
                ))}
              </div>
            ) : (
              <BookTable books={filteredBooks} />
            )}
          </section>
        )}
      </main>
    </div>
  )
}

export default Dashboard
