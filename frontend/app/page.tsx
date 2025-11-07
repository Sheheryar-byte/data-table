'use client'

import { DataTable } from '@/components/data-table'
import { Filters } from '@/components/filters'

export default function Home() {
  return (
    <main className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">High-Performance Data Table</h1>
        <p className="text-muted-foreground">
          Efficiently browse through 100,000+ records with instant search, filtering, and sorting
        </p>
      </div>
      <Filters />
      <DataTable />
    </main>
  )
}

