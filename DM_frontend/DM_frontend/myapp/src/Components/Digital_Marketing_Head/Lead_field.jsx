import React, { useState, useEffect, useRef } from "react";
import { useNavigate,Link } from "react-router-dom";
import axios from "axios";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import config from "../../utils/config";
import { toast } from "react-toastify";
import { FaEdit, FaRegTimesCircle,FaDownload } from "react-icons/fa";

function Lead_Field() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [fieldName, setFieldName] = useState("");
  const [fieldDescription, setFieldDescription] = useState("");
  const [clientFields, setClientFields] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const userId = localStorage.getItem("user_id");

  useEffect(() => {
    axios.get(`${config.baseurl}lead_collection_clients/?user_id=${userId}`)
      .then(response => {
        console.log("Fetched clients:", response.data); // <--- log this
        setClients(response.data);
      })
      .catch(error => {
        console.error("Error fetching data:", error);
      });
  }, []);
  

useEffect(() => {
  async function fetchFieldsForClients() {
    const fieldsMap = {};
    for (let client of clients) {
      try {
        const res = await axios.get(`${config.baseurl}get_fields_for_category/${client.lead_category_id}/`);
        fieldsMap[client.lead_category_id] = res.data;
      } catch (err) {
        console.error("Error fetching fields for", client.lead_category_id, err);
      }
    }
    setClientFields(fieldsMap);
  }

  if (clients.length > 0) {
    fetchFieldsForClients();
  }
}, [clients]);

const filteredClients = clients.filter((client) =>
  client.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  client.lead_collection_for.toLowerCase().includes(searchTerm.toLowerCase())
);


