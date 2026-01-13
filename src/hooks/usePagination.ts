import { useState, useMemo } from 'react'

interface UsePaginationProps<T> {
  items: T[]
  initialItemsPerPage?: number
}

export function usePagination<T>({ items, initialItemsPerPage = 25 }: UsePaginationProps<T>) {
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(initialItemsPerPage)

  // Ensure itemsPerPage is always a valid number
  const validItemsPerPage = Math.max(1, itemsPerPage || 25)
  
  // Calculate total pages, ensuring we never get NaN
  const totalPages = Math.max(1, Math.ceil((items?.length || 0) / validItemsPerPage))

  const paginatedItems = useMemo(() => {
    if (!items || items.length === 0) return []
    const startIndex = (currentPage - 1) * validItemsPerPage
    const endIndex = startIndex + validItemsPerPage
    return items.slice(startIndex, endIndex)
  }, [items, currentPage, validItemsPerPage])

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage)
    // Reset to page 1 when changing items per page
    setCurrentPage(1)
  }

  // Reset to page 1 when items array changes significantly
  const resetPagination = () => {
    setCurrentPage(1)
  }

  return {
    currentPage,
    totalPages,
    itemsPerPage: validItemsPerPage,
    paginatedItems,
    totalItems: items?.length || 0,
    handlePageChange,
    handleItemsPerPageChange,
    resetPagination
  }
}