"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Mic, Plus, Package, TrendingUp, AlertTriangle } from 'lucide-react'
import { Sidebar, SidebarContent, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset } from "@/components/ui/sidebar" 
import { VoiceCommandPage } from "@/pages/VoiceCommandPage"
import { processVoiceCommand } from '@/services/voice-command-api'
import { useVoiceRecording } from '@/hooks/useVoiceRecording'
import { VoiceCommandResult } from '@/components/VoiceCommandResult'
import type { AIPromptResponse } from '@/types/voice-command'

// Import the existing page components
import InventoryPage from "@/pages/inventory/page"
import NotificationsPage from "@/pages/notifications/page"
import InsightsPage from "@/pages/insights/page"
import SettingsPage from "@/pages/settings/page"

export default function HomePage() {
  const [isListening, setIsListening] = useState(false)
  const [currentRoute, setCurrentRoute] = useState(window.location.pathname)
  const [isProcessing, setIsProcessing] = useState(false)
  const [voiceResult, setVoiceResult] = useState<AIPromptResponse | null>(null)
  const [voiceError, setVoiceError] = useState<string | null>(null)
  const [recentCommands, setRecentCommands] = useState<AIPromptResponse[]>([])
  
  const { 
    startRecording, 
    stopRecording, 
    error: recordingError 
  } = useVoiceRecording()
  
  const currentDate = new Date().toLocaleDateString('fil-PH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  const handleVoiceInput = async () => {
    if (isListening) {
      // Stop recording and process
      setIsListening(false)
      setIsProcessing(true)
      setVoiceError(null)
      
      try {
        const audioBlob = await stopRecording()
        if (audioBlob) {
          const commandResult = await processVoiceCommand(audioBlob)
          setVoiceResult(commandResult)
        }
      } catch (err) {
        setVoiceError(err instanceof Error ? err.message : 'Failed to process voice command')
      } finally {
        setIsProcessing(false)
      }
    } else {
      // Start recording
      setIsListening(true)
      setVoiceError(null)
      await startRecording()
    }
  }

  const handleConfirmVoiceCommand = () => {
    if (voiceResult) {
      setRecentCommands(prev => [...prev, voiceResult])
      setVoiceResult(null)
      // Here you would typically save to your database
      console.log('Saving to database:', voiceResult)
    }
  }

  const handleCancelVoiceCommand = () => {
    setVoiceResult(null)
  }

  // Listen for navigation events from sidebar
  useEffect(() => {
    const handleNavigate = (event: CustomEvent) => {
      setCurrentRoute(event.detail.url)
    }

    const handlePopState = () => {
      setCurrentRoute(window.location.pathname)
    }

    window.addEventListener('navigate', handleNavigate as EventListener)
    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('navigate', handleNavigate as EventListener)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  // Render different content based on current route
  const renderPageContent = () => {
    switch (currentRoute) {
      case '/inventory':
        return <InventoryPage />
      case '/notifications':
        return <NotificationsPage />
      case '/insights':
        return <InsightsPage />
      case '/settings':
        return <SettingsPage />
      default: 
        return (
          <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 md:ml-44 ml-0">
            <header className="bg-white/80 backdrop-blur-sm border-b border-orange-100 p-4">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <div>
                  <h1 className="text-2xl font-bold text-orange-800">Kita-Bodega</h1>
                  <p className="text-sm text-orange-600">{currentDate}</p>
                </div>
              </div>
            </header>

            <main className="p-4 space-y-6">
              {/* Welcome Section */}
              <Card className="bg-gradient-to-r from-orange-400 to-yellow-400 text-white border-0">
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold mb-2">Maligayang umaga!</h2>
                  <p className="text-orange-100">Paano ka namin matutulungan ngayong araw?</p>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
                  <CardContent className="p-4 text-center">
                    <Package className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-orange-800">247</div>
                    <div className="text-sm text-orange-600">Kabuuang Items</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-white/70 backdrop-blur-sm border-green-200">
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-800">32</div>
                    <div className="text-sm text-green-600">Nabenta Ngayong Araw</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-white/70 backdrop-blur-sm border-red-200">
                  <CardContent className="p-4 text-center">
                    <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-red-800">8</div>
                    <div className="text-sm text-red-600">Mauubos Na</div>
                  </CardContent>
                </Card>
              </div>

              {/* Voice Input Section */}
              <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
                <CardContent className="p-6 text-center">
                  <Button
                    onClick={handleVoiceInput}
                    disabled={isProcessing}
                    size="lg"
                    className={`w-full h-16 text-lg font-semibold transition-all duration-300 ${
                      isProcessing
                        ? 'bg-gray-400 cursor-not-allowed'
                        : isListening 
                        ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                        : 'bg-orange-500 hover:bg-orange-600'
                    }`}
                  >
                    <Mic className="h-6 w-6 mr-3" />
                    {isProcessing 
                      ? 'Pinoproseso...' 
                      : isListening 
                      ? 'Nakikinig... (Click para itigil)' 
                      : 'Mag-log gamit ang boses'
                    }
                  </Button>
                  <p className="text-sm text-orange-600 mt-3">
                    Sabihin lang: "Dagdag 10 Coke" o "Nabenta 5 Lucky Me"
                  </p>
                  
                  {voiceError && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                      <p className="text-red-700 text-sm">{voiceError}</p>
                    </div>
                  )}
                  
                  {recordingError && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                      <p className="text-red-700 text-sm">Recording Error: {recordingError}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Voice Command Result Modal */}
              {voiceResult && (
                <div className="fixed inset-0 h-full bg-black/30 bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <VoiceCommandResult
                    result={voiceResult}
                    onConfirm={handleConfirmVoiceCommand}
                    onCancel={handleCancelVoiceCommand}
                  />
                </div>
              )}

              {/* Manual Logging */}
              {/* <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
                <CardHeader>
                  <CardTitle className="text-orange-800 flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Manual na Pag-log
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start border-orange-200 hover:bg-orange-50">
                    <Plus className="h-4 w-4 mr-2" />
                    Magdagdag ng Bagong Item
                  </Button>
                  <Button variant="outline" className="w-full justify-start border-green-200 hover:bg-green-50">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    I-log ang Benta
                  </Button>
                  <Button variant="outline" className="w-full justify-start border-blue-200 hover:bg-blue-50">
                    <Package className="h-4 w-4 mr-2" />
                    Mag-restock
                  </Button>
                </CardContent>
              </Card> */}

              {/* Recent Activity */}
              <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
                <CardHeader>
                  <CardTitle className="text-orange-800">Kamakailang Aktibidad</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentCommands.length > 0 ? (
                    recentCommands.slice(-3).reverse().map((command, index) => (
                      <div key={index} className={`flex items-center justify-between p-3 rounded-lg ${
                        command.operation.toLowerCase() === 'add' 
                          ? 'bg-blue-50' 
                          : 'bg-green-50'
                      }`}>
                        <div>
                          <p className={`font-medium ${
                            command.operation.toLowerCase() === 'add' 
                              ? 'text-blue-800' 
                              : 'text-green-800'
                          }`}>
                            {/* {command.operation.toLowerCase() === 'add' ? 'Nag-restock: ' : 'Nabenta: '} */}
                            {command.items.map((item, itemIndex) => (
                              <span key={itemIndex}>
                                {item.name} - ₱{item.price}
                                {itemIndex < command.items.length - 1 ? ', ' : ''}
                              </span>
                            ))}
                          </p>
                          <p className={`text-sm ${
                            command.operation.toLowerCase() === 'add' 
                              ? 'text-blue-600' 
                              : 'text-green-600'
                          }`}>
                            "{command.transcribedText || 'No transcription available'}"
                          </p>
                        </div>
                        <Badge className={`space-x-2 ${
                          command.operation.toLowerCase() === 'add' 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {command.items.map((item, itemIndex) => (
                            <span key={itemIndex}>
                                {command.operation.toLowerCase() === 'add' ? `Restock - ${item.quantity}x` : `Sold - ${item.quantity}x`} 
                              </span>
                          ))}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div>
                          <p className="font-medium text-green-800">Nabenta: 3x Coke</p>
                          <p className="text-sm text-green-600">2 minuto na ang nakalipas</p>
                        </div>
                        <Badge className="bg-green-100 text-green-800">+₱45</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <div>
                          <p className="font-medium text-blue-800">Nag-restock: Lucky Me</p>
                          <p className="text-sm text-blue-600">15 minuto na ang nakalipas</p>
                        </div>
                        <Badge className="bg-blue-100 text-blue-800">+20 pcs</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                        <div>
                          <p className="font-medium text-orange-800">Bagong item: Piattos</p>
                          <p className="text-sm text-orange-600">1 oras na ang nakalipas</p>
                        </div>
                        <Badge className="bg-orange-100 text-orange-800">Bago</Badge>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </main>
          </div>
        )
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {renderPageContent()}
      </SidebarInset>
      {/* <VoiceCommandPage /> */}
    </SidebarProvider>
  )
}
