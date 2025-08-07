"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Edit, Plus, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"

const inventoryItems = [
  { id: 1, name: "Coca-Cola 350ml", stock: 24, minStock: 10, price: 15, status: "In Stock" },
  { id: 2, name: "Lucky Me Pancit Canton", stock: 8, minStock: 15, price: 12, status: "Low Stock" },
  { id: 3, name: "Piattos", stock: 0, minStock: 5, price: 25, status: "Out of Stock" },
  { id: 4, name: "Kopiko Coffee", stock: 45, minStock: 20, price: 8, status: "In Stock" },
  { id: 5, name: "Skyflakes Crackers", stock: 12, minStock: 10, price: 18, status: "In Stock" },
  { id: 6, name: "Tide Detergent Sachet", stock: 6, minStock: 12, price: 5, status: "Low Stock" },
  { id: 7, name: "Nescafe 3-in-1", stock: 28, minStock: 15, price: 10, status: "In Stock" },
  { id: 8, name: "Spam Classic", stock: 3, minStock: 8, price: 85, status: "Low Stock" }
]

export default function InventoryPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "In Stock":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "Low Stock":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case "Out of Stock":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      "In Stock": "bg-green-100 text-green-800",
      "Low Stock": "bg-yellow-100 text-yellow-800",
      "Out of Stock": "bg-red-100 text-red-800"
    }
    
    const labels = {
      "In Stock": "May Stock",
      "Low Stock": "Mauubos Na",
      "Out of Stock": "Ubos Na"
    }

    return (
      <Badge className={variants[status as keyof typeof variants]}>
        {labels[status as keyof typeof labels]}
      </Badge>
    )
  }

  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === "all" || 
      (filterStatus === "low" && item.status === "Low Stock") ||
      (filterStatus === "out" && item.status === "Out of Stock") ||
      (filterStatus === "in" && item.status === "In Stock")
    
    return matchesSearch && matchesFilter
  })

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 md:ml-44 ml-0">
          <header className="bg-white/80 backdrop-blur-sm border-b border-orange-100 p-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div>
                <h1 className="text-2xl font-bold text-orange-800">Inventory</h1>
                <p className="text-sm text-orange-600">Mga Produkto sa Tindahan</p>
              </div>
            </div>
          </header>

          <main className="p-4 space-y-6">
            {/* Search and Filter */}
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-orange-400" />
                    <Input
                      placeholder="Hanapin ang produkto..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 border-orange-200 focus:border-orange-400"
                    />
                  </div>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-full md:w-48 border-orange-200">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Filter" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Lahat ng Items</SelectItem>
                      <SelectItem value="in">May Stock</SelectItem>
                      <SelectItem value="low">Mauubos Na</SelectItem>
                      <SelectItem value="out">Ubos Na</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Add New Item Button */}
            <Button className="w-full md:w-auto bg-orange-500 hover:bg-orange-600">
              <Plus className="h-4 w-4 mr-2" />
              Magdagdag ng Bagong Produkto
            </Button>

            {/* Inventory List */}
            <div className="grid gap-4">
              {filteredItems.map((item) => (
                <Card key={item.id} className="bg-white/70 backdrop-blur-sm border-orange-200 hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getStatusIcon(item.status)}
                          <h3 className="font-semibold text-orange-800">{item.name}</h3>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                          <div>
                            <p className="text-orange-600">Stock:</p>
                            <p className="font-semibold text-orange-800">{item.stock} pcs</p>
                          </div>
                          <div>
                            <p className="text-orange-600">Min Stock:</p>
                            <p className="font-semibold text-orange-800">{item.minStock} pcs</p>
                          </div>
                          <div>
                            <p className="text-orange-600">Presyo:</p>
                            <p className="font-semibold text-orange-800">₱{item.price}</p>
                          </div>
                          <div>
                            <p className="text-orange-600">Status:</p>
                            {getStatusBadge(item.status)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        <Button size="sm" variant="outline" className="border-orange-200 hover:bg-orange-50">
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button size="sm" className="bg-green-500 hover:bg-green-600">
                          <Plus className="h-4 w-4 mr-1" />
                          Restock
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
                <CardContent className="p-8 text-center">
                  <p className="text-orange-600">Walang nakitang produkto.</p>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
