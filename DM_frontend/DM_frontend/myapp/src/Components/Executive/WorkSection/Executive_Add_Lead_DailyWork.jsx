import React, { useEffect, useState } from 'react' 
import Executive_sidebar from '../Executive_sidebar'
import Executive_topbar from '../Executive_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'

export default function Executive_Add_Lead_DailyWork() {
  const navigate = useNavigate()
  const location = useLocation()
  const { task, leadCategoryId } = location.state || {}

  // Log once to debug
  useEffect(() => {
    console.log('Received task:', task);
    console.log('Lead Categories:', leadCategoryId);
  }, [task, leadCategoryId]);

  const [search, setSearch] = useState('')
  const userId = localStorage.getItem("user_id");
  console.log('userId', userId)

  const [clients, setClients] = useState([]);
  const [leadFields, setLeadFields] = useState({}); // store per client ID

  // Step 1: Fetch all clients
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const clientRes = await axios.get(`${config.baseurl}get_clients/?user_id=${userId}`);
        console.log('clientRes', clientRes)
        if (clientRes.data.status) {
          setClients(clientRes.data.data); // data is the array of clients
        } else {
          setClients([]);
        }
      } catch (err) {
        console.error('Error fetching clients:', err);
        setClients([]);
      }
    };
    fetchClients();
  }, [userId]);

  // Step 2: Fetch lead fields for each client after clients are loaded
  useEffect(() => {
    const fetchLeadFields = async () => {
      for (let client of clients) {
        try {
          const res = await axios.get(
            `${config.baseurl}get_Lead_fields_by_client/${client.id}/`
          );
          setLeadFields(prev => ({
            ...prev,
            [client.id]: res.data // store fields under client.id
          }));
        } catch (err) {
          console.error(`Error fetching fields for client ${client.id}`, err);
        }
      }
    };

    if (clients.length > 0) {
      fetchLeadFields();
    }
  }, [clients]);

  useEffect(() => (
    console.log('clients',clients),
    console.log('lead feilds',leadFields)
  ))

  // After your leadFields fetching useEffect
const [filteredClientData, setFilteredClientData] = useState([]);

useEffect(() => {
  console.log('task:', task)
  console.log('leadCategoryId:', leadCategoryId)
  console.log('clients:', clients)
  console.log('leadFields:', leadFields)
  if (!task || !leadCategoryId || clients.length === 0 || Object.keys(leadFields).length === 0) return;

  const matchedClient = clients.find(c => c.client_name === task.client_name);
  console.log('matchedClient', matchedClient)

  if (matchedClient) {
    const fieldsForClient = leadFields[matchedClient.id] || [];
    console.log('fieldsForClient',fieldsForClient)

    const categoryId = leadCategoryId
    console.log('categoryId',categoryId)
    console.log('leadCategoryId',leadCategoryId)

    const filteredFields = fieldsForClient.filter(
      f => f.field_lead_category === categoryId
    );

    setFilteredClientData([{
      client: matchedClient,
      fields: filteredFields
    }]);
  }
}, [task, leadCategoryId, clients, leadFields]);

useEffect(() => {
  console.log('filteredClientData', filteredClientData)
})

  const filteredData = Array.isArray(filteredClientData)
    ? filteredClientData.filter(item =>
        item.client?.client_name?.toLowerCase().includes(search.toLowerCase())
      )
    : [];

    console.log('filtered Data',filteredData)

  return (
    <div className='flex'>
      <div className='md:52 md:fixed h-screen bg-gray-800'>
        <Executive_sidebar />
      </div>
      <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
        <Executive_topbar />
        <Breadcrumb
          items={[
            { label: "Work Section", path: "/executive_worksection" },
            { label: "Ongoing Works", path: "/executive_ongoing_work" },
            { label: "Add Daily Works", path: "/executive_add_lead_dailywork" },
          ]}
        />

        <div className="p-4 text-white">
          <div className="rounded-lg p-4 bg-[#191c24]">
            <div className="flex justify-between items-center mb-4 ">
              <h2 className="text-xl font-semibold text-white flex gap-2">
                Clients for Lead Collection
              </h2>
            </div>
            <div className="flex w-full mb-6">
              <input
                type="text"
                placeholder="Search client..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-4 py-2 text-white rounded-md bg-gray-800"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="ml-2 px-3 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className='overflow-x-auto'>
              <table className='w-full px-4 py-2 text-white'>
                <thead>
                  <tr className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>No</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Client Name</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Start Date</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>End Date</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Progress</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Client Required Fields</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Lead</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Daily Work</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item, index) => (
                      <tr
                        key={item.client.id}
                        className='text-gray-400 border-b border-gray-700 text-center'
                      >
                        <td className='py-2 px-3 whitespace-nowrap'>{index + 1}</td>
                        <td className='py-2 px-3 whitespace-nowrap'>{item.client.client_name}</td>
                        <td className='py-2 px-3 whitespace-nowrap'>{task?.start_date ?? '-'}</td>
                        <td className='py-2 px-3 whitespace-nowrap'>{task?.due_date ?? '-'}</td>
                        <td className='py-2 px-3 whitespace-nowrap'>
                          <div className='relative w-full bg-gray-200 h-4 rounded overflow-hidden'>
                            <div
                              className={`absolute top-0 left-0 h-4 transition-all duration-300 ${
                                (task?.progress ?? 0) > 80
                                  ? 'bg-green-500'
                                  : (task?.progress ?? 0) > 10
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${task?.progress ?? 0}%` }}
                            />
                            <span className='absolute inset-0 flex items-center justify-center text-xs font-bold text-black'>
                              {`${task?.progress ?? 0}%`}
                            </span>
                          </div>
                        </td>
<td className='py-2 px-3 whitespace-nowrap text-left'>
  {item.fields.length > 0 ? (
    item.fields.map((f, idx) => (
      <div key={idx}>{f.field_name}</div>
    ))
  ) : (
    <div>No fields</div>
  )}
</td>                        <td className='py-2 px-3 whitespace-nowrap'>
                          <button
                            onClick={() => navigate('/executive_lead_category', { state: { task, leadCategory: item } })}
                            className='text-sm items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white cursor-pointer'
                          >
                            Add Leads
                          </button>
                        </td>
                        <td className='py-2 px-3 whitespace-nowrap'>
                          <button
                            onClick={() => navigate('/executive_lead_daily_work', { state: { task } })}
                            className='text-sm items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white cursor-pointer'
                          >
                            Add Daily Works
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className='text-gray-400 py-4'>No Task Found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
