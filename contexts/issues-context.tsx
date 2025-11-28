"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export interface Issue {
  id: string
  type: string
  description: string
  email: string
  location: { lat: string; lng: string; address: string }
  status: "pending" | "assigned" | "in_progress" | "completed" | "verified" | "rejected"
  photo: string | null
  createdAt: string
  updatedAt: string
  priority: "low" | "medium" | "high"
  assignedTo: string
  pincode: string
  upvotes: number
  upvoters: string[]
  remarks?: string
  expectedDate?: string
  evidence?: string[]
  statusHistory: Array<{ status: string; date: string; remarks?: string }>
  rating?: number
  feedback?: string
  isResolved?: boolean
  canReopen?: boolean
  notifications: Array<{ message: string; date: string; read: boolean }>
}

interface IssuesContextType {
  issues: Issue[]
  addIssue: (
    issue: Omit<Issue, "id" | "createdAt" | "updatedAt" | "upvotes" | "upvoters" | "statusHistory" | "notifications">,
  ) => void
  updateIssue: (id: string, updates: Partial<Issue>) => void
  getIssueById: (id: string) => Issue | undefined
  upvoteIssue: (issueId: string, userEmail: string) => void
  removeUpvote: (issueId: string, userEmail: string) => void
  rateIssue: (issueId: string, rating: number, feedback: string) => void
  reopenIssue: (issueId: string, reason: string) => void
  addNotification: (issueId: string, message: string) => void
  markNotificationAsRead: (issueId: string) => void
  getUserNotifications: (userEmail: string) => Array<{ issueId: string; message: string; date: string; read: boolean }>
}

const IssuesContext = createContext<IssuesContextType | undefined>(undefined)

const INITIAL_ISSUES: Issue[] = [
  {
    id: "ISS-001",
    type: "Pothole / Road Damage",
    description: "Large pothole on Main Street near the intersection",
    email: "john@example.com",
    location: { lat: "40.7128", lng: "-74.0060", address: "Main St & 5th Ave" },
    status: "in_progress",
    photo: "/pothole.png",
    createdAt: "2024-11-11",
    updatedAt: "2024-11-12",
    priority: "high",
    assignedTo: "City Public Works",
    pincode: "10001",
    upvotes: 5,
    upvoters: ["citizen1@example.com"],
    remarks: "Work in progress",
    expectedDate: "2024-11-15",
    evidence: [],
    statusHistory: [
      { status: "pending", date: "2024-11-11", remarks: "Issue reported" },
      { status: "assigned", date: "2024-11-11", remarks: "Assigned to Public Works" },
      { status: "in_progress", date: "2024-11-12", remarks: "Work started" },
    ],
    notifications: [
      { message: "Your complaint has been accepted", date: "2024-11-11", read: true },
      { message: "Work is in progress", date: "2024-11-12", read: true },
    ],
  },
  {
    id: "ISS-002",
    type: "Street Light Out",
    description: "Street light not working on Oak Avenue",
    email: "jane@example.com",
    location: { lat: "40.7140", lng: "-74.0065", address: "Oak Ave & 3rd St" },
    status: "verified",
    photo: "/streetlight.jpg",
    createdAt: "2024-11-08",
    updatedAt: "2024-11-11",
    priority: "medium",
    assignedTo: "City Public Works",
    pincode: "10002",
    upvotes: 3,
    upvoters: [],
    remarks: "Completed and verified",
    evidence: [],
    statusHistory: [
      { status: "pending", date: "2024-11-08" },
      { status: "verified", date: "2024-11-11", remarks: "Resolved" },
    ],
    rating: 4,
    feedback: "Great work, issue was resolved quickly",
    isResolved: true,
    notifications: [{ message: "Issue has been resolved", date: "2024-11-11", read: true }],
  },
]

const ensureUpvotersExists = (issues: any[]): Issue[] => {
  return issues.map((issue) => ({
    ...issue,
    upvoters: Array.isArray(issue.upvoters) ? issue.upvoters : [],
    remarks: issue.remarks || "",
    expectedDate: issue.expectedDate || "",
    evidence: Array.isArray(issue.evidence) ? issue.evidence : [],
    statusHistory: Array.isArray(issue.statusHistory) ? issue.statusHistory : [],
    notifications: Array.isArray(issue.notifications) ? issue.notifications : [],
  }))
}

