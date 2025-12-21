"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Mail, Phone, User, MessageSquare, CheckCircle2 } from "lucide-react"
import { API_BASE_URL } from "@/lib/api-config"

interface ContactAgentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  propertyAddress: string
  propertyId: string
  agentId: number
}

export function ContactAgentDialog({ open, onOpenChange, propertyAddress, propertyId, agentId }: ContactAgentDialogProps) {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [message, setMessage] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Pre-fill user data from localStorage when dialog opens
  useEffect(() => {
    if (open) {
      const userData = localStorage.getItem("user")
      if (userData) {
        try {
          const user = JSON.parse(userData)
          console.log("User data from localStorage:", user)
          setFullName(user.name || "")
          setEmail(user.email || "")
          
          // If phone_number is missing from localStorage, fetch fresh user data
          if (!user.phone_number && user.id) {
            fetch(`${API_BASE_URL}/api/users/${user.id}`)
              .then(res => res.json())
              .then(data => {
                if (data.phone_number) {
                  setPhone(data.phone_number)
                  // Update localStorage with complete user data
                  const updatedUser = { ...user, phone_number: data.phone_number }
                  localStorage.setItem("user", JSON.stringify(updatedUser))
                }
              })
              .catch(err => console.error("Failed to fetch user data:", err))
          } else {
            setPhone(user.phone_number || "")
          }
          
          console.log("Phone number set to:", user.phone_number)
        } catch (e) {
          console.error("Failed to parse user data", e)
        }
      }
      setSubmitted(false)
      setMessage("")
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Simple validation
    if (!fullName.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      alert("Please fill in all fields")
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/inquiries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agentId,
          propertyId: parseInt(propertyId),
          customerName: fullName,
          customerEmail: email,
          customerPhone: phone,
          message: message
        })
      })

      if (!response.ok) {
        throw new Error('Failed to submit inquiry')
      }

      setSubmitted(true)
      
      // Reset form after 3 seconds and close dialog
      setTimeout(() => {
        onOpenChange(false)
        setSubmitted(false)
        setMessage("")
      }, 3000)
    } catch (error) {
      console.error('Error submitting inquiry:', error)
      alert('Failed to send inquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] z-[9999]">
        {!submitted ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Contact Agent</DialogTitle>
              <DialogDescription className="text-base">
                Send an inquiry about <span className="font-semibold">{propertyAddress}</span>
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName" className="flex items-center gap-2 text-sm font-medium">
                  <User className="h-4 w-4" />
                  Full Name
                </Label>
                <Input
                  id="fullName"
                  value={fullName}
                  placeholder="Your full name"
                  required
                  disabled
                  className="w-full bg-muted cursor-not-allowed"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2 text-sm font-medium">
                  <Mail className="h-4 w-4" />
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  placeholder="your.email@example.com"
                  required
                  disabled
                  className="w-full bg-muted cursor-not-allowed"
                />
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2 text-sm font-medium">
                  <Phone className="h-4 w-4" />
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  placeholder="+65 1234 5678"
                  required
                  disabled
                  className="w-full bg-muted cursor-not-allowed"
                />
              </div>

              {/* Message */}
              <div className="space-y-2">
                <Label htmlFor="message" className="flex items-center gap-2 text-sm font-medium">
                  <MessageSquare className="h-4 w-4" />
                  Message <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="I'm interested in viewing this property. Please contact me to arrange a viewing..."
                  required
                  rows={5}
                  className="w-full resize-none"
                />
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className="flex-1"
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={submitting}
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <div className="rounded-full bg-green-100 p-3">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </div>
            <DialogTitle className="text-2xl font-bold text-center">Message Sent!</DialogTitle>
            <DialogDescription className="text-center text-base">
              The agent will contact you shortly.
            </DialogDescription>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
