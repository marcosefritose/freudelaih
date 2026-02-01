'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CartLine } from '@/lib/commerce/types'

interface CartStore {
  lines: CartLine[]
  addProduct: (productHandle: string, quantity?: number) => void
  removeProduct: (productHandle: string) => void
  updateProductQuantity: (productHandle: string, quantity: number) => void
  setConfiguredSet: (line: CartLine) => void
  removeConfiguredSet: () => void
  clearCart: () => void
  getTotalLines: () => number
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      lines: [],

      addProduct: (productHandle: string, quantity: number = 1) => {
        set((state) => {
          const existingLine = state.lines.find(
            (line) => line.type === 'product' && line.productHandle === productHandle
          )

          if (existingLine && existingLine.type === 'product') {
            return {
              lines: state.lines.map((line) =>
                line.type === 'product' && line.productHandle === productHandle
                  ? { ...line, quantity: line.quantity + quantity }
                  : line
              ),
            }
          }

          return {
            lines: [
              ...state.lines,
              {
                type: 'product',
                productHandle,
                quantity,
              },
            ],
          }
        })
      },

      removeProduct: (productHandle: string) => {
        set((state) => ({
          lines: state.lines.filter(
            (line) => !(line.type === 'product' && line.productHandle === productHandle)
          ),
        }))
      },

      updateProductQuantity: (productHandle: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeProduct(productHandle)
          return
        }

        set((state) => ({
          lines: state.lines.map((line) =>
            line.type === 'product' && line.productHandle === productHandle
              ? { ...line, quantity }
              : line
          ),
        }))
      },

      setConfiguredSet: (line: CartLine) => {
        set((state) => ({
          lines: [...state.lines.filter((l) => l.type !== 'configured_set'), line],
        }))
      },

      removeConfiguredSet: () => {
        set((state) => ({
          lines: state.lines.filter((line) => line.type !== 'configured_set'),
        }))
      },

      clearCart: () => {
        set({ lines: [] })
      },

      getTotalLines: () => {
        return get().lines.length
      },
    }),
    {
      name: 'freudelaih-cart',
    }
  )
)
