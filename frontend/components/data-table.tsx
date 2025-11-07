'use client'

import { useQuery } from '@tanstack/react-query'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useRef } from 'react'
import { useRouter } from 'next/navigation'
import { api, type Item } from '@/lib/api'
import { useTableStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Loader2, ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function DataTable() {
  const router = useRouter()
  const parentRef = useRef<HTMLDivElement>(null)
  const {
    page,
    pageSize,
    sortBy,
    sortOrder,
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    setPage,
    setSortBy,
    setSortOrder,
  } = useTableStore()

  const { data, isLoading, error } = useQuery({
    queryKey: ['items', page, pageSize, sortBy, sortOrder, search, category, brand, minPrice, maxPrice],
    queryFn: () =>
      api.getItems({
        page,
        page_size: pageSize,
        sort_by: sortBy,
        sort_order: sortOrder,
        search: search || undefined,
        category: category || undefined,
        brand: brand || undefined,
        min_price: minPrice || undefined,
        max_price: maxPrice || undefined,
      }),
    placeholderData: (previousData) => previousData,
  })

  const items = data?.items || []
  const total = data?.total || 0
  const totalPages = data?.total_pages || 1

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 60,
    overscan: 10,
  })

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('asc')
    }
  }

  const SortIcon = ({ column }: { column: string }) => {
    if (sortBy !== column) {
      return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="ml-2 h-4 w-4" />
    ) : (
      <ArrowDown className="ml-2 h-4 w-4" />
    )
  }

  if (error) {
    return (
      <Card className="p-8 text-center">
        <p className="text-destructive">Error loading data. Please try again.</p>
      </Card>
    )
  }

  return (
    <Card>
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-muted-foreground">
              Showing {items.length > 0 ? (page - 1) * pageSize + 1 : 0} to{' '}
              {Math.min(page * pageSize, total)} of {total.toLocaleString()} items
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1 || isLoading}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center px-4 text-sm">
              Page {page} of {totalPages}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages || isLoading}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 text-sm font-medium text-muted-foreground border-b pb-2">
          <div className="col-span-1">
            <button
              onClick={() => handleSort('id')}
              className="flex items-center hover:text-foreground transition-colors"
            >
              ID
              <SortIcon column="id" />
            </button>
          </div>
          <div className="col-span-3">
            <button
              onClick={() => handleSort('name')}
              className="flex items-center hover:text-foreground transition-colors"
            >
              Name
              <SortIcon column="name" />
            </button>
          </div>
          <div className="col-span-2">
            <button
              onClick={() => handleSort('category')}
              className="flex items-center hover:text-foreground transition-colors"
            >
              Category
              <SortIcon column="category" />
            </button>
          </div>
          <div className="col-span-2">
            <button
              onClick={() => handleSort('brand')}
              className="flex items-center hover:text-foreground transition-colors"
            >
              Brand
              <SortIcon column="brand" />
            </button>
          </div>
          <div className="col-span-2">
            <button
              onClick={() => handleSort('price')}
              className="flex items-center hover:text-foreground transition-colors"
            >
              Price
              <SortIcon column="price" />
            </button>
          </div>
          <div className="col-span-2">
            <button
              onClick={() => handleSort('stock')}
              className="flex items-center hover:text-foreground transition-colors"
            >
              Stock
              <SortIcon column="stock" />
            </button>
          </div>
        </div>
      </div>

      {/* Virtual Scrolling Table Body */}
      <div
        ref={parentRef}
        className="h-[600px] overflow-auto"
        style={{
          contain: 'strict',
        }}
      >
        {isLoading && items.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const item = items[virtualItem.index]
              return (
                <div
                  key={virtualItem.key}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                  }}
                  className={cn(
                    'grid grid-cols-12 gap-4 px-4 py-3 border-b hover:bg-accent/50 cursor-pointer transition-colors',
                    virtualItem.index % 2 === 0 ? 'bg-background' : 'bg-muted/20'
                  )}
                  onClick={() => router.push(`/item/${item.id}`)}
                >
                  <div className="col-span-1 text-sm">{item.id}</div>
                  <div className="col-span-3 text-sm font-medium truncate" title={item.name}>
                    {item.name}
                  </div>
                  <div className="col-span-2 text-sm text-muted-foreground truncate">
                    {item.category}
                  </div>
                  <div className="col-span-2 text-sm text-muted-foreground truncate">
                    {item.brand || 'N/A'}
                  </div>
                  <div className="col-span-2 text-sm font-semibold">
                    ${item.price.toFixed(2)}
                  </div>
                  <div className="col-span-2 text-sm">{item.stock}</div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Card>
  )
}

