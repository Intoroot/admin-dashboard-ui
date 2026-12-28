import { useState } from 'react'

/**
 * Keeps a list in memory. Replace the insides with calls to your API and the
 * screens stay the same. Changes are lost when the page reloads.
 */
export function useList<Item extends { id: string }>(initial: Item[]) {
  const [items, setItems] = useState(initial)

  return {
    items,
    /** Replaces the item with the same id, or adds it at the top. */
    save: (item: Item) =>
      setItems((list) => (list.some(({ id }) => id === item.id) ? list.map((old) => (old.id === item.id ? item : old)) : [item, ...list])),
    /** Returns a function that puts the item back where it was. */
    remove: (id: string) => {
      const index = items.findIndex((item) => item.id === id)
      const item = items[index]
      setItems((list) => list.filter((other) => other.id !== id))
      return () => setItems((list) => (list.some((other) => other.id === id) ? list : list.toSpliced(index, 0, item)))
    },
  }
}
