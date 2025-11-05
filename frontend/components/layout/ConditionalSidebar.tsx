"use client"

import { usePathname } from "next/navigation"
import Sidebar from "./Sidebar"
import { useEffect } from "react"

export default function ConditionalSidebar() {
  const pathname = usePathname()
  
  // Don't show sidebar on home page or auth pages
  if (pathname === "/" || pathname?.startsWith("/auth")) {
    // Remove margin when sidebar is hidden
    useEffect(() => {
      const main = document.querySelector("main")
      if (main) {
        main.classList.remove("lg:ml-64")
      }
    }, [])
    return null
  }
  
  // Add margin when sidebar is shown
  useEffect(() => {
    const main = document.querySelector("main")
    if (main) {
      main.classList.add("lg:ml-64")
    }
  }, [pathname])
  
  return <Sidebar />
}

