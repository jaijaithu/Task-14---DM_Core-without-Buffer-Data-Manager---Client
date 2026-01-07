import React from 'react'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { useNavigate } from 'react-router-dom'
import { BsDatabaseDash } from 'react-icons/bs'

export default function Waste_Data_Management() {
      const navigate = useNavigate()
  return (
    <div className='flex'>
      <div className='md:w-52 md:fixed h-screen bg-[#191c24]'>
        <Manager_sidebar/>
      </div>

      <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
        <Manager_topbar/>
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/data_manager_dashboard' },
            { label: 'Wasted Datas', path: '/wasted_data_mgnt' },
          ]}
        />

        <div className='p-6'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
              onClick={() => navigate('/waste_data_check')}
            >
              <div className='flex items-center justify-between w-full'>
                <p className='text-md font-bold text-white'>Waste Data Check</p>
                <div className='bg-gray-300 p-2 rounded-lg'>
                  <BsDatabaseDash className='text-red-500 w-5 h-5'/>
                </div>
              </div>
              <p className='text-xs text-gray-500 mt-4'>
                List of leads marked as waste and waiting for confirmation
              </p>
            </div>

            <div className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
              onClick={() => navigate('/approved_waste_data')}
            >
              <div className='flex items-center justify-between w-full'>
                <p className='text-md font-bold text-white'>Approved Waste Data</p>
                <div className='bg-gray-300 p-2 rounded-lg'>
                  <BsDatabaseDash className='text-red-500 w-5 h-5'/>
                </div>
              </div>
              <p className='text-xs text-gray-500 mt-4'>
                Click to view all approved wasted leads of different clients
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
