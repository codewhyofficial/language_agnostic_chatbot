import { useState, useEffect } from 'react'
import { api } from './api'

function ItemManager() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [newItem, setNewItem] = useState({ name: '', description: '' })

  // Fetch items on component mount
  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.getItems()
      setItems(data)
    } catch (err) {
      setError('Failed to fetch items: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateItem = async (e) => {
    e.preventDefault()
    if (!newItem.name.trim()) return

    try {
      setError(null)
      const createdItem = await api.createItem(newItem)
      setItems(prev => [...prev, createdItem])
      setNewItem({ name: '', description: '' })
    } catch (err) {
      setError('Failed to create item: ' + err.message)
    }
  }

  const handleDeleteItem = async (id) => {
    try {
      setError(null)
      await api.deleteItem(id)
      setItems(prev => prev.filter(item => item.id !== id))
    } catch (err) {
      setError('Failed to delete item: ' + err.message)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-2 text-gray-600">Loading...</span>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Item Manager</h2>
      <p className="text-gray-600 mb-8">Full-stack demo: React frontend ↔ FastAPI backend</p>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Create Item Form */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Add New Item</h3>
        <form onSubmit={handleCreateItem} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name
            </label>
            <input
              type="text"
              value={newItem.name}
              onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter item name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={newItem.description}
              onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter item description"
              rows="3"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-md transition-colors duration-200"
          >
            Add Item
          </button>
        </form>
      </div>

      {/* Items List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-800">Items ({items.length})</h3>
        </div>
        
        {items.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No items yet. Create your first item above!
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {items.map((item) => (
              <div key={item.id} className="p-6 flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="text-lg font-medium text-gray-900 mb-2">
                    {item.name}
                  </h4>
                  {item.description && (
                    <p className="text-gray-600">{item.description}</p>
                  )}
                  <p className="text-sm text-gray-400 mt-2">ID: {item.id}</p>
                </div>
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  className="ml-4 bg-red-500 hover:bg-red-600 text-white font-semibold py-1 px-3 rounded text-sm transition-colors duration-200"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ItemManager
