"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Mail, Phone, MessageSquare, MapPin, Home, Calendar, DollarSign } from "lucide-react"
import { API_BASE_URL } from "@/lib/api-config"

interface Inquiry {
  id: number
  agent_id: number
  property_id: number
  customer_name: string
  customer_email: string
  customer_phone: string
  message: string
  status: 'new' | 'read' | 'replied'
  created_at: string
  block: string
  street_name: string
  town: string
  flat_type: string
  resale_price: string
}

export default function InquiriesPage() {
  const router = useRouter()
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null)
  const [showDialog, setShowDialog] = useState(false)

  useEffect(() => {
    // Check if agent is logged in
    const agentData = localStorage.getItem('agent')
    const agentId = localStorage.getItem('agentId')
    
    if (!agentData || !agentId) {
      router.push('/agent-login')
      return
    }

    // Fetch inquiries
    fetch(`${API_BASE_URL}/api/inquiries/agent/${agentId}`)
      .then(res => res.json())
      .then(data => {
        setInquiries(data.inquiries || [])
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching inquiries:', err)
        setLoading(false)
      })
  }, [router])

  const handleInquiryClick = (inquiry: Inquiry) => {
    setSelectedInquiry(inquiry)
    setShowDialog(true)

    // Mark as read if it's new
    if (inquiry.status === 'new') {
      fetch(`${API_BASE_URL}/api/inquiries/${inquiry.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'read' })
      })
        .then(() => {
          // Update local state
          setInquiries(prev => 
            prev.map(inq => 
              inq.id === inquiry.id ? { ...inq, status: 'read' } : inq
            )
          )
        })
        .catch(err => console.error('Error updating status:', err))
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-500'
      case 'read': return 'bg-yellow-500'
      case 'replied': return 'bg-green-500'
      default: return 'bg-gray-500'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button 
            variant="outline" 
            onClick={() => router.push('/agent-dashboard')}
            className="mb-4"
          >
            ← Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold">Client Inquiries</h1>
          <p className="text-muted-foreground mt-2">Manage and respond to client inquiries</p>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading inquiries...</div>
        ) : inquiries.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No inquiries yet</h3>
              <p className="text-muted-foreground">Client inquiries will appear here when customers contact you.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inquiry) => (
              <Card 
                key={inquiry.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleInquiryClick(inquiry)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        {inquiry.customer_name}
                        <Badge className={getStatusColor(inquiry.status)}>
                          {inquiry.status}
                        </Badge>
                      </CardTitle>
                      <CardDescription className="mt-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {inquiry.block} {inquiry.street_name}, {inquiry.town}
                        </div>
                      </CardDescription>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 inline mr-1" />
                      {formatDate(inquiry.created_at)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      {inquiry.customer_email}
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      {inquiry.customer_phone}
                    </div>
                    <div className="flex items-center gap-2">
                      <Home className="h-4 w-4 text-muted-foreground" />
                      {inquiry.flat_type}
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      ${parseFloat(inquiry.resale_price).toLocaleString()}
                    </div>
                  </div>
                  {inquiry.message && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        <MessageSquare className="h-4 w-4 inline mr-1" />
                        {inquiry.message}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Inquiry Detail Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Inquiry Details</DialogTitle>
              <DialogDescription>
                Received on {selectedInquiry && formatDate(selectedInquiry.created_at)}
              </DialogDescription>
            </DialogHeader>
            
            {selectedInquiry && (
              <div className="space-y-6">
                {/* Customer Information */}
                <div>
                  <h3 className="font-semibold mb-3 text-lg">Customer Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-semibold">
                          {selectedInquiry.customer_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{selectedInquiry.customer_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <a href={`mailto:${selectedInquiry.customer_email}`} className="text-primary hover:underline">
                        {selectedInquiry.customer_email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <a href={`tel:${selectedInquiry.customer_phone}`} className="text-primary hover:underline">
                        {selectedInquiry.customer_phone}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Property Information */}
                <div>
                  <h3 className="font-semibold mb-3 text-lg">Property Details</h3>
                  <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{selectedInquiry.block} {selectedInquiry.street_name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Home className="h-4 w-4" />
                      {selectedInquiry.town}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="font-semibold text-primary">
                        ${parseFloat(selectedInquiry.resale_price).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Message */}
                {selectedInquiry.message && (
                  <div>
                    <h3 className="font-semibold mb-3 text-lg">Message</h3>
                    <div className="bg-muted/50 rounded-lg p-4">
                      <p className="text-sm whitespace-pre-wrap">{selectedInquiry.message}</p>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t">
                  <Button 
                    className="flex-1"
                    onClick={() => window.location.href = `mailto:${selectedInquiry.customer_email}`}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Send Email
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => window.location.href = `tel:${selectedInquiry.customer_phone}`}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call Customer
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
