"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { 
  LayoutDashboard, 
  FileText, 
  TestTube, 
  LogOut,
  Menu,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { cn } from "@/lib/utils"

// Simple Avatar components
const Avatar = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("rounded-full overflow-hidden", className)}>{children}</div>
)
const AvatarImage = ({ src, alt }: { src?: string; alt?: string }) => {
  if (!src) return null
  return <img src={src} alt={alt} className="rounded-full w-full h-full object-cover" />
}
const AvatarFallback = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center justify-center w-full h-full bg-muted text-muted-foreground rounded-full text-xs font-medium">
    {children}
  </div>
)

export default function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/prompts", label: "Prompts", icon: FileText },
    { href: "/tests", label: "Test Runs", icon: TestTube },
  ]

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-full w-64 bg-card border-r z-40 transition-transform duration-300",
          "lg:translate-x-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b">
            <Link href="/" className="text-2xl font-bold">
              PromptForge
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
              return (
                <Link key={item.href} href={item.href} onClick={() => setIsMobileOpen(false)}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-3",
                      isActive && "bg-primary text-primary-foreground"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </nav>

          {/* User section */}
          <div className="p-4 border-t">
                 {session ? (
                     <div className="flex items-center gap-3 mb-3">
                       <Avatar className="h-10 w-10">
                         <AvatarImage
                           src={session.user?.image || undefined}
                           alt={session.user?.name || "User"}
                         />
                         <AvatarFallback>
                           {session.user?.name
                             ? session.user.name
                                 .split(" ")
                                 .map((n) => n[0])
                                 .join("")
                                 .toUpperCase()
                                 .slice(0, 2)
                             : session.user?.email
                             ? session.user.email[0].toUpperCase()
                             : "PF"}
                         </AvatarFallback>
                       </Avatar>
                       <div className="flex-1 min-w-0">
                         <p className="text-sm font-medium truncate">
                           {session.user?.name || session.user?.email || "User"}
                         </p>
                         <p className="text-xs text-muted-foreground truncate">
                           {session.user?.email || "No email"}
                         </p>
                       </div>
                     </div>
                   ) : (
              <Link href="/api/auth/signin">
                <Button variant="outline" className="w-full">
                  Sign In
                </Button>
              </Link>
            )}
            {session && (
              <Button
                variant="ghost"
                className="w-full justify-start gap-3"
                onClick={() => signOut()}
              >
                <LogOut className="h-5 w-5" />
                Log out
              </Button>
            )}
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  )
}
