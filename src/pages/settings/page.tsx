"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Settings, Globe, Bell, Download, User, Store, Smartphone } from 'lucide-react'
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"

export default function SettingsPage() {
  const [language, setLanguage] = useState("filipino")
  const [lowStockAlerts, setLowStockAlerts] = useState(true)
  const [salesAlerts, setSalesAlerts] = useState(true)
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [storeName, setStoreName] = useState("Tindahan ni Maria")
  const [ownerName, setOwnerName] = useState("Maria Santos")

  const handleExportData = () => {
    // In a real app, this would export the data
    console.log("Exporting inventory data...")
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 md:ml-44 ml-0">
          <header className="bg-white/80 backdrop-blur-sm border-b border-orange-100 p-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div>
                <h1 className="text-2xl font-bold text-orange-800">Settings</h1>
                <p className="text-sm text-orange-600">Mga Setting at Preferences</p>
              </div>
            </div>
          </header>

          <main className="p-4 space-y-6">
            {/* Store Information */}
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="text-orange-800 flex items-center gap-2">
                  <Store className="h-5 w-5" />
                  Impormasyon ng Tindahan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="store-name">Pangalan ng Tindahan</Label>
                  <Input
                    id="store-name"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="border-orange-200 focus:border-orange-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="owner-name">Pangalan ng May-ari</Label>
                  <Input
                    id="owner-name"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="border-orange-200 focus:border-orange-400"
                  />
                </div>
                <Button className="bg-orange-500 hover:bg-orange-600">
                  I-save ang mga Pagbabago
                </Button>
              </CardContent>
            </Card>

            {/* Language Settings */}
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="text-orange-800 flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Wika / Language
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Piliin ang Wika</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger className="border-orange-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="filipino">Filipino</SelectItem>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="taglish">Taglish (Mixed)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-sm text-orange-600">
                  Ang pagbabago ng wika ay mag-aapply sa buong app.
                </p>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="text-orange-800 flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Mga Notification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Low Stock Alerts</Label>
                    <p className="text-sm text-orange-600">
                      Mag-notify kapag mauubos na ang produkto
                    </p>
                  </div>
                  <Switch
                    checked={lowStockAlerts}
                    onCheckedChange={setLowStockAlerts}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Sales Alerts</Label>
                    <p className="text-sm text-orange-600">
                      Mag-notify ng mga sales updates at insights
                    </p>
                  </div>
                  <Switch
                    checked={salesAlerts}
                    onCheckedChange={setSalesAlerts}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Voice Input</Label>
                    <p className="text-sm text-orange-600">
                      I-enable ang voice commands para sa inventory
                    </p>
                  </div>
                  <Switch
                    checked={voiceEnabled}
                    onCheckedChange={setVoiceEnabled}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Data Management */}
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="text-orange-800 flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Data Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>I-export ang Inventory Data</Label>
                  <p className="text-sm text-orange-600">
                    I-download ang lahat ng inventory data bilang Excel file
                  </p>
                </div>
                <Button 
                  onClick={handleExportData}
                  variant="outline" 
                  className="border-orange-200 hover:bg-orange-50"
                >
                  <Download className="h-4 w-4 mr-2" />
                  I-export ang Data
                </Button>
              </CardContent>
            </Card>

            {/* App Information */}
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="text-orange-800 flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  Tungkol sa App
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-orange-600">Version:</p>
                    <p className="font-semibold text-orange-800">1.0.0</p>
                  </div>
                  <div>
                    <p className="text-orange-600">Last Updated:</p>
                    <p className="font-semibold text-orange-800">Dec 2024</p>
                  </div>
                  <div>
                    <p className="text-orange-600">Developer:</p>
                    <p className="font-semibold text-orange-800">Kita-Bodega Team</p>
                  </div>
                  <div>
                    <p className="text-orange-600">Support:</p>
                    <p className="font-semibold text-orange-800">help@kita-bodega.com</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Actions */}
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="text-orange-800 flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Account Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button variant="outline" className="border-blue-200 hover:bg-blue-50">
                    Backup Data sa Cloud
                  </Button>
                  <Button variant="outline" className="border-green-200 hover:bg-green-50">
                    Restore Data
                  </Button>
                  <Button variant="outline" className="border-yellow-200 hover:bg-yellow-50">
                    Reset Settings
                  </Button>
                  <Button variant="outline" className="border-red-200 hover:bg-red-50 text-red-600">
                    Clear All Data
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Help & Support */}
            <Card className="bg-gradient-to-r from-blue-100 to-purple-100 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-800">Tulong at Suporta</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-blue-700">
                  May mga tanong? Nandito kami para tumulong!
                </p>
                <div className="flex flex-col md:flex-row gap-3">
                  <Button className="bg-blue-500 hover:bg-blue-600">
                    Contact Support
                  </Button>
                  <Button variant="outline" className="border-blue-200 hover:bg-blue-50">
                    View Tutorial
                  </Button>
                  <Button variant="outline" className="border-blue-200 hover:bg-blue-50">
                    FAQ
                  </Button>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
