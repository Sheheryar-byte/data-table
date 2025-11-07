'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { api } from '@/lib/api'
import { useTableStore } from '@/lib/store'
import { useDebounce } from '@/hooks/useDebounce'

export function Filters() {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    setSearch,
    setCategory,
    setBrand,
    setMinPrice,
    setMaxPrice,
  } = useTableStore()

  const [searchInput, setSearchInput] = React.useState(search)
  const debouncedSearch = useDebounce(searchInput, 300)

  React.useEffect(() => {
    setSearch(debouncedSearch)
  }, [debouncedSearch, setSearch])

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: api.getCategories,
    staleTime: Infinity,
  })

  const { data: brands } = useQuery({
    queryKey: ['brands'],
    queryFn: api.getBrands,
    staleTime: Infinity,
  })

  return (
    <div className="mb-6 space-y-4 p-4 border rounded-lg bg-card">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="space-y-2">
          <Label htmlFor="search">Search</Label>
          <Input
            id="search"
            placeholder="Search items..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category || 'all'} onValueChange={(value) => setCategory(value === 'all' ? null : value)}>
            <SelectTrigger id="category">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories?.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="brand">Brand</Label>
          <Select value={brand || 'all'} onValueChange={(value) => setBrand(value === 'all' ? null : value)}>
            <SelectTrigger id="brand">
              <SelectValue placeholder="All brands" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All brands</SelectItem>
              {brands?.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="min-price">Min Price</Label>
          <Input
            id="min-price"
            type="number"
            placeholder="Min"
            value={minPrice || ''}
            onChange={(e) => setMinPrice(e.target.value ? parseFloat(e.target.value) : null)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="max-price">Max Price</Label>
          <Input
            id="max-price"
            type="number"
            placeholder="Max"
            value={maxPrice || ''}
            onChange={(e) => setMaxPrice(e.target.value ? parseFloat(e.target.value) : null)}
          />
        </div>
      </div>

      {(search || category || brand || minPrice || maxPrice) && (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSearchInput('')
              setSearch('')
              setCategory(null)
              setBrand(null)
              setMinPrice(null)
              setMaxPrice(null)
            }}
            className="text-sm text-primary hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}

