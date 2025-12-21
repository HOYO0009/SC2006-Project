"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Mail, Eye, Ban, CheckCircle, Phone, IdCard } from "lucide-react"
import { API_BASE_URL } from "@/lib/api-config"

type User = {
  id: number
  name: string
  email: string
  phone_number?: string
  created_at: string
  suspended?: boolean
}

type Agent = {
  id: number
  name: string
  email: string
  phone_number?: string
  license_id?: string
  created_at: string
  suspended?: boolean
}

export default function AdminUsersPage() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if admin is logged in
    const adminData = localStorage.getItem('admin')
    if (!adminData) {
      router.push('/admin')
      return
    }

    // Fetch users and agents
    fetchUsers()
    fetchAgents()
  }, [router])

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users`)
      if (response.ok) {
        const data = await response.json()
        setUsers(data.map((user: User) => ({ ...user, suspended: false })))
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAgents = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/agents`)
      if (response.ok) {
        const data = await response.json()
        setAgents(data.map((agent: Agent) => ({ ...agent, suspended: false })))
      }
    } catch (error) {
      console.error('Error fetching agents:', error)
    }
  }

  const toggleUserSuspend = (userId: number) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, suspended: !user.suspended } : user
    ))
  }

  const toggleAgentSuspend = (agentId: number) => {
    setAgents(agents.map(agent => 
      agent.id === agentId ? { ...agent, suspended: !agent.suspended } : agent
    ))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-SG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Users Management</h1>
        <p className="text-muted-foreground">View and manage registered users and agents</p>
      </div>

      {/* Users Section */}
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            Total registered users: <Badge variant="secondary">{users.length}</Badge>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No users found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone Number</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.id}</TableCell>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        {user.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        {user.phone_number || 'N/A'}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(user.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View Profile
                        </Button>
                        <Button 
                          variant={user.suspended ? "default" : "destructive"}
                          size="sm"
                          onClick={() => toggleUserSuspend(user.id)}
                        >
                          {user.suspended ? (
                            <>
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Unsuspend
                            </>
                          ) : (
                            <>
                              <Ban className="h-4 w-4 mr-1" />
                              Suspend
                            </>
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Agents Section */}
      <Card>
        <CardHeader>
          <CardTitle>All Agents</CardTitle>
          <CardDescription>
            Total registered agents: <Badge variant="secondary">{agents.length}</Badge>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading agents...</div>
          ) : agents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No agents found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone Number</TableHead>
                  <TableHead>License ID</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {agents.map((agent) => (
                  <TableRow key={agent.id}>
                    <TableCell className="font-medium">{agent.id}</TableCell>
                    <TableCell>{agent.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        {agent.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        {agent.phone_number || 'N/A'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <IdCard className="h-4 w-4 text-muted-foreground" />
                        {agent.license_id || 'N/A'}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(agent.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View Profile
                        </Button>
                        <Button 
                          variant={agent.suspended ? "default" : "destructive"}
                          size="sm"
                          onClick={() => toggleAgentSuspend(agent.id)}
                        >
                          {agent.suspended ? (
                            <>
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Unsuspend
                            </>
                          ) : (
                            <>
                              <Ban className="h-4 w-4 mr-1" />
                              Suspend
                            </>
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
