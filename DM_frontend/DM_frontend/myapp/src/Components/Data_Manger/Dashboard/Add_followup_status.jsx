import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import { IoClose } from 'react-icons/io5'
import { FaTrash } from 'react-icons/fa'

export default function Add_followup_status({ onClose }) {
  const [followupStatus, setFollowupStatus] = useState([])
  const [formData, setFormData] = useState({ status: '' })
  const [loading, setLoading] = useState(false)

  // ✅ Fetch existing status
  useEffect(() => {
    const fetchFUS = async () => {
      try {
        const res = await axios.get(`${config.baseurl}get_followup_status/`)
        if (res.status === 200) {
          setFollowupStatus(res.data.data) // ✅ use .data
        } else {
          toast.error('Failed to fetch follow up status')
        }
      } catch (error) {
        console.error('Failed to fetch error:', error)
        toast.error('Failed to fetch data')
      }
    }
    fetchFUS()
  }, [])

  console.log('follow up status', followupStatus)

  // ✅ Handle form input
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // ✅ Submit new status
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.status) {
        toast.error('Please fill the field')
        return
    }

    try {
        setLoading(true)
        const data = new FormData()
        data.append('status', formData.status)

        const res = await axios.post(`${config.baseurl}/`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        })

        toast.success('Status added successfully!')

        setFollowupStatus((prev) => [...prev, res.data]
        )

        setFormData({ status: '' })
    } catch (error) {
        console.error('Failed to save status:', error)
        toast.error('Something went wrong')
    } finally {
        setLoading(false)
    }
    }

  // ✅ Delete status
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${config.baseurl}delete_followup_status/${id}`)
      toast.success('Status deleted successfully!')
      setFollowupStatus((prev) => prev.filter((item) => item.id !== id))
    } catch (error) {
      console.error('Failed to delete:', error)
      toast.error('Failed to delete status')
    }
  }

  return (
    <div className='fixed inset-0 bg-black/60 flex justify-center items-center p-4 overflow-y-auto'>
      <div className='bg-[#191c24] text-white rounded-2xl p-6 w-full max-w-2xl m-auto'>
        <form className='bg-[#191c24] rounded-xl max-w-2xl w-full m-auto'>
          <div className='flex justify-between items-center mb-15'>
            <h2 className='text-xl font-bold'>Follow Up Stauts Update</h2>
            <button
              onClick={onClose}
              type="button"
              className="text-red-500 hover:text-red-600 p-1 rounded-full"
            >
              <IoClose size={24} />
            </button>
          </div>

          <div>
            <label className='block text-sm font-medium mb-2'>Type your follow up status</label>
            <input
              type="text"
              name="status"
              value={formData.status}
              onChange={handleChange}
              placeholder='Enter follow-up status'
              className='w-full p-2 rounded-lg bg-gray-800 border border-gray-700 mb-2'
            />
          </div>
        </form>

        {/* ✅ Existing Status */}
        {followupStatus.length > 0 && (
          <div className='mt-6 space-y-2 mb-10'>
            {followupStatus
              .filter((item) => item !== null && item !== undefined)
              .map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center bg-gray-800 px-3 py-2 rounded-lg"
              >
                <span>{item.status_name}</span>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-red-500 hover:text-red-600"
                >
                  <FaTrash/>
                </button>
              </div>
            ))}
          </div>
        )}

        <div className='flex gap-2'>
          <button
            type='button'
            disabled={loading}
            onClick={() => setFormData({status: ''})}
            className='text-gray-500 hover:bg-gray-600  hover:text-white w-full py-2 rounded-lg mt-4 border border-gray-600'
          >
            {loading ? 'Clearing...' : 'Clear'}
          </button>

          <button
            type='button'
            disabled={loading}
            onClick={handleSubmit}
            className='text-blue-500 hover:bg-blue-600 hover:text-white w-full py-2 rounded-lg mt-4 border border-bg-blue-600'
          >
            {loading ? 'Saving...' : 'Save'}
          </button>

          <button
            type='button'
            disabled={loading}
            onClick={onClose}
            className='text-red-500 hover:bg-red-600 hover:text-white w-full py-2 rounded-lg mt-4 border border-red-600'
          >
            {loading ? 'Closing...' : 'Close'}
          </button>

        </div>
      </div>
    </div>
  )
}
