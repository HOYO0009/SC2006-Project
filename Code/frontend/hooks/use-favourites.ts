"use client"

import { useState, useEffect } from "react"
import { API_BASE_URL } from "@/lib/api-config"

export function useFavourites() {
  const [favourites, setFavourites] = useState<string[]>([])
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null

  // Load favourites on mount
  useEffect(() => {
    if (token) {
      // If logged in, load from backend
      fetch(`${API_BASE_URL}/api/favourites`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          setFavourites(data.favourites || [])
        })
        .catch(() => setFavourites([]))
    } else {
      // If not logged in, load from localStorage
      const stored = localStorage.getItem("favourites")
      if (stored) {
        try {
          setFavourites(JSON.parse(stored))
        } catch {
          setFavourites([])
        }
      }
    }
  }, [token])

  // Save to localStorage whenever favourites change (for non-logged-in users)
  useEffect(() => {
    if (!token && typeof window !== "undefined") {
      localStorage.setItem("favourites", JSON.stringify(favourites))
    }
  }, [favourites, token])

  const addFavourite = async (propertyId: string) => {
    // Check if already favourited
    if (favourites.includes(propertyId)) return

    try {
      if (token) {
        // If logged in, save to backend first and wait for confirmation
        const res = await fetch(`${API_BASE_URL}/api/favourites`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ property_id: propertyId }),
        })
        if (!res.ok) {
          console.error('Failed to add favourite to backend')
          return // Don't update state if backend failed
        }
      }
      setFavourites((prev) => [...prev, propertyId])
    } catch (error) {
      console.error('Error adding favourite:', error)
    }
  }

  const removeFavourite = async (propertyId: string) => {
    try {
      if (token) {
        // If logged in, remove from backend first and wait for confirmation
        const res = await fetch(`${API_BASE_URL}/api/favourites/${propertyId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) {
          console.error('Failed to remove favourite from backend')
          return // Don't update state if backend failed
        }
      }
      setFavourites((prev) => prev.filter((fav) => fav !== propertyId))
    } catch (error) {
      console.error('Error removing favourite:', error)
    }
  }

  const toggleFavourite = (propertyId: string) => {
    if (isFavourite(propertyId)) {
      removeFavourite(propertyId)
    } else {
      addFavourite(propertyId)
    }
  }

  const isFavourite = (propertyId: string) => {
    return favourites.includes(propertyId)
  }

  const getFavourites = () => {
    return favourites
  }

  const isLoggedIn = () => {
    return !!token
  }

  return {
    favourites,
    toggleFavourite,
    isFavourite,
    getFavourites,
    addFavourite,
    removeFavourite,
    isLoggedIn,
  }
}
