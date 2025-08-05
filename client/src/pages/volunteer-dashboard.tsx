"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/AuthContext"
import {
  Heart,
  Search,
  Users,
  MapPin,
  Calendar,
  Clock,
  CheckCircle,
  Star,
  Download,
  Eye,
  AlertCircle,
  User,
  Award,
  TrendingUp,
  Filter,
  Send,
  ExternalLink,
  Home,
  Bell,
  Settings,
  LogOut,
  Target,
  Activity,
  BarChart3,
  Plus,
  ArrowRight,
  BookOpen,
  Globe,
  Zap,
  Lock,
  FileCheck,
  UserCheck,
  Timer,
  CheckSquare,
  FileText
} from "lucide-react"

// Keep all existing interfaces...
interface Task {
  id: string
  title: string
  description: string
  organization: string
  location: string
  date: string
  duration: string
  volunteers: number
  maxVolunteers: number
  skills: string[]
  urgency: "low" | "medium" | "high"
  category: string
  postedBy: string
  status: "open" | "in-progress" | "completed" | "cancelled"
  taskStatus: string
  createdAt: string
  updatedAt: string
  hasApplied?: boolean
  applicationStatus?: "pending" | "approved" | "rejected" | null
  applicationId?: string | null
}

interface Application {
  id: string
  taskId: string
  volunteerId: string
  status: "pending" | "approved" | "rejected"
  appliedAt: string
  motivation: string
  task: {
    id: string
    title: string
    description: string
    location: string
    date: string
    duration: string
    skills: string[]
    category: string
    status: string
    organization: string
  }
}

interface Certificate {
  id: string
  taskTitle: string
  ngoName: string
  issuedAt: string
  certificateUrl: string
  hours: number
}

interface Review {
  id: string
  taskId: string
  taskTitle: string
  revieweeId: string
  revieweeName: string
  revieweeRole: string
  canReview: boolean
}

interface TaskTracking {
  id: string
  taskId: string
  applicationId: string
  volunteerId: string
  status: "upcoming" | "in-progress" | "completed" | "verification" | "verified" | "certificate-requested" | "certificate-issued"
  taskDate: string
  attendanceMarked: boolean
  attendanceTime?: string
  verificationDate?: string
  certificateRequestDate?: string
  certificateIssuedDate?: string
  certificateUrl?: string
  task: {
    id: string
    title: string
    description: string
    organization: string
    location: string
    duration: string
    category: string
  }
}

interface CertificateTemplate {
  id: string
  ngoId: string
  templateUrl: string
  name: string
  placeholders: string[] // ["<name>", "<activity>", "<hours>", "<date>"]
}