export function IssuesProvider({ children }: { children: React.ReactNode }) {
  const [issues, setIssues] = useState<Issue[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedIssues = localStorage.getItem("issues")
    if (storedIssues) {
      const parsedIssues = ensureUpvotersExists(JSON.parse(storedIssues))
      setIssues(parsedIssues)
    } else {
      setIssues(INITIAL_ISSUES)
      localStorage.setItem("issues", JSON.stringify(INITIAL_ISSUES))
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("issues", JSON.stringify(issues))
    }
  }, [issues, isLoading])

  const addIssue = (
    newIssue: Omit<
      Issue,
      "id" | "createdAt" | "updatedAt" | "upvotes" | "upvoters" | "statusHistory" | "notifications"
    >,
  ) => {
    const id = `ISS-${String(issues.length + 1).padStart(3, "0")}`
    const now = new Date().toISOString().split("T")[0]
    const issue: Issue = {
      ...newIssue,
      id,
      createdAt: now,
      updatedAt: now,
      upvotes: 0,
      upvoters: [],
      remarks: "",
      expectedDate: "",
      evidence: [],
      statusHistory: [{ status: "pending", date: now, remarks: "Issue created" }],
      notifications: [{ message: "Your complaint has been registered", date: now, read: false }],
    }
    setIssues((prev) => [issue, ...prev])
  }

  const updateIssue = (id: string, updates: Partial<Issue>) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id === id) {
          const now = new Date().toISOString().split("T")[0]
          const updatedIssue = {
            ...issue,
            ...updates,
            updatedAt: now,
          }
          // Add to status history if status changed
          if (updates.status && updates.status !== issue.status) {
            updatedIssue.statusHistory = [
              ...issue.statusHistory,
              { status: updates.status, date: now, remarks: updates.remarks },
            ]
          }
          return updatedIssue
        }
        return issue
      }),
    )
  }

  const getIssueById = (id: string) => {
    return issues.find((issue) => issue.id === id)
  }

  const upvoteIssue = (issueId: string, userEmail: string) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id === issueId && !issue.upvoters.includes(userEmail)) {
          return {
            ...issue,
            upvotes: issue.upvotes + 1,
            upvoters: [...issue.upvoters, userEmail],
            priority: calculatePriority(issue.upvotes + 1),
          }
        }
        return issue
      }),
    )
  }

  const removeUpvote = (issueId: string, userEmail: string) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id === issueId && issue.upvoters.includes(userEmail)) {
          const newUpvotes = issue.upvotes - 1
          return {
            ...issue,
            upvotes: newUpvotes,
            upvoters: issue.upvoters.filter((e) => e !== userEmail),
            priority: calculatePriority(newUpvotes),
          }
        }
        return issue
      }),
    )
  }

  const rateIssue = (issueId: string, rating: number, feedback: string) => {
    updateIssue(issueId, { rating, feedback, isResolved: true })
  }

  const reopenIssue = (issueId: string, reason: string) => {
    updateIssue(issueId, {
      status: "pending",
      canReopen: false,
      notifications: [
        ...(getIssueById(issueId)?.notifications || []),
        { message: `Issue reopened: ${reason}`, date: new Date().toISOString().split("T")[0], read: false },
      ],
    })
  }

  const addNotification = (issueId: string, message: string) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id === issueId) {
          return {
            ...issue,
            notifications: [
              ...issue.notifications,
              { message, date: new Date().toISOString().split("T")[0], read: false },
            ],
          }
        }
        return issue
      }),
    )
  }

  const markNotificationAsRead = (issueId: string) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id === issueId) {
          return {
            ...issue,
            notifications: issue.notifications.map((n) => ({ ...n, read: true })),
          }
        }
        return issue
      }),
    )
  }

  const getUserNotifications = (userEmail: string) => {
    const userIssues = issues.filter((issue) => issue.email === userEmail)
    return userIssues.flatMap((issue) =>
      issue.notifications.map((n) => ({
        issueId: issue.id,
        message: n.message,
        date: n.date,
        read: n.read,
      })),
    )
  }

  const calculatePriority = (upvoteCount: number): "low" | "medium" | "high" => {
    if (upvoteCount >= 10) return "high"
    if (upvoteCount >= 5) return "medium"
    return "low"
  }

  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>
  }

  return (
    <IssuesContext.Provider
      value={{
        issues,
        addIssue,
        updateIssue,
        getIssueById,
        upvoteIssue,
        removeUpvote,
        rateIssue,
        reopenIssue,
        addNotification,
        markNotificationAsRead,
        getUserNotifications,
      }}
    >
      {children}
    </IssuesContext.Provider>
  )
}

export function useIssues() {
  const context = useContext(IssuesContext)
  if (!context) {
    throw new Error("useIssues must be used within IssuesProvider")
  }
  return context
}
