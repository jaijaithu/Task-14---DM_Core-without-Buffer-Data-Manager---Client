import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { useNavigate } from 'react-router-dom'

export default function Manager_Employees() {
    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    const [hr, setHR] = useState([])

    useEffect(() => {
        const fetchHR = async () => {
            try {
                const hrRes = await axios.get(`${config.baseurl}get_all_hr/`, {
                    params: {user_id: userId}
                })

                if (hrRes.status === 200) {
                    setHR(hrRes.data.data)
                }
            } catch (error) {
                console.error('Failed to fetch HR data:', error)
                toast.error('Failed to fetch HR data')
            }
        }
        fetchHR()
    },[])
    console.log('HR', hr)

  return (
    <div className='flex'>
        <div className='md:w-52 md:fixed h-screen bg-[#191c24]'>
            <Manager_sidebar/>
        </div>

        <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
            <Manager_topbar/>
            <Breadcrumb
                items={[
                    {label: 'Dashboard', path:'/data_manager_dashboard'},
                    {label: 'Employees', path:'/data_manager_Employees'},
                ]}
            />

            <div className='p-6'>
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'> 
                    {hr.length > 0 ? (
                        hr.map((item, index) => (
                        <div key={index} className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
                            onClick={() => navigate(`/hr_lead_allocation_details/${item.id}`)}
                        >
                            <div className='flex items-center justify-between w-full'>
                                <p className='text-md font-bold text-white'>{item.emp_name || 'Unnamed Employee'}</p>
                            </div>
                            <p className='text-xs text-gray-500 mt-4'>
                                Data Bank, providing you with real-time insights and seamless information retrieval
                            </p>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-400 text-center col-span-full">
                        No HR employees found.
                    </p>                    
                )}
                </div>
            </div>
        </div>
    </div>
  )
}