export default function VolunteerDashboard() {
  const { user, logout } = useAuth()
  const [availableTasks, setAvailableTasks] = useState<Task[]>([])
  const [myApplications, setMyApplications] = useState<Application[]>([])
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [pendingReviews, setPendingReviews] = useState<Review[]>([])
  const [taskTracking, setTaskTracking] = useState<TaskTracking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"home" | "browse" | "applications" | "certificates" | "reviews" | "tracking">("home")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [applicationMotivation, setApplicationMotivation] = useState("")
  const [showApplicationForm, setShowApplicationForm] = useState(false)
  
  // Enhanced filtering state
  const [filters, setFilters] = useState({
    category: "",
    location: "",
    urgency: "",
    duration: "",
    skills: [] as string[],
    dateRange: ""
  })
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState("date") // date, urgency, location, volunteers
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [upcomingTasks, setUpcomingTasks] = useState<Application[]>([])
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  const [profileCompleteness, setProfileCompleteness] = useState(75)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showTaskDetails, setShowTaskDetails] = useState(false)
  const [selectedTaskForDetails, setSelectedTaskForDetails] = useState<Task | null>(null)
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    age: '',
    description: '',
    skills: [] as string[],
    phone: '',
    location: '',
    profilePhoto: null as File | null,
    profilePhotoUrl: ''
  })
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [selectedReview, setSelectedReview] = useState<Review | null>(null)
  const [reviewData, setReviewData] = useState({
    rating: 0,
    comment: ''
  })

  const formatDateConsistently = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'numeric',
        day: 'numeric', 
        year: 'numeric'
      });
    } catch (error) {
      console.error('Date formatting error:', error);
      return dateString;
    }
  };

  useEffect(() => {
    const handleTaskUpdate = (event: CustomEvent) => {
      console.log('🔄 Volunteer dashboard received task update:', event.detail);
      // Invalidate queries and refetch data
      if (window.queryClient) {
        window.queryClient.invalidateQueries({ queryKey: ['tasks'] });
        window.queryClient.invalidateQueries({ queryKey: ['volunteer-tasks'] });
        window.queryClient.invalidateQueries({ queryKey: ['applications'] });
      }
      // Manually refetch fresh data
      fetchDashboardData();
    };

    window.addEventListener('taskUpdated', handleTaskUpdate as EventListener);

    return () => {
      window.removeEventListener('taskUpdated', handleTaskUpdate as EventListener);
    };
  }, []);

  // Fetch all dashboard data at once
  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      
      console.log('🔄 Volunteer dashboard fetching fresh data...');

      // Add timestamp to prevent caching
      const timestamp = Date.now();
      const [tasksResponse, appsResponse] = await Promise.all([
        fetch(`/api/tasks?_t=${timestamp}`, { 
          headers: { 'Authorization': `Bearer ${token}` } 
        }),
        fetch(`/api/my-applications?_t=${timestamp}`, { 
          headers: { 'Authorization': `Bearer ${token}` } 
        })
      ])

      if (!tasksResponse.ok || !appsResponse.ok) {
        throw new Error('Failed to fetch data')
      }

      const tasksData = await tasksResponse.json()
      const appsData = await appsResponse.json()

      console.log('📋 Fresh tasks data:', tasksData);
      console.log('📋 Fresh applications data:', appsData);

      // Update available tasks with correct date formatting
      const formattedTasks = tasksData.map((task: any) => ({
        ...task,
        // Ensure consistent date format
        date: task.date || new Date().toISOString().split('T')[0],
        duration: task.timeCommitment || task.duration || "4 hours",
        organization: task.organization || "Unknown Organization",
        volunteers: task.appliedVolunteers?.length || 0,
        maxVolunteers: task.maxVolunteers || 10,
        skills: task.skillsRequired || task.skills || [],
        urgency: task.urgency || "medium"
      }))
      
      setAvailableTasks(formattedTasks)
      
      // Update applications with fresh data
      setMyApplications(appsData)

      // Update upcoming tasks
      const approved = appsData.filter((app: Application) => app.status === "approved")
      setUpcomingTasks(approved.slice(0, 3))

      // Clear cached updates since we have fresh data
      localStorage.removeItem("applicationUpdates")

    } catch (err) {
      console.error('❌ Error fetching volunteer dashboard data:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data')
    } finally {
      setLoading(false)
    }
  }

  // Keep all your existing fetch functions with the same names and logic...
  
  useEffect(() => {
    if (user && user.role === "volunteer") {
      fetchDashboardData() // This will fetch both tasks and applications
      fetchCertificates()
      fetchPendingReviews()
      fetchAnnouncements()
      fetchRecentActivity()
    }
  }, [user])

  // Update task tracking when applications change
  useEffect(() => {
    if (myApplications.length > 0 && availableTasks.length > 0) {
      fetchTaskTracking()
    }
  }, [myApplications, availableTasks]) // Add availableTasks as dependency

  // Auto-refresh applications every 30 seconds to catch NGO updates
  useEffect(() => {
    if (user && user.role === "volunteer") {
      const interval = setInterval(() => {
        fetchMyApplications()
      }, 30000) // 30 seconds

      return () => clearInterval(interval)
    }
  }, [user])

  const fetchAvailableTasks = async () => {
    try {
      const token = localStorage.getItem("token")
      const timestamp = Date.now(); // Cache busting
      const response = await fetch(`/api/tasks?_t=${timestamp}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error("Failed to fetch available tasks")
      }

      const data = await response.json()
      console.log('📋 Available tasks fetched:', data);
      
      // Transform data to match expected format with proper date handling
      const transformedTasks = data.map((task: any) => ({
        ...task,
        // Ensure date is in consistent format (YYYY-MM-DD)
        date: task.date || new Date().toISOString().split('T')[0],
        duration: task.timeCommitment || task.duration || "4 hours",
        organization: task.organization || "Unknown Organization",
        volunteers: task.appliedVolunteers?.length || 0,
        maxVolunteers: task.maxVolunteers || 10,
        skills: task.skillsRequired || task.skills || [],
        urgency: task.urgency || "medium"
      }))
      
      setAvailableTasks(transformedTasks)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch tasks")
    } finally {
      setLoading(false)
    }
  }

  const fetchMyApplications = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/my-applications", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error("Failed to fetch applications")
      }

      const data = await response.json()
      
      // Load any persisted application updates from localStorage (from NGO dashboard)
      const applicationUpdates = JSON.parse(localStorage.getItem("applicationUpdates") || "{}")
      
      // Apply updates from NGO actions to volunteer's view
      const updatedData = data.map((app: Application) => {
        if (applicationUpdates[app.id]) {
          return { ...app, ...applicationUpdates[app.id] }
        }
        return app
      })
      
      setMyApplications(updatedData)
      console.log("✅ Applications fetched and updated:", updatedData)
    } catch (err) {
      console.error("Failed to fetch applications:", err)
      
      // Load mock data with any persisted updates
      const applicationUpdates = JSON.parse(localStorage.getItem("applicationUpdates") || "{}")
      
      // Mock applications that would come from the backend
      const mockApplications: Application[] = [
        {
          id: "app-1",
          taskId: "task-1",
          volunteerId: String(user?.id ?? "vol-1"),
          status: "pending",
          appliedAt: "2024-01-10T10:00:00Z",
          motivation: "instrested",
          task: {
            id: "task-1",
            title: "test activity",
            description: "Help clean up the local beach",
            location: "Mumbai", 
            category: "Environment",
            status: "open",
            organization: "Ocean Guardians",
            date: "2025-07-15",
            duration: "4 hours",
            skills: ["Environmental Science"]
          }
        }
      ]
      
      // Apply local updates to mock data
      const updatedMockData = mockApplications.map(app => {
        if (applicationUpdates[app.id]) {
          return { ...app, ...applicationUpdates[app.id] }
        }
        return app
      })
      
      setMyApplications(updatedMockData)
      console.log("✅ Mock applications loaded with updates:", updatedMockData)
    }
  }

  const fetchCertificates = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/certificates/my", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        // Transform the data to match the expected Certificate interface
        const transformedCertificates: Certificate[] = data.map((cert: any) => ({
          id: cert.id,
          taskTitle: cert.taskTitle,
          ngoName: cert.ngoName,
          issuedAt: cert.generatedAt,
          certificateUrl: `/api/certificates/download/${cert.id}`,
          hours: cert.hoursCompleted
        }))
        setCertificates(transformedCertificates)
      } else {
        console.error("Failed to fetch certificates")
        // Fallback to empty array
        setCertificates([])
      }
    } catch (err) {
      console.error("Failed to fetch certificates:", err)
      setCertificates([])
    }
  }

  const fetchPendingReviews = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/my-pending-reviews", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error("Failed to fetch pending reviews")
      }

      const data = await response.json()
      setPendingReviews(data)
    } catch (err) {
      console.error("Failed to fetch pending reviews:", err)
    }
  }

  const fetchTaskTracking = async () => {
    try {
      const token = localStorage.getItem("token")
      
      // Get approved applications and create tracking entries
      const approvedApplications = myApplications.filter(app => app.status === "approved")
      
      console.log('📊 Creating tracking entries for approved applications:', approvedApplications);
      
      // Generate tracking entries for approved applications with CURRENT task dates
      const trackingEntries: TaskTracking[] = approvedApplications.map(app => {
        // IMPORTANT: Use current task date from availableTasks, not the application snapshot
        const currentTask = availableTasks.find(task => task.id === app.taskId)
        const actualTaskDate = currentTask ? currentTask.date : app.task.date
        
        const taskDateObj = new Date(actualTaskDate)
        const today = new Date()
        const diffTime = taskDateObj.getTime() - today.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        
        console.log(`📅 Task: ${app.task.title}`);
        console.log(`   📅 Application Date: ${app.task.date}`);
        console.log(`   📅 Current Task Date: ${actualTaskDate}`);
        console.log(`   📅 Days until: ${diffDays}`);
        
        // Determine status based on current task date and check for existing tracking data
        // Initialize status with a default value to avoid use before assignment
        let status: "upcoming" | "in-progress" | "completed" | "verification" | "verified" | "certificate-requested" | "certificate-issued" = "upcoming"
        let attendanceMarked = false
        let attendanceTime: string | undefined
        let verificationDate: string | undefined
        let certificateRequestDate: string | undefined
        let certificateIssuedDate: string | undefined
        let certificateUrl: string | undefined
        
        // Check localStorage for tracking updates from NGO dashboard
        const trackingUpdates = JSON.parse(localStorage.getItem("taskTrackingUpdates") || "{}")
        const trackingUpdate = trackingUpdates[app.id]
        
        if (trackingUpdate) {
          // Use persisted tracking data
          status = trackingUpdate.status || status
          attendanceMarked = trackingUpdate.attendanceMarked || false
          attendanceTime = trackingUpdate.attendanceTime
          verificationDate = trackingUpdate.verificationDate
          certificateRequestDate = trackingUpdate.certificateRequestDate
          certificateIssuedDate = trackingUpdate.certificateIssuedDate
          certificateUrl = trackingUpdate.certificateUrl
        } else {
          // Determine status based on task date
          if (diffDays > 1) {
            status = "upcoming"
          } else if (diffDays >= 0 && diffDays <= 1) {
            status = "in-progress"  
          } else if (diffDays < 0 && diffDays >= -2) {
            status = "completed"
          } else {
            status = "verification"
          }
        }
        
        return {
          id: `track-${app.id}`,
          taskId: app.taskId,
          applicationId: app.id,
          volunteerId: app.volunteerId,
          status: status,
          taskDate: actualTaskDate,
          attendanceMarked: attendanceMarked,
          attendanceTime: attendanceTime,
          verificationDate: verificationDate,
          certificateRequestDate: certificateRequestDate,
          certificateIssuedDate: certificateIssuedDate,
          certificateUrl: certificateUrl,
          task: {
            id: app.task.id,
            title: app.task.title,
            description: app.task.description,
            organization: app.task.organization,
            location: app.task.location,
            duration: app.task.duration,
            category: app.task.category
          }
        }
      })
      
      setTaskTracking(trackingEntries)
      console.log('✅ Task tracking updated with current dates and phases:', trackingEntries);
      
    } catch (err) {
      console.error("Failed to fetch task tracking:", err)
    }
  }

  // Add function to handle attendance marking
  const handleMarkAttendance = async (trackingId: string) => {
    try {
      const token = localStorage.getItem("token")
      const tracking = taskTracking.find(t => t.id === trackingId)
      
      if (!tracking) return
      
      const response = await fetch("/api/mark-attendance", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          applicationId: tracking.applicationId,
          taskId: tracking.taskId
        })
      })

      if (response.ok) {
        // Update tracking state
        setTaskTracking(prev => prev.map(t => 
          t.id === trackingId 
            ? { 
                ...t, 
                attendanceMarked: true, 
                attendanceTime: new Date().toISOString(),
                status: "completed"
              }
            : t
        ))
        
        // Persist to localStorage
        const trackingUpdates = JSON.parse(localStorage.getItem("taskTrackingUpdates") || "{}")
        trackingUpdates[tracking.applicationId] = {
          status: "completed",
          attendanceMarked: true,
          attendanceTime: new Date().toISOString()
        }
        localStorage.setItem("taskTrackingUpdates", JSON.stringify(trackingUpdates))
        
        console.log("✅ Attendance marked successfully")
      } else {
        console.error("Failed to mark attendance")
      }
    } catch (err) {
      console.error("Error marking attendance:", err)
    }
  }

  // Add function to request certificate
  const handleRequestCertificate = async (trackingId: string) => {
    try {
      const token = localStorage.getItem("token")
      const tracking = taskTracking.find(t => t.id === trackingId)
      
      if (!tracking) return
      
      const response = await fetch("/api/request-certificate", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          applicationId: tracking.applicationId,
          taskId: tracking.taskId
        })
      })

      if (response.ok) {
        // Update tracking state
        setTaskTracking(prev => prev.map(t => 
          t.id === trackingId 
            ? { 
                ...t, 
                status: "certificate-requested",
                certificateRequestDate: new Date().toISOString()
              }
            : t
        ))
        
        // Persist to localStorage
        const trackingUpdates = JSON.parse(localStorage.getItem("taskTrackingUpdates") || "{}")
        trackingUpdates[tracking.applicationId] = {
          ...trackingUpdates[tracking.applicationId],
          status: "certificate-requested",
          certificateRequestDate: new Date().toISOString()
        }
        localStorage.setItem("taskTrackingUpdates", JSON.stringify(trackingUpdates))
        
        console.log("✅ Certificate request submitted")
      } else {
        console.error("Failed to request certificate")
      }
    } catch (err) {
      console.error("Error requesting certificate:", err)
    }
  }

  // Keep all your other fetch functions exactly as they are...
  const fetchAnnouncements = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/announcements", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setAnnouncements(data)
      } else {
        setAnnouncements([])
      }
    } catch (err) {
      console.error("Failed to fetch announcements:", err)
      setAnnouncements([])
    }
  }

  const fetchRecentActivity = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/recent-activity", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setRecentActivity(data)
      } else {
        setRecentActivity([])
      }
    } catch (err) {
      console.error("Failed to fetch recent activity:", err)
      setRecentActivity([])
    }
  }

  // Keep all your other functions (helper functions, event handlers, etc.) exactly as they are...
  const handleLogout = async () => {
    try {
      console.log("🔄 Volunteer dashboard logout clicked");
      logout()
      console.log("✅ Volunteer dashboard logout completed");
      // The AuthContext will handle navigation to /login
    } catch (err) {
      console.error("❌ Logout failed:", err)
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200"
      case "medium":
        return "bg-amber-100 text-amber-800 border-amber-200"
      case "low":
        return "bg-emerald-100 text-emerald-800 border-emerald-200"
      default:
        return "bg-slate-100 text-slate-800 border-slate-200"
    }
  }

  const getApplicationStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-100 text-emerald-800 border-emerald-200"
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200"
      case "pending":
        return "bg-amber-100 text-amber-800 border-amber-200"
      default:
        return "bg-slate-100 text-slate-800 border-slate-200"
    }
  }

  const getTrackingStatusColor = (status: string) => {
    switch (status) {
      case "upcoming":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "in-progress":
        return "bg-indigo-100 text-indigo-800 border-indigo-200"
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "verification":
        return "bg-amber-100 text-amber-800 border-amber-200"
      case "verified":
        return "bg-emerald-100 text-emerald-800 border-emerald-200"
      case "certificate-requested":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "certificate-issued":
        return "bg-violet-100 text-violet-800 border-violet-200"
      default:
        return "bg-slate-100 text-slate-800 border-slate-200"
    }
  }

  // Keep all helper functions and calculations...
  const stats = {
    totalApplications: myApplications.length,
    approvedApplications: myApplications.filter(app => app.status === "approved").length,
    pendingApplications: myApplications.filter(app => app.status === "pending").length,
    totalCertificates: certificates.length,
    totalHours: certificates.reduce((acc, cert) => acc + cert.hours, 0),
    pendingReviewsCount: pendingReviews.length,
    // Task tracking stats
    upcomingTasks: taskTracking.filter(track => track.status === "upcoming").length,
    completedTasks: taskTracking.filter(track => track.status === "completed").length,
    verificationPending: taskTracking.filter(track => track.status === "verification").length,
    certificateRequests: taskTracking.filter(track => track.status === "certificate-requested").length
  }

  // Enhanced filtering and sorting
  const filteredAndSortedTasks = availableTasks
    .filter(task => {
      // Basic search filter
      const matchesSearch = !searchQuery || (
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      
      // Advanced filters
      const matchesCategory = !filters.category || task.category === filters.category
      const matchesLocation = !filters.location || task.location.toLowerCase().includes(filters.location.toLowerCase())
      const matchesUrgency = !filters.urgency || task.urgency === filters.urgency
      const matchesDuration = !filters.duration || task.duration.includes(filters.duration)
      const matchesSkills = filters.skills.length === 0 || filters.skills.some(skill => 
        task.skills.some(taskSkill => taskSkill.toLowerCase().includes(skill.toLowerCase()))
      )
      
      // Date range filter
      const matchesDateRange = !filters.dateRange || (() => {
        const taskDate = new Date(task.date)
        const today = new Date()
        switch (filters.dateRange) {
          case "today":
            return taskDate.toDateString() === today.toDateString()
          case "week":
            const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
            return taskDate >= today && taskDate <= weekFromNow
          case "month":
            const monthFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
            return taskDate >= today && taskDate <= monthFromNow
          default:
            return true
        }
      })()
      
      return matchesSearch && matchesCategory && matchesLocation && matchesUrgency && matchesDuration && matchesSkills && matchesDateRange
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "date":
          return new Date(a.date).getTime() - new Date(b.date).getTime()
        case "urgency":
          const urgencyOrder = { high: 3, medium: 2, low: 1 }
          return urgencyOrder[b.urgency] - urgencyOrder[a.urgency]
        case "location":
          return a.location.localeCompare(b.location)
        case "volunteers":
          return (b.maxVolunteers - b.volunteers) - (a.maxVolunteers - a.volunteers)
        case "alphabetical":
          return a.title.localeCompare(b.title)
        default:
          return 0
      }
    })

  // Keep backward compatibility
  const filteredTasks = filteredAndSortedTasks

  // Helper functions for filter options
  const getUniqueOptions = (field: keyof Task) => {
    return Array.from(new Set(availableTasks.map(task => task[field] as string)))
  }

  const uniqueCategories = getUniqueOptions('category')
  const uniqueLocations = getUniqueOptions('location')
  const uniqueSkills = Array.from(new Set(availableTasks.flatMap(task => task.skills)))

  const clearFilters = () => {
    setFilters({
      category: "",
      location: "",
      urgency: "",
      duration: "",
      skills: [],
      dateRange: ""
    })
    setSearchQuery("")
  }

  if (loading && availableTasks.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "volunteer") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="text-center p-6">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Access Denied</h2>
            <p className="text-slate-600">Only volunteer accounts can access this dashboard.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Enhanced Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-emerald-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Heart className="text-white h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  Volunteer Hub
                </h1>
                <p className="text-sm text-slate-600 font-medium">Welcome back, {user?.name} 👋</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Profile Completeness */}
              <Button
                variant="ghost"
                className="hidden md:flex items-center space-x-3 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300"
                onClick={() => setShowProfile(true)}
              >
                <Target className="h-4 w-4 text-emerald-600" />
                <div>
                  <p className="text-xs text-emerald-600 font-medium">Profile</p>
                  <p className="text-sm font-bold text-emerald-800">{profileCompleteness}% Complete</p>
                </div>
              </Button>

              {/* Hours Badge */}
              <div className="bg-gradient-to-r from-teal-100 to-cyan-100 px-4 py-2 rounded-xl border border-teal-200">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-teal-600" />
                  <span className="text-sm font-bold text-teal-800">{stats.totalHours} hours</span>
                </div>
              </div>

              {/* Notifications */}
              <Button 
                variant="ghost" 
                size="sm" 
                className="relative hover:bg-emerald-50"
                onClick={() => setShowNotifications(true)}
              >
                <Bell className="h-5 w-5 text-slate-600" />
                {announcements.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {announcements.length}
                  </span>
                )}
              </Button>

              {/* Settings */}
              <Button 
                variant="ghost" 
                size="sm" 
                className="hover:bg-emerald-50"
                onClick={() => setShowSettings(true)}
              >
                <Settings className="h-5 w-5 text-slate-600" />
              </Button>

              {/* Manual Refresh Button */}
              <Button
                onClick={() => {
                  console.log('🔄 Manual refresh triggered');
                  fetchDashboardData();
                }}
                variant="outline"
                size="sm"
              >
                🔄 Refresh
              </Button>

              {/* Logout Button */}
              <Button 
                onClick={handleLogout}
                variant="outline" 
                size="sm" 
                className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-700">{error}</AlertDescription>
          </Alert>
        )}

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-white transform hover:scale-105 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100 text-sm font-medium">Total Applications</p>
                  <p className="text-3xl font-bold text-white">{stats.totalApplications}</p>
                  <p className="text-emerald-200 text-xs mt-1">
                    {stats.pendingApplications} pending
                  </p>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <Send className="h-8 w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-teal-500 to-teal-600 text-white transform hover:scale-105 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-teal-100 text-sm font-medium">Approved Tasks</p>
                  <p className="text-3xl font-bold text-white">{stats.approvedApplications}</p>
                  <p className="text-teal-200 text-xs mt-1">
                    {Math.round((stats.approvedApplications / Math.max(stats.totalApplications, 1)) * 100)}% success rate
                  </p>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <CheckCircle className="h-8 w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-500 to-purple-600 text-white transform hover:scale-105 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Certificates Earned</p>
                  <p className="text-3xl font-bold text-white">{stats.totalCertificates}</p>
                  <p className="text-purple-200 text-xs mt-1">
                    Digital achievements
                  </p>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <Award className="h-8 w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-cyan-500 to-cyan-600 text-white transform hover:scale-105 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-cyan-100 text-sm font-medium">Hours Contributed</p>
                  <p className="text-3xl font-bold text-white">{stats.totalHours}</p>
                  <p className="text-cyan-200 text-xs mt-1">
                    Making a difference
                  </p>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <Clock className="h-8 w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Navigation Tabs */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-2 border border-emerald-100">
            <nav className="flex space-x-2">
              {[
                { id: "home", label: "Dashboard Home", icon: Home },
                { id: "browse", label: "Browse Tasks", icon: Search },
                { id: "applications", label: "My Applications", icon: Send },
                { id: "tracking", label: "Task Tracking", icon: Activity },
                { id: "certificates", label: "Certificates", icon: Award },
                { id: "reviews", label: "Reviews", icon: Star }
              ].map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                
                // Define colors for each tab
                const getTabClasses = () => {
                  if (isActive) {
                    switch (tab.id) {
                      case "home":
                        return "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg"
                      case "browse":
                        return "bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-lg"
                      case "applications":
                        return "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg"
                      case "tracking":
                        return "bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg"
                      case "certificates":
                        return "bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg"
                      case "reviews":
                        return "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg"
                      default:
                        return "bg-gradient-to-r from-slate-500 to-slate-600 text-white shadow-lg"
                    }
                  } else {
                    switch (tab.id) {
                      case "home":
                        return "text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 hover:shadow-sm"
                      case "browse":
                        return "text-slate-600 hover:bg-teal-50 hover:text-teal-600 hover:shadow-sm"
                      case "applications":
                        return "text-slate-600 hover:bg-blue-50 hover:text-blue-600 hover:shadow-sm"
                      case "tracking":
                        return "text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:shadow-sm"
                      case "certificates":
                        return "text-slate-600 hover:bg-purple-50 hover:text-purple-600 hover:shadow-sm"
                      case "reviews":
                        return "text-slate-600 hover:bg-amber-50 hover:text-amber-600 hover:shadow-sm"
                      default:
                        return "text-slate-600 hover:bg-slate-50 hover:text-slate-700 hover:shadow-sm"
                    }
                  }
                }
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${getTabClasses()}`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-white' : ''}`} />
                    <span className="hidden sm:inline">{tab.label}</span>
                    {tab.id === "applications" && stats.pendingApplications > 0 && (
                      <Badge className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                        {stats.pendingApplications}
                      </Badge>
                    )}
                    {tab.id === "tracking" && stats.verificationPending > 0 && (
                      <Badge className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                        {stats.verificationPending}
                      </Badge>
                    )}
                    {tab.id === "reviews" && stats.pendingReviewsCount > 0 && (
                      <Badge className="bg-amber-500 text-white text-xs px-2 py-1 rounded-full">
                        {stats.pendingReviewsCount}
                      </Badge>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* Keep all your existing tab content exactly as it is in your previous UI */}
        {activeTab === "applications" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">My Applications</h2>

            {myApplications.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Send className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-slate-900 mb-2">No applications yet</h3>
                  <p className="text-slate-600 mb-4">Start by applying to volunteer opportunities.</p>
                  <Button onClick={() => setActiveTab("browse")}>
                    Browse Tasks
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {myApplications.map((application) => {
                  const currentTask = availableTasks.find(task => task.id === application.taskId)
                  const displayDate = currentTask ? currentTask.date : application.task.date
                  const hasDateChanged = currentTask && currentTask.date !== application.task.date
                  
                  return (
                    <Card key={application.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <h4 className="font-semibold text-slate-900">{application.task.title}</h4>
                              <Badge className={getApplicationStatusColor(application.status)}>
                                {application.status}
                              </Badge>
                            </div>

                            <p className="text-teal-600 font-medium text-sm mb-2">{application.task.organization}</p>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-500 mb-4">
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                <span>{application.task.location}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                <span>{application.task.duration}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                <span>{formatDateConsistently(displayDate)}</span>
                                {hasDateChanged && (
                                  <span className="ml-2 text-orange-600 text-xs bg-orange-100 px-2 py-1 rounded">
                                    Updated from {formatDateConsistently(application.task.date)}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-500 mb-4">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                <span>Applied {new Date(application.appliedAt).toLocaleDateString()}</span>
                              </div>
                            </div>

                            {application.motivation && (
                              <div className="mb-4">
                                <p className="text-sm font-medium text-slate-700 mb-1">Your motivation:</p>
                                <p className="text-slate-600 text-sm bg-slate-50 rounded-lg p-3">
                                  {application.motivation}
                                </p>
                              </div>
                            )}

                            <div className="flex flex-wrap gap-2">
                              {application.task.skills.slice(0, 3).map((skill, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 ml-4">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="hover:bg-slate-50 hover:border-slate-300"
                              title="View application details"
                              onClick={() => {
                                const taskDetails = currentTask || {
                                  id: application.task.id,
                                  title: application.task.title,
                                  description: application.task.description,
                                  organization: application.task.organization,
                                  location: application.task.location,
                                  date: displayDate,
                                  duration: application.task.duration,
                                  volunteers: 0,
                                  maxVolunteers: 10,
                                  skills: application.task.skills || [],
                                  urgency: "medium",
                                  category: application.task.category,
                                  status: "open",
                                  postedBy: "",
                                  taskStatus: application.task.status,
                                  createdAt: "",
                                  updatedAt: "",
                                  hasApplied: true,
                                  applicationStatus: application.status,
                                  applicationId: application.id
                                }
                                setSelectedTaskForDetails(taskDetails)
                                setShowTaskDetails(true)
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "home" && (
          <div className="space-y-8">
            {/* Welcome Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Dashboard Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Progress Overview */}
                <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-emerald-50">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center space-x-2 text-emerald-800">
                      <TrendingUp className="h-5 w-5" />
                      <span>Your Impact Journey</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                        <Target className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-emerald-800">{stats.totalApplications}</p>
                        <p className="text-sm text-slate-600">Applications</p>
                      </div>
                      <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                        <CheckCircle className="h-8 w-8 text-teal-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-white">{stats.approvedApplications}</p>
                        <p className="text-sm text-slate-600">Approved</p>
                      </div>
                      <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                        <Clock className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-blue-800">{stats.totalHours}</p>
                        <p className="text-sm text-slate-600">Hours</p>
                      </div>
                      <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                        <Award className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-purple-800">{stats.totalCertificates}</p>
                        <p className="text-sm text-slate-600">Certificates</p>
                      </div>
                    </div>

                    {/* Profile Completeness Bar */}
                    <div className="mt-6 p-4 bg-white rounded-xl shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-700">Profile Completeness</span>
                        <span className="text-sm font-bold text-emerald-600">{profileCompleteness}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${profileCompleteness}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-2">Complete your profile to get better task recommendations</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Upcoming Tasks */}
                <Card className="border-0 shadow-lg">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-5 w-5 text-teal-600" />
                        <span>Upcoming Tasks</span>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setActiveTab("applications")}>
                        <ArrowRight className="h-4 w-4 ml-2" />
                        View All
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {upcomingTasks.length > 0 ? (
                      <div className="space-y-3">
                        {upcomingTasks.map((task) => (
                          <div key={task.id} className="flex items-center space-x-4 p-4 bg-gradient-to-r from-teal-50 to-emerald-50 rounded-xl border border-teal-100">
                            <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center">
                              <Globe className="h-6 w-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-slate-800">{task.task.title}</h4>
                              <p className="text-sm text-slate-600">{task.task.organization}</p>
                              <div className="flex items-center space-x-4 mt-1">
                                <span className="text-xs text-teal-600 flex items-center">
                                  <MapPin className="h-3 w-3 mr-1" />
                                  {task.task.location}
                                </span>
                                <span className="text-xs text-teal-600 flex items-center">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {task.task.duration}
                                </span>
                              </div>
                            </div>
                            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                              {task.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Calendar className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                        <p className="text-slate-600">No upcoming tasks yet</p>
                        <Button 
                          variant="outline" 
                          className="mt-4" 
                          onClick={() => setActiveTab("browse")}
                        >
                          Browse Available Tasks
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Quick Actions */}
                <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center space-x-2 text-blue-800">
                      <Zap className="h-5 w-5" />
                      <span>Quick Actions</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button 
                      onClick={() => setActiveTab("browse")} 
                      className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                    >
                      <Search className="h-4 w-4 mr-2" />
                      Find New Tasks
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setActiveTab("applications")}
                      className="w-full border-teal-200 text-teal-700 hover:bg-teal-50"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      My Applications
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setActiveTab("certificates")}
                      className="w-full border-purple-200 text-purple-700 hover:bg-purple-50"
                    >
                      <Award className="h-4 w-4 mr-2" />
                      View Certificates
                    </Button>
                  </CardContent>
                </Card>

                {/* Announcements */}
                <Card className="border-0 shadow-lg">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center space-x-2">
                      <Bell className="h-5 w-5 text-amber-600" />
                      <span>Announcements</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {announcements.length > 0 ? (
                      <div className="space-y-3">
                        {announcements.map((announcement) => (
                          <div key={announcement.id} className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                            <h4 className="font-semibold text-amber-800 text-sm">{announcement.title}</h4>
                            <p className="text-xs text-amber-700 mt-1">{announcement.message}</p>
                            <p className="text-xs text-amber-600 mt-2">
                              {new Date(announcement.date).toLocaleDateString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 text-center py-4">No new announcements</p>
                    )}
                  </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card className="border-0 shadow-lg">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center space-x-2">
                      <Activity className="h-5 w-5 text-indigo-600" />
                      <span>Recent Activity</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {recentActivity.map((activity) => {
                        const Icon = activity.icon
                        return (
                          <div key={activity.id} className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                              <Icon className="h-4 w-4 text-indigo-600" />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm text-slate-800">{activity.message}</p>
                              <p className="text-xs text-slate-500">
                                {new Date(activity.date).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Browse Tasks Tab */}
        {activeTab === "browse" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Browse Tasks</h2>
              <div className="flex items-center space-x-4">
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center space-x-2"
                >
                  <Filter className="h-4 w-4" />
                  <span>Filters</span>
                </Button>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Date</SelectItem>
                    <SelectItem value="urgency">Urgency</SelectItem>
                    <SelectItem value="location">Location</SelectItem>
                    <SelectItem value="volunteers">Volunteers Needed</SelectItem>
                    <SelectItem value="alphabetical">Alphabetical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search tasks by title, organization, location, or skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <Card className="border-slate-200">
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div>
                      <Label>Category</Label>
                      <Select value={filters.category} onValueChange={(value) => setFilters({...filters, category: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Categories" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">All Categories</SelectItem>
                          {uniqueCategories.map(category => (
                            <SelectItem key={category} value={category}>{category}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Location</Label>
                      <Input
                        placeholder="Location..."
                        value={filters.location}
                        onChange={(e) => setFilters({...filters, location: e.target.value})}
                      />
                    </div>

                    <div>
                      <Label>Urgency</Label>
                      <Select value={filters.urgency} onValueChange={(value) => setFilters({...filters, urgency: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Urgency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">All Urgency</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Duration</Label>
                      <Select value={filters.duration} onValueChange={(value) => setFilters({...filters, duration: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Durations" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">All Durations</SelectItem>
                          <SelectItem value="1-2 hours">1-2 hours</SelectItem>
                          <SelectItem value="3-4 hours">3-4 hours</SelectItem>
                          <SelectItem value="5-8 hours">5-8 hours</SelectItem>
                          <SelectItem value="Full day">Full day</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Date Range</Label>
                      <Select value={filters.dateRange} onValueChange={(value) => setFilters({...filters, dateRange: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Dates" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">All Dates</SelectItem>
                          <SelectItem value="today">Today</SelectItem>
                          <SelectItem value="week">This Week</SelectItem>
                          <SelectItem value="month">This Month</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-end">
                      <Button variant="outline" onClick={clearFilters} className="w-full">
                        Clear Filters
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tasks Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTasks.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <Search className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-slate-900 mb-2">No tasks found</h3>
                  <p className="text-slate-600">Try adjusting your search or filters.</p>
                </div>
              ) : (
                filteredTasks.map((task) => (
                  <Card key={task.id} className="hover:shadow-lg transition-all duration-300 border-0 shadow-md">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <Badge className={getUrgencyColor(task.urgency)} variant="outline">
                          {task.urgency}
                        </Badge>
                        <span className="text-xs text-slate-500">{task.volunteers}/{task.maxVolunteers} volunteers</span>
                      </div>

                      <h3 className="font-semibold text-slate-900 mb-2 line-clamp-2">{task.title}</h3>
                      <p className="text-teal-600 font-medium text-sm mb-3">{task.organization}</p>
                      
                      <div className="space-y-2 text-sm text-slate-600 mb-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span>{task.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDateConsistently(task.date)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>{task.duration}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1 mb-4">
                        {task.skills.slice(0, 2).map((skill, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {task.skills.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{task.skills.length - 2} more
                          </Badge>
                        )}
                      </div>

                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedTaskForDetails(task)
                            setShowTaskDetails(true)
                          }}
                          className="flex-1"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                        {!task.hasApplied ? (
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedTask(task)
                              setShowApplicationForm(true)
                            }}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                          >
                            Apply Now
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled
                            className="flex-1"
                          >
                            Applied
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {/* Task Tracking Tab */}
        {activeTab === "tracking" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Task Tracking</h2>
              <div className="text-sm text-slate-600">
                Track your volunteer journey from approval to certificate
              </div>
            </div>

            {taskTracking.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Activity className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-slate-900 mb-2">No approved tasks to track</h3>
                  <p className="text-slate-600 mb-4">Once your applications are approved, you can track your progress here.</p>
                  <Button onClick={() => setActiveTab("browse")}>
                    Browse Tasks
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {taskTracking.map((tracking) => {
                  // Calculate days until task
                  const taskDate = new Date(tracking.taskDate)
                  const today = new Date()
                  const diffTime = taskDate.getTime() - today.getTime()
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
                  
                  return (
                    <Card key={tracking.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-6">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <h4 className="font-semibold text-slate-900 text-lg">{tracking.task.title}</h4>
                              <Badge className={getTrackingStatusColor(tracking.status)}>
                                {tracking.status.replace('-', ' ').toUpperCase()}
                              </Badge>
                            </div>

                            <p className="text-teal-600 font-medium text-sm mb-4">{tracking.task.organization}</p>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-500 mb-4">
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                <span>{tracking.task.location}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                <span>{tracking.task.duration}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                <span>{formatDateConsistently(tracking.taskDate)}</span>
                                {diffDays > 0 && (
                                  <span className="ml-2 text-blue-600 text-xs bg-blue-100 px-2 py-1 rounded">
                                    {diffDays} days to go
                                  </span>
                                )}
                                {diffDays === 0 && (
                                  <span className="ml-2 text-orange-600 text-xs bg-orange-100 px-2 py-1 rounded">
                                    Today!
                                  </span>
                                )}
                                {diffDays < 0 && (
                                  <span className="ml-2 text-red-600 text-xs bg-red-100 px-2 py-1 rounded">
                                    {Math.abs(diffDays)} days ago
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Progress Timeline */}
                        <div className="mb-6">
                          <h5 className="text-sm font-semibold text-slate-700 mb-3">Progress Timeline</h5>
                          <div className="flex items-center space-x-4 overflow-x-auto pb-2">
                            {/* Phase 1: Approved */}
                            <div className="flex flex-col items-center min-w-0 flex-shrink-0">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                true ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'
                              }`}>
                                <CheckCircle className="h-4 w-4" />
                              </div>
                              <span className="text-xs text-emerald-600 font-medium mt-1">Approved</span>
                            </div>

                            <div className={`flex-1 h-1 rounded ${
                              tracking.status !== "upcoming" ? 'bg-emerald-500' : 'bg-slate-200'
                            }`} />

                            {/* Phase 2: Task Day / Attendance */}
                            <div className="flex flex-col items-center min-w-0 flex-shrink-0">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                ['in-progress', 'completed', 'verification', 'verified', 'certificate-requested', 'certificate-issued'].includes(tracking.status)
                                  ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-400'
                              }`}>
                                <Timer className="h-4 w-4" />
                              </div>
                              <span className={`text-xs font-medium mt-1 ${
                                ['in-progress', 'completed', 'verification', 'verified', 'certificate-requested', 'certificate-issued'].includes(tracking.status)
                                  ? 'text-blue-600' : 'text-slate-400'
                              }`}>
                                {tracking.attendanceMarked ? 'Attended' : 'Task Day'}
                              </span>
                            </div>

                            <div className={`flex-1 h-1 rounded ${
                              ['completed', 'verification', 'verified', 'certificate-requested', 'certificate-issued'].includes(tracking.status)
                                ? 'bg-blue-500' : 'bg-slate-200'
                            }`} />

                            {/* Phase 3: Verification */}
                            <div className="flex flex-col items-center min-w-0 flex-shrink-0">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                ['verification', 'verified', 'certificate-requested', 'certificate-issued'].includes(tracking.status)
                                  ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-400'
                              }`}>
                                <UserCheck className="h-4 w-4" />
                              </div>
                              <span className={`text-xs font-medium mt-1 ${
                                ['verification', 'verified', 'certificate-requested', 'certificate-issued'].includes(tracking.status)
                                  ? 'text-amber-600' : 'text-slate-400'
                              }`}>
                                {tracking.status === 'verified' ? 'Verified' : 'Verification'}
                              </span>
                            </div>

                            <div className={`flex-1 h-1 rounded ${
                              ['certificate-requested', 'certificate-issued'].includes(tracking.status)
                                ? 'bg-amber-500' : 'bg-slate-200'
                            }`} />

                            {/* Phase 4: Certificate */}
                            <div className="flex flex-col items-center min-w-0 flex-shrink-0">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                tracking.status === 'certificate-issued' 
                                  ? 'bg-purple-500 text-white' : 'bg-slate-200 text-slate-400'
                              }`}>
                                <Award className="h-4 w-4" />
                              </div>
                              <span className={`text-xs font-medium mt-1 ${
                                tracking.status === 'certificate-issued' 
                                  ? 'text-purple-600' : 'text-slate-400'
                              }`}>
                                Certificate
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Status-specific information and actions */}
                        <div className="space-y-4">
                          {tracking.status === "upcoming" && (
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                              <div className="flex items-center space-x-2 mb-2">
                                <Clock className="h-4 w-4 text-blue-600" />
                                <span className="text-sm font-medium text-blue-800">Task Scheduled</span>
                              </div>
                              <p className="text-sm text-blue-700">
                                Your task is scheduled for {formatDateConsistently(tracking.taskDate)}. 
                                {diffDays > 0 && ` That's ${diffDays} days from now.`}
                                {diffDays === 0 && " That's today!"}
                              </p>
                              <p className="text-xs text-blue-600 mt-2">
                                Make sure to arrive on time and be prepared for your volunteer activity.
                              </p>
                            </div>
                          )}

                          {tracking.status === "in-progress" && !tracking.attendanceMarked && (
                            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="flex items-center space-x-2 mb-2">
                                    <Timer className="h-4 w-4 text-orange-600" />
                                    <span className="text-sm font-medium text-orange-800">Task Day - Mark Attendance</span>
                                  </div>
                                  <p className="text-sm text-orange-700">
                                    You can now mark your attendance for this task.
                                  </p>
                                </div>
                                <Button 
                                  onClick={() => handleMarkAttendance(tracking.id)}
                                  size="sm"
                                  className="bg-orange-600 hover:bg-orange-700"
                                >
                                  <CheckSquare className="h-4 w-4 mr-2" />
                                  Mark Attendance
                                </Button>
                              </div>
                            </div>
                          )}

                          {tracking.attendanceMarked && (
                            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                              <div className="flex items-center space-x-2 mb-2">
                                <CheckSquare className="h-4 w-4 text-emerald-600" />
                                <span className="text-sm font-medium text-emerald-800">Attendance Marked</span>
                              </div>
                              <p className="text-sm text-emerald-700">
                                Attendance marked on {tracking.attendanceTime && new Date(tracking.attendanceTime).toLocaleString()}
                              </p>
                            </div>
                          )}

                          {tracking.status === "completed" && (
                            <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                              <div className="flex items-center space-x-2 mb-2">
                                <CheckCircle className="h-4 w-4 text-indigo-600" />
                                <span className="text-sm font-medium text-indigo-800">Task Completed</span>
                              </div>
                              <p className="text-sm text-indigo-700">
                                Great job! Your task has been completed. NGO verification is pending.
                              </p>
                            </div>
                          )}

                          {tracking.status === "verification" && (
                            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                              <div className="flex items-center space-x-2 mb-2">
                                <UserCheck className="h-4 w-4 text-amber-600" />
                                <span className="text-sm font-medium text-amber-800">Pending Verification</span>
                              </div>
                              <p className="text-sm text-amber-700">
                                Your work is being verified by the NGO. This usually takes 1-2 business days.
                              </p>
                            </div>
                          )}

                          {tracking.status === "verified" && (
                            <div className="p-4 bg-teal-50 border border-teal-200 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="flex items-center space-x-2 mb-2">
                                    <Award className="h-4 w-4 text-teal-600" />
                                    <span className="text-sm font-medium text-teal-800">Work Verified - Request Certificate</span>
                                  </div>
                                  <p className="text-sm text-teal-700">
                                    Your volunteer work has been verified! You can now request your certificate.
                                  </p>
                                  {tracking.verificationDate && (
                                    <p className="text-xs text-teal-600 mt-1">
                                      Verified on {new Date(tracking.verificationDate).toLocaleDateString()}
                                    </p>
                                  )}
                                </div>
                                <Button 
                                  onClick={() => handleRequestCertificate(tracking.id)}
                                  size="sm"
                                  className="bg-teal-600 hover:bg-teal-700"
                                >
                                  <FileText className="h-4 w-4 mr-2" />
                                  Request Certificate
                                </Button>
                              </div>
                            </div>
                          )}

                          {tracking.status === "certificate-requested" && (
                            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                              <div className="flex items-center space-x-2 mb-2">
                                <FileText className="h-4 w-4 text-purple-600" />
                                <span className="text-sm font-medium text-purple-800">Certificate Requested</span>
                              </div>
                              <p className="text-sm text-purple-700">
                                Your certificate request is being processed. You'll be notified when it's ready.
                              </p>
                              {tracking.certificateRequestDate && (
                                <p className="text-xs text-purple-600 mt-1">
                                  Requested on {new Date(tracking.certificateRequestDate).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          )}

                          {tracking.status === "certificate-issued" && (
                            <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="flex items-center space-x-2 mb-2">
                                    <Award className="h-4 w-4 text-purple-600" />
                                    <span className="text-sm font-medium text-purple-800">Certificate Ready!</span>
                                  </div>
                                  <p className="text-sm text-purple-700">
                                    Congratulations! Your certificate is ready for download.
                                  </p>
                                  {tracking.certificateIssuedDate && (
                                    <p className="text-xs text-purple-600 mt-1">
                                      Issued on {new Date(tracking.certificateIssuedDate).toLocaleDateString()}
                                    </p>
                                  )}
                                </div>
                                <Button 
                                  size="sm"
                                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                  asChild
                                >
                                  <a 
                                    href={tracking.certificateUrl || `/api/certificates/download/${tracking.id}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                  >
                                    <Download className="h-4 w-4 mr-2" />
                                    Download Certificate
                                  </a>
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Certificates Tab */}
        {activeTab === "certificates" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">My Certificates</h2>

            {certificates.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Award className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-slate-900 mb-2">No certificates yet</h3>
                  <p className="text-slate-600 mb-4">Complete volunteer tasks to earn certificates.</p>
                  <Button onClick={() => setActiveTab("browse")}>
                    Browse Tasks
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((certificate) => (
                  <Card key={certificate.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Award className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="font-semibold text-slate-900 mb-2">{certificate.taskTitle}</h3>
                        <p className="text-purple-600 font-medium text-sm mb-3">{certificate.ngoName}</p>
                        <div className="space-y-2 text-sm text-slate-600 mb-4">
                          <div className="flex items-center justify-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>{certificate.hours} hours</span>
                          </div>
                          <div className="flex items-center justify-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>Issued {new Date(certificate.issuedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <Button size="sm" asChild className="w-full">
                          <a href={certificate.certificateUrl} target="_blank" rel="noopener noreferrer">
                            <Download className="h-4 w-4 mr-2" />
                            Download Certificate
                          </a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === "reviews" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Pending Reviews</h2>

            {pendingReviews.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Star className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-slate-900 mb-2">No pending reviews</h3>
                  <p className="text-slate-600">You'll see tasks that need your review here after completion.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {pendingReviews.map((review) => (
                  <Card key={review.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-slate-900 mb-2">{review.taskTitle}</h4>
                          <p className="text-slate-600 text-sm mb-2">
                            Review {review.revieweeName} ({review.revieweeRole})
                          </p>
                        </div>
                        <Button
                          onClick={() => {
                            setSelectedReview(review)
                            setShowReviewModal(true)
                          }}
                          size="sm"
                        >
                          <Star className="h-4 w-4 mr-2" />
                          Write Review
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Application Form Modal */}
      <Dialog open={showApplicationForm} onOpenChange={setShowApplicationForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Apply for Volunteer Task</DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-lg">
                <h3 className="font-semibold text-slate-900">{selectedTask.title}</h3>
                <p className="text-teal-600 text-sm">{selectedTask.organization}</p>
                <div className="grid grid-cols-2 gap-4 mt-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>{selectedTask.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDateConsistently(selectedTask.date)}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <Label htmlFor="motivation">Why do you want to volunteer for this task? *</Label>
                <Textarea
                  id="motivation"
                  value={applicationMotivation}
                  onChange={(e) => setApplicationMotivation(e.target.value)}
                  placeholder="Tell us about your motivation and relevant experience..."
                  className="mt-2"
                  rows={4}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApplicationForm(false)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!selectedTask || !applicationMotivation.trim()) {
                  alert("Please provide your motivation for applying.")
                  return
                }

                try {
                  const token = localStorage.getItem("token")
                  const response = await fetch("/api/apply-task", {
                    method: "POST",
                    headers: {
                      "Authorization": `Bearer ${token}`,
                      "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                      taskId: selectedTask.id,
                      motivation: applicationMotivation
                    })
                  })

                  if (!response.ok) {
                    throw new Error("Failed to submit application")
                  }

                  const data = await response.json()
                  console.log("✅ Application submitted:", data)

                  // Refresh applications
                  fetchMyApplications()
                  
                  // Update task as applied
                  setAvailableTasks(prev => 
                    prev.map(task => 
                      task.id === selectedTask.id 
                        ? { ...task, hasApplied: true }
                        : task
                    )
                  )

                  setShowApplicationForm(false)
                  setApplicationMotivation("")
                  setSelectedTask(null)
                } catch (err) {
                  console.error("Failed to submit application:", err)
                  alert("Failed to submit application. Please try again.")
                }
              }}
              disabled={!applicationMotivation.trim()}
            >
              Submit Application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Details Modal */}
      <Dialog open={showTaskDetails} onOpenChange={setShowTaskDetails}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Task Details</DialogTitle>
          </DialogHeader>
          {selectedTaskForDetails && (
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-slate-900">{selectedTaskForDetails.title}</h3>
                    <p className="text-teal-600 font-medium">{selectedTaskForDetails.organization}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Badge className={getUrgencyColor(selectedTaskForDetails.urgency)}>
                      {selectedTaskForDetails.urgency}
                    </Badge>
                    {selectedTaskForDetails.hasApplied && (
                      <Badge className={getApplicationStatusColor(selectedTaskForDetails.applicationStatus || "pending")}>
                        {selectedTaskForDetails.applicationStatus}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-slate-600">
                    <MapPin className="h-4 w-4" />
                    <span>{selectedTaskForDetails.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDateConsistently(selectedTaskForDetails.date)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Clock className="h-4 w-4" />
                    <span>{selectedTaskForDetails.duration}</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-slate-900 mb-2">Description</h4>
                  <p className="text-slate-600">{selectedTaskForDetails.description}</p>
                </div>

                <div>
                  <h4 className="font-medium text-slate-900 mb-2">Required Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTaskForDetails.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-1">Category</h4>
                    <p className="text-slate-600">{selectedTaskForDetails.category}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900 mb-1">Volunteers</h4>
                    <p className="text-slate-600">{selectedTaskForDetails.volunteers}/{selectedTaskForDetails.maxVolunteers} registered</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTaskDetails(false)}>
              Close
            </Button>
            {selectedTaskForDetails && !selectedTaskForDetails.hasApplied && (
              <Button
                onClick={() => {
                  setSelectedTask(selectedTaskForDetails)
                  setShowTaskDetails(false)
                  setShowApplicationForm(true)
                }}
              >
                Apply Now
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Modal */}
      <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {selectedReview && (
              <div>
                <h3 className="text-sm font-semibold">
                  {selectedReview.taskTitle}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {selectedReview.revieweeName} ({selectedReview.revieweeRole})
                </p>
              </div>
            )}
          </div>
          <div className="mt-4">
            <Label>Rating</Label>
            <Select
              value={reviewData.rating.toString()}
              onValueChange={(value) => setReviewData({ ...reviewData, rating: Number(value) })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Star</SelectItem>
                <SelectItem value="2">2 Stars</SelectItem>
                <SelectItem value="3">3 Stars</SelectItem>
                <SelectItem value="4">4 Stars</SelectItem>
                <SelectItem value="5">5 Stars</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mt-4">
            <Label>Comment</Label>
            <Textarea
              value={reviewData.comment}
              onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
              placeholder="Enter your comment"
            />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button
              onClick={() => setShowReviewModal(false)}
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                try {
                  const token = localStorage.getItem("token")
                  if (!selectedReview) {
                    console.error("No review selected.");
                    return;
                  }
                  const response = await fetch("/api/submit-review", {
                    method: "POST",
                    headers: {
                      "Authorization": `Bearer ${token}`,
                      "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                      reviewId: selectedReview.id,
                      rating: reviewData.rating,
                      comment: reviewData.comment
                    })
                  })

                  if (!response.ok) {
                    throw new Error("Failed to submit review")
                  }

                  const data = await response.json()
                  console.log("✅ Review submitted:", data)

                  if (selectedReview) {
                    setPendingReviews((prev) =>
                      prev.filter((review) => review.id !== selectedReview.id)
                    )
                  }

                  setShowReviewModal(false)
                } catch (err) {
                  console.error("Failed to submit review:", err)
                }
              }}
            >
              Submit Review
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Notifications Modal */}
      <Dialog open={showNotifications} onOpenChange={setShowNotifications}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Notifications</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {announcements.length > 0 ? (
              announcements.map((announcement) => (
                <div key={announcement.id} className="p-3 bg-slate-50 rounded-lg">
                  <h4 className="font-semibold text-slate-900 text-sm">{announcement.title}</h4>
                  <p className="text-slate-600 text-sm mt-1">{announcement.message}</p>
                  <p className="text-slate-500 text-xs mt-2">
                    {new Date(announcement.date).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-center py-4">No new notifications</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Profile Modal */}
      <Dialog open={showProfile} onOpenChange={setShowProfile}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Profile Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={profileData.name}
                  onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={profileData.location}
                  onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="description">Bio</Label>
              <Textarea
                id="description"
                value={profileData.description}
                onChange={(e) => setProfileData({...profileData, description: e.target.value})}
                placeholder="Tell us about yourself..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProfile(false)}>
              Cancel
            </Button>
            <Button onClick={() => setShowProfile(false)}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Settings Modal */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Notifications</h4>
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" defaultChecked />
                  <span className="text-sm">Email notifications</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" defaultChecked />
                  <span className="text-sm">Task reminders</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" defaultChecked />
                  <span className="text-sm">Application updates</span>
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Privacy</h4>
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" defaultChecked />
                  <span className="text-sm">Show profile to NGOs</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" />
                  <span className="text-sm">Public volunteer profile</span>
                </label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSettings(false)}>
              Cancel
            </Button>
            <Button onClick={() => setShowSettings(false)}>
              Save Settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
