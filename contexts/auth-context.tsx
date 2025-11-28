"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export type UserRole = "citizen" | "authority" | null

interface User {
  id: string
  email: string
  name: string
  role: UserRole
  phone?: string
  profilePhoto?: string
}

interface AuthContextType {
  user: User | null
  role: UserRole
  login: (email: string, password: string, role: UserRole) => Promise<{ success: boolean; error?: string }>
  signup: (
    email: string,
    password: string,
    name: string,
    role: UserRole,
  ) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  isAuthenticated: boolean
  updateProfile: (updatedName: string, updatedPassword?: string) => void
  updatePhone: (phone: string) => void
  updateEmail: (newEmail: string) => void
  uploadProfilePhoto: (photoUrl: string) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const MOCK_CITIZENS = [
  { id: "c1", email: "citizen@example.com", password: "citizen123", name: "John Doe", phone: "+1-555-0100" },
  { id: "c2", email: "user@example.com", password: "password123", name: "Jane Smith", phone: "+1-555-0101" },
]

const MOCK_AUTHORITIES = [
  { id: "a1", email: "authority@example.com", password: "authority123", name: "Admin Official", phone: "+1-555-0200" },
  { id: "a2", email: "official@example.com", password: "official123", name: "City Manager", phone: "+1-555-0201" },
]

const registeredUsers = [...MOCK_CITIZENS, ...MOCK_AUTHORITIES]

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (
    email: string,
    password: string,
    role: UserRole,
  ): Promise<{ success: boolean; error?: string }> => {
    const mockUsers = role === "citizen" ? MOCK_CITIZENS : MOCK_AUTHORITIES
    const foundUser = mockUsers.find((u) => u.email === email && u.password === password)

    if (!foundUser) {
      return { success: false, error: "Invalid email or password" }
    }

    const newUser: User = {
      id: foundUser.id,
      email: foundUser.email,
      name: foundUser.name,
      role: role,
      phone: foundUser.phone,
      profilePhoto: foundUser.profilePhoto,
    }

    setUser(newUser)
    localStorage.setItem("currentUser", JSON.stringify(newUser))
    return { success: true }
  }

  const signup = async (
    email: string,
    password: string,
    name: string,
    role: UserRole,
  ): Promise<{ success: boolean; error?: string }> => {
    // Check if user already exists
    const userExists = registeredUsers.find((u) => u.email === email)
    if (userExists) {
      return { success: false, error: "Email already registered" }
    }

    // Validate inputs
    if (!email || !password || !name) {
      return { success: false, error: "Please fill in all fields" }
    }

    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters" }
    }

    // Create new user
    const newUserId = role === "citizen" ? `c${Date.now()}` : `a${Date.now()}`
    const newUserData = {
      id: newUserId,
      email,
      password,
      name,
      phone: "",
      profilePhoto: "",
    }

    registeredUsers.push(newUserData)

    // Auto-login after signup
    const newUser: User = {
      id: newUserId,
      email,
      name,
      role,
      phone: "",
      profilePhoto: "",
    }

    setUser(newUser)
    localStorage.setItem("currentUser", JSON.stringify(newUser))
    return { success: true }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("currentUser")
  }

  const updateProfile = (updatedName: string, updatedPassword?: string) => {
    if (!user) return

    // Update user info
    const updatedUser = { ...user, name: updatedName }
    setUser(updatedUser)
    localStorage.setItem("currentUser", JSON.stringify(updatedUser))

    // Update password if provided
    if (updatedPassword) {
      const roleList = user.role === "citizen" ? MOCK_CITIZENS : MOCK_AUTHORITIES
      const userIndex = roleList.findIndex((u) => u.email === user.email)
      if (userIndex !== -1) {
        roleList[userIndex].password = updatedPassword
      }
    }
  }

  const updatePhone = (phone: string) => {
    if (!user) return
    const updatedUser = { ...user, phone }
    setUser(updatedUser)
    localStorage.setItem("currentUser", JSON.stringify(updatedUser))
  }

  const updateEmail = (newEmail: string) => {
    if (!user) return
    const updatedUser = { ...user, email: newEmail }
    setUser(updatedUser)
    localStorage.setItem("currentUser", JSON.stringify(updatedUser))
  }

  const uploadProfilePhoto = (photoUrl: string) => {
    if (!user) return
    const updatedUser = { ...user, profilePhoto: photoUrl }
    setUser(updatedUser)
    localStorage.setItem("currentUser", JSON.stringify(updatedUser))
  }

  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        login,
        signup,
        logout,
        isAuthenticated: user !== null,
        updateProfile,
        updatePhone,
        updateEmail,
        uploadProfilePhoto,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
