"use client"

import { Home, Package, Bell, BarChart3, Settings, Store } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import Link from "next/link"

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
    label: "Pangunahing Pahina"
  },
  {
    title: "Inventory",
    url: "/inventory",
    icon: Package,
    label: "Mga Produkto"
  },
  {
    title: "Notifications",
    url: "/notifications",
    icon: Bell,
    label: "Mga Abiso"
  },
  {
    title: "AI Insights",
    url: "/insights",
    icon: BarChart3,
    label: "Mga Payo"
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
    label: "Mga Setting"
  }
]

export function AppSidebar() {
  return (
    <Sidebar className="bg-gradient-to-b from-orange-100 to-yellow-100 border-r-orange-200">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="bg-orange-500 p-2 rounded-lg">
            <Store className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-orange-800">Kita-Bodega</h2>
            <p className="text-xs text-orange-600">Smart Inventory</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-orange-700">Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="hover:bg-orange-200/50">
                    <Link href={item.url} className="flex items-center gap-3">
                      <item.icon className="h-5 w-5 text-orange-600" />
                      <div>
                        <span className="font-medium text-orange-800">{item.title}</span>
                        <p className="text-xs text-orange-600">{item.label}</p>
                      </div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
