"use client"

import { usePathname } from "next/navigation"
import Sidebar from "./Sidebar"
import { useEffect } from "react"

export default function ConditionalSidebar() {
  const pathname = usePathname()
  
  useEffect(() => {
    const main = document.querySelector("main")
    if (!main) return
    
    // Don't show sidebar on home page or auth pages
    if (pathname === "/" || pathname?.startsWith("/auth")) {
      main.classList.remove("lg:ml-64")
    } else {
      main.classList.add("lg:ml-64")
    }
  }, [pathname])
  
  // Don't show sidebar on home page or auth pages
  if (pathname === "/" || pathname?.startsWith("/auth")) {
    return null
  }
  
  return <Sidebar />
}

