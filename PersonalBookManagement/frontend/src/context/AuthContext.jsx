import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api, { setUnauthorizedHandler } from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [role, setRole] = useState(() => localStorage.getItem('role'))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')))

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    setToken(null)
    setRole(null)
    setUser(null)
  }, [])

  const login = useCallback((newToken, userData, userRole) => {
    localStorage.setItem('token', newToken)
    setToken(newToken)

    if (userRole) {
      localStorage.setItem('role', userRole)
      setRole(userRole)
    }

    setUser(userData || null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      localStorage.removeItem('role')
      setToken(null)
      setRole(null)
      setUser(null)
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  useEffect(() => {
    const verifySession = async () => {
      const savedToken = localStorage.getItem('token')
      if (!savedToken) {
        localStorage.removeItem('role')
        setToken(null)
        setRole(null)
        setUser(null)
        setLoading(false)
        return
      }

      try {
        const response = await api.get('/auth/profile')
        const profileData = response.data?.user || response.data
        setToken(savedToken)
        setUser(profileData)

        if (profileData?.role) {
          localStorage.setItem('role', profileData.role)
          setRole(profileData.role)
        }
      } catch (error) {
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem('token')
          localStorage.removeItem('role')
        }
        setToken(null)
        setRole(null)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    verifySession()
  }, [])

  const isAuthenticated = Boolean(token)

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        isAuthenticated,
        loading,
        login,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