const handleSubmit = async (e) => {
  e.preventDefault();

  const payload = {
    user_id: userId,
    field_clientId: selectedClient.client_id,
    field_lead_category: selectedClient.lead_category_id,
    field_name: fieldName,
    field_discription: fieldDescription,
  };
  console.log("field_lead_category", selectedClient.lead_category_id); 

  try {
    await axios.post(`${config.baseurl}add_lead_field/`, payload);

    toast.success("Field added successfully!", {
      position: "top-right",
      autoClose: 3000,
    });

  
    const res = await axios.get(`${config.baseurl}get_fields_for_category/${selectedClient.lead_category_id}/`);
    setClientFields(prev => ({
      ...prev,
      [selectedClient.lead_category_id]: res.data,
    }));

    setIsModalOpen(false);
    setFieldName("");
    setFieldDescription("");
  } catch (error) {
    console.error("Error adding field:", error);
    const errorMsg = error.response?.data?.error || "Failed to add field";
    toast.error(errorMsg);
  }
};



  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Head_sidebar />
      </div>

      {/* Main Content */}
      <div className="md:ml-52 w-full flex flex-col bg-black min-h-[100dvh] overflow-hidden ">
      <Head_topbar />
        <div className="flex items-center text-sm text-white mb-4 mt-4 m-3">
            <Link to="/digital_marketing_head_dashboard" className="text-gray-400 ">
                Dashboard
            </Link>
            <span className="mx-1">/</span>
            <Link to="/lead_field" className="text-gray-400 ">
                Lead Collection Task
            </Link>
           </div> 
        <div style={{ backgroundColor: "#191c24" }} className="p-4 m-3 bg-gray-800 rounded-lg">
        {/* Table with Search & Add Client Button */}
        <div className="mb-4 flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-2 sm:space-y-0">
            <h2 className="text-lg font-semibold text-white">Clients For Lead Collection</h2>

              <div className="flex flex-col sm:flex-row items-center w-full sm:w-auto space-y-2 sm:space-y-0 sm:space-x-2">
            <input
                type="text"
                placeholder="Search here..."
                className="p-2 text-sm text-gray-300 rounded-md border border-gray-500 w-full sm:w-auto"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            
            </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto ">
            <table className="w-full min-w-max text-xs ">
            <thead>
                <tr className="text-white">
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">No.</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Client Name</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Lead Collection For</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Target</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Achieved Target</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Progress</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Required Fields</th>
                </tr>
            </thead>
            <tbody>
            {filteredClients.map((client, index) => (
    <tr key={index} className="text-gray-300">
      <td className="py-2 px-2 sm:px-4 border-b border-gray-700">{index + 1}</td>
      <td className="py-2 px-2 sm:px-4 border-b border-gray-700">{client.client_name}</td>
      <td className="py-2 px-2 sm:px-4 border-b border-gray-700">{client.lead_collection_for}</td>
      <td className="py-2 px-2 sm:px-4 border-b border-gray-700">{client.lc_target}</td>
      <td className="py-2 px-2 sm:px-4 border-b border-gray-700">{client.lc_target_achieved}</td>
      <td className="py-2 px-2 sm:px-4 border-b border-gray-700">
         <div className="w-full bg-gray-700  h-5">
            <div
            className="bg-red-500 h-5  text-xs text-center text-white"
            style={{ width: `${client.lc_progress}%` }}
            >
            {client.lc_progress}%
            </div>
        </div>
        </td>
        <td className="py-2 px-2 sm:px-4 border-b border-gray-700">
  <div className="flex gap-2 items-center mb-2">
    <span className="text-white font-medium text-xs">Add Fields to collect data</span>
    <button className="w-6 h-6 flex items-center justify-center rounded-full border border-green-400 text-green-400 hover:bg-green-600 hover:text-white"
        onClick={() => {
          setSelectedClient(client); // Setting selected client here
          setIsModalOpen(true);
          setFieldName(""); 
          setFieldDescription("");
        }}        
    >+</button>
  </div>
  <div className="text-gray-300 text-xs mt-3">
    Full Name, Email, Contact Number, source are fixed fields
    <ul className="list-decimal ml-4 mt-1 ttext-gray-300">
  {clientFields[client.lead_category_id]
    ?.filter(field =>
      !["Full Name", "Email", "Contact Number", "Source"].includes(field.field_name.trim())
    )
    .map((field, idx) => (
      <li key={idx}>{field.field_name}</li>
  ))}
</ul>

  </div>
</td>

    </tr>
  ))}
            </tbody>
            </table>
            </div>
            </div>

        
      </div>
       {isModalOpen && (
          <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog" aria-modal="true">
              <form className="bg-gray-900 p-6 rounded-lg w-full max-w-md shadow-lg relative overflow-y-auto" 
              onSubmit={handleSubmit}
                  style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none" }}>
              
              <button 
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-3 right-3 text-red-500 hover:text-red-700"
                  type="button"
              >
                  <FaRegTimesCircle size={18} />
              </button>

              <h2 className="text-lg font-semibold text-white mb-4">Field Add Form</h2>
              
              <div className="mb-4">
              <label className="text-sm text-white">Client Name</label>
              <input
                type="text"
                name="client_name"
               
                value={selectedClient?.client_name || ""}
                readOnly
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white">Lead Collection for</label>
             
              <input
                type="text"
                name="field_lead_category"
               
                value={selectedClient?.lead_collection_for || ""}
                readOnly
               
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white">Field Name</label>
              <input
                type="text"
                name="field_name"
                value={fieldName}
                onChange={(e) => setFieldName(e.target.value)}
                
                
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
              />
            </div>
            <div className="mb-4">
              <label className="text-sm text-white">Any Field Description</label>
             
              <textarea
                name="field_discription"
                value={fieldDescription}
                onChange={(e) => setFieldDescription(e.target.value)}
                className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
              />
            </div>
      
            
            <div className="flex justify-center space-x-3 pt-4">
                <button
                type="reset"
                className="px-4 py-2 text-yellow-500 text-sm border border-yellow-500 hover:bg-yellow-600 hover:text-white rounded-md"
                onClick={() => {
                  setFieldName("");
                  setFieldDescription("");
                }}
                >
                Clear
                </button>
                <button
                type="submit"
                className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
                >
                Add Field
                </button>
                <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all"
                >
                Close
                </button>
            </div>
            </form>
        </div>
        )}
    </div>
  );
}

export default Lead_Field;
