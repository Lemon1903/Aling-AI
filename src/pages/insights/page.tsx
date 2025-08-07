"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { TrendingUp, TrendingDown, Lightbulb, Target, ShoppingCart, Star } from 'lucide-react'
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"

const salesData = [
  { name: "Coke", sales: 45, revenue: 675 },
  { name: "Lucky Me", sales: 32, revenue: 384 },
  { name: "Kopiko", sales: 28, revenue: 224 },
  { name: "Piattos", sales: 15, revenue: 375 },
  { name: "Skyflakes", sales: 12, revenue: 216 },
  { name: "Nescafe", sales: 18, revenue: 180 },
]

const aiSuggestions = [
  {
    id: 1,
    type: "bundle",
    title: "Bundle Suggestion",
    description: "I-bundle ang 3 sachets ng shampoo kasama ng soap",
    impact: "Mataas",
    reason: "Maraming customer ang bumibili ng dalawang ito nang sabay-sabay"
  },
  {
    id: 2,
    type: "discount",
    title: "Discount Strategy",
    description: "Mag-discount ng ₱2 sa canned tuna",
    impact: "Katamtaman",
    reason: "Mabagal ang benta ng canned goods ngayong linggo"
  },
  {
    id: 3,
    type: "restock",
    title: "Restock Priority",
    description: "Mag-order ng mas maraming Coke para sa weekend",
    impact: "Mataas",
    reason: "Weekend rush ay malapit na, at Coke ang pinaka-mabenta"
  },
  {
    id: 4,
    type: "promotion",
    title: "Cross-sell Opportunity",
    description: "I-promote ang crackers kapag may bumili ng soft drinks",
    impact: "Mababa",
    reason: "Magandang combination para sa customers"
  }
]

const marketingTips = [
  {
    id: 1,
    title: "Lagay sa harap ang mabentang produkto",
    description: "Ilagay ang Coke at Lucky Me sa pinaka-visible na parte ng tindahan",
    category: "Display"
  },
  {
    id: 2,
    title: "Gumawa ng combo meals",
    description: "Mag-offer ng 'Merienda Combo' - 1 Lucky Me + 1 Coke = ₱25",
    category: "Bundling"
  },
  {
    id: 3,
    title: "Limited time offers",
    description: "Mag-announce ng 'Buy 2 Take 1' sa mabagal na produkto",
    category: "Promotion"
  },
  {
    id: 4,
    title: "Customer loyalty program",
    description: "Mag-stamp card - 10 stamps = 1 free item",
    category: "Loyalty"
  }
]

export default function InsightsPage() {
  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "Mataas":
        return "bg-green-100 text-green-800"
      case "Katamtaman":
        return "bg-yellow-100 text-yellow-800"
      case "Mababa":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case "bundle":
        return <ShoppingCart className="h-5 w-5 text-blue-500" />
      case "discount":
        return <TrendingDown className="h-5 w-5 text-red-500" />
      case "restock":
        return <TrendingUp className="h-5 w-5 text-green-500" />
      case "promotion":
        return <Star className="h-5 w-5 text-yellow-500" />
      default:
        return <Lightbulb className="h-5 w-5 text-orange-500" />
    }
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
                <h1 className="text-2xl font-bold text-orange-800">AI Insights</h1>
                <p className="text-sm text-orange-600">Mga Payo at Analytics</p>
              </div>
            </div>
          </header>

          <main className="p-4 space-y-6">
            {/* Sales Chart */}
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="text-orange-800 flex items-center gap-2">
                  <BarChart className="h-5 w-5" />
                  Pinaka-mabentang Produkto (Ngayong Linggo)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value, name) => [
                          name === 'sales' ? `${value} pcs` : `₱${value}`,
                          name === 'sales' ? 'Nabenta' : 'Kita'
                        ]}
                      />
                      <Bar dataKey="sales" fill="#f97316" name="sales" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Top and Bottom Performers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="bg-green-50 border-green-200">
                <CardHeader>
                  <CardTitle className="text-green-800 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Top Performers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {salesData.slice(0, 3).map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </div>
                        <span className="font-medium text-green-800">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-800">{item.sales} pcs</p>
                        <p className="text-sm text-green-600">₱{item.revenue}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="bg-red-50 border-red-200">
                <CardHeader>
                  <CardTitle className="text-red-800 flex items-center gap-2">
                    <TrendingDown className="h-5 w-5" />
                    Mabagal na Benta
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {salesData.slice(-3).reverse().map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </div>
                        <span className="font-medium text-red-800">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-red-800">{item.sales} pcs</p>
                        <p className="text-sm text-red-600">₱{item.revenue}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* AI Suggestions */}
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="text-orange-800 flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  Mga Payo ng AI
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {aiSuggestions.map((suggestion) => (
                  <div key={suggestion.id} className="p-4 bg-white rounded-lg border border-orange-100 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 mt-1">
                        {getSuggestionIcon(suggestion.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-orange-800">{suggestion.title}</h3>
                          <Badge className={getImpactColor(suggestion.impact)}>
                            {suggestion.impact} Impact
                          </Badge>
                        </div>
                        <p className="text-gray-700 mb-2">{suggestion.description}</p>
                        <p className="text-sm text-gray-600 italic">{suggestion.reason}</p>
                      </div>
                      <Button size="sm" className="bg-orange-500 hover:bg-orange-600">
                        Gawin
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Smart Marketing Coach */}
            <Card className="bg-gradient-to-r from-purple-100 to-pink-100 border-purple-200">
              <CardHeader>
                <CardTitle className="text-purple-800 flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Smart Marketing Coach
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {marketingTips.map((tip) => (
                  <div key={tip.id} className="p-4 bg-white rounded-lg border border-purple-100">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-purple-800">{tip.title}</h3>
                          <Badge className="bg-purple-100 text-purple-800">{tip.category}</Badge>
                        </div>
                        <p className="text-gray-700">{tip.description}</p>
                      </div>
                      <Button size="sm" variant="outline" className="border-purple-200 hover:bg-purple-50 ml-4">
                        Subukan
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quick Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4 text-center">
                  <TrendingUp className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-800">₱1,254</div>
                  <div className="text-sm text-blue-600">Kita Ngayong Araw</div>
                </CardContent>
              </Card>
              
              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-4 text-center">
                  <ShoppingCart className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-green-800">87</div>
                  <div className="text-sm text-green-600">Items na Nabenta</div>
                </CardContent>
              </Card>
              
              <Card className="bg-yellow-50 border-yellow-200">
                <CardContent className="p-4 text-center">
                  <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-yellow-800">4.2</div>
                  <div className="text-sm text-yellow-600">AI Confidence Score</div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
