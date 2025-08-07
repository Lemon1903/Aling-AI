"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, AlertTriangle, Clock, X, AlarmClockIcon as Snooze } from 'lucide-react'
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"

const notifications = [
  {
    id: 1,
    type: "low_stock",
    title: "Mauubos na ang Piattos mo!",
    message: "Natitira na lang 2 piraso. Mag-restock na para hindi maubusan.",
    time: "5 minuto na ang nakalipas",
    priority: "high",
    dismissed: false
  },
  {
    id: 2,
    type: "out_of_stock",
    title: "Ubos na ang Lucky Me Pancit Canton",
    message: "Walang natitira. Maraming customer ang naghahanap nito.",
    time: "15 minuto na ang nakalipas",
    priority: "urgent",
    dismissed: false
  },
  {
    id: 3,
    type: "low_stock",
    title: "Tatlong Coke na lang ang natitira",
    message: "Mabenta ang Coke lalo na sa tanghali. Mag-order na ng bago.",
    time: "30 minuto na ang nakalipas",
    priority: "medium",
    dismissed: false
  },
  {
    id: 4,
    type: "restock_reminder",
    title: "Panahon na para mag-restock ng Tide",
    message: "Malapit na maubusan. Mag-order na habang may stock pa sa supplier.",
    time: "1 oras na ang nakalipas",
    priority: "medium",
    dismissed: false
  },
  {
    id: 5,
    type: "sales_alert",
    title: "Mabenta ang Kopiko ngayong umaga!",
    message: "Nabenta na 15 piraso. Siguraduhing may sapat na stock.",
    time: "2 oras na ang nakalipas",
    priority: "low",
    dismissed: false
  }
]

export default function NotificationsPage() {
  const [alerts, setAlerts] = useState(notifications)

  const dismissAlert = (id: number) => {
    setAlerts(alerts.map(alert => 
      alert.id === id ? { ...alert, dismissed: true } : alert
    ))
  }

  const snoozeAlert = (id: number) => {
    // In a real app, this would snooze for a specific time
    console.log(`Snoozed alert ${id}`)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 border-red-300"
      case "high":
        return "bg-orange-100 border-orange-300"
      case "medium":
        return "bg-yellow-100 border-yellow-300"
      case "low":
        return "bg-blue-100 border-blue-300"
      default:
        return "bg-gray-100 border-gray-300"
    }
  }

  const getPriorityBadge = (priority: string) => {
    const variants = {
      urgent: "bg-red-500 text-white",
      high: "bg-orange-500 text-white",
      medium: "bg-yellow-500 text-white",
      low: "bg-blue-500 text-white"
    }

    const labels = {
      urgent: "Urgent",
      high: "Mataas",
      medium: "Katamtaman",
      low: "Mababa"
    }

    return (
      <Badge className={variants[priority as keyof typeof variants]}>
        {labels[priority as keyof typeof labels]}
      </Badge>
    )
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "low_stock":
      case "out_of_stock":
        return <AlertTriangle className="h-5 w-5 text-orange-500" />
      case "restock_reminder":
        return <Clock className="h-5 w-5 text-blue-500" />
      case "sales_alert":
        return <Bell className="h-5 w-5 text-green-500" />
      default:
        return <Bell className="h-5 w-5 text-gray-500" />
    }
  }

  const activeAlerts = alerts.filter(alert => !alert.dismissed)
  const urgentCount = activeAlerts.filter(alert => alert.priority === "urgent").length
  const highCount = activeAlerts.filter(alert => alert.priority === "high").length

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 md:ml-44 ml-0">
          <header className="bg-white/80 backdrop-blur-sm border-b border-orange-100 p-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div>
                <h1 className="text-2xl font-bold text-orange-800">Notifications</h1>
                <p className="text-sm text-orange-600">Mga Abiso at Paalala</p>
              </div>
            </div>
          </header>

          <main className="p-4 space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-red-100 border-red-300">
                <CardContent className="p-4 text-center">
                  <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-red-800">{urgentCount}</div>
                  <div className="text-sm text-red-600">Urgent na Abiso</div>
                </CardContent>
              </Card>
              
              <Card className="bg-orange-100 border-orange-300">
                <CardContent className="p-4 text-center">
                  <Bell className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-orange-800">{highCount}</div>
                  <div className="text-sm text-orange-600">Mataas na Priority</div>
                </CardContent>
              </Card>
              
              <Card className="bg-blue-100 border-blue-300">
                <CardContent className="p-4 text-center">
                  <Clock className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-800">{activeAlerts.length}</div>
                  <div className="text-sm text-blue-600">Kabuuang Abiso</div>
                </CardContent>
              </Card>
            </div>

            {/* Notifications List */}
            <div className="space-y-4">
              {activeAlerts.length === 0 ? (
                <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
                  <CardContent className="p-8 text-center">
                    <Bell className="h-12 w-12 text-orange-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-orange-800 mb-2">Walang Bagong Abiso</h3>
                    <p className="text-orange-600">Lahat ng notification ay na-dismiss na.</p>
                  </CardContent>
                </Card>
              ) : (
                activeAlerts.map((alert) => (
                  <Card key={alert.id} className={`${getPriorityColor(alert.priority)} hover:shadow-md transition-shadow`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 mt-1">
                          {getTypeIcon(alert.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-gray-800 truncate">{alert.title}</h3>
                            {getPriorityBadge(alert.priority)}
                          </div>
                          
                          <p className="text-gray-700 mb-2">{alert.message}</p>
                          
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Clock className="h-4 w-4" />
                            <span>{alert.time}</span>
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => snoozeAlert(alert.id)}
                            className="border-gray-300 hover:bg-gray-50"
                          >
                            <Snooze className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => dismissAlert(alert.id)}
                            className="border-gray-300 hover:bg-gray-50"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Quick Actions */}
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="text-orange-800">Mabilis na Aksyon</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start bg-orange-500 hover:bg-orange-600">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Tingnan ang Lahat ng Low Stock Items
                </Button>
                <Button variant="outline" className="w-full justify-start border-orange-200 hover:bg-orange-50">
                  <Bell className="h-4 w-4 mr-2" />
                  I-setup ang Notification Settings
                </Button>
              </CardContent>
            </Card>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
