import React, { useState, useEffect , useRef} from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../utils/config";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { FaRegTimesCircle,FaPlus, FaMinus } from "react-icons/fa";
import { useParams, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { MdDeleteOutline } from "react-icons/md";
import { FiEdit2 } from "react-icons/fi";



function Register_Client() {
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const userId = localStorage.getItem("user_id");
    const [errors, setErrors] = useState({});
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isWorkModalOpen, setIsWorkModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [editclients, setEditClients] = useState([]);
    const [clients, setClients] = useState([]);
    const [sameAddress, setSameAddress] = useState(false);
    const [showTaskInput, setShowTaskInput] = useState(false);
    const [newTask, setNewTask] = useState("");
    const [taskList, setTaskList] = useState([]);
    const [selectedTasks, setSelectedTasks] = useState([]);
    const [selectedClient, setSelectedClient] = useState(null);
    const [workRegisteredClientId, setWorkRegisteredClientId] = useState([]);

    const [selectedEmployees, setSelectedEmployees] = useState([]);

  
    const navigate = useNavigate()
    const profileRef = useRef();
    const logoRef = useRef();
    const fileRef = useRef();
    

    const fetchClients = () => {
        if (!userId) return;
        axios.get(`${config.baseurl}get_clients/?user_id=${userId}`)
          .then(res => {
            if (res.data.status) {
              setClients(res.data.data);
            }
          })
          .catch(err => console.error(err));
      };

      useEffect(() => {
        if (userId) {
          fetchClients();
        }
      }, [userId]);
      

      useEffect(() => {
        const fetchRegisteredClients = async () => {
          try {
            const res = await fetch(`${config.baseurl}registered_clients/`);
            const data = await res.json();
            setWorkRegisteredClientId(data.registeredClientIds);
          } catch (error) {
            console.error("Error fetching registered clients", error);
          }
        };
      
        fetchRegisteredClients();
      }, []);
      

  const handleChange = (e) => {
  const { name, value, type, files } = e.target;
  const newValue = type === "file" ? files[0] : value;

  setFormData((prevData) => ({
    ...prevData,
    [name]: newValue,
  }));

  // Perform live validation
  validateField(name, newValue);
};

const validateField = (name, value) => {
    let message = "";
  
    if (name.includes("email")) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        message = "Invalid email address";
      }
    }
  
    if (name.includes("phone")) {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(value)) {
        message = "Phone number must be 10 digits";
      }
    }
  
    if (name === "client_bussiness_website") {
        try {
          const url = new URL(value);
          if (!["http:", "https:"].includes(url.protocol)) {
            message = "Invalid website URL";
          }
        } catch (err) {
          message = "Invalid website URL";
        }
      }
      
  
    // Update errors state
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: message,
    }));
  };
  
  const [formData, setFormData] = useState({
    
    client_name: "",
    client_email_primary: "",
    client_email_alter: "",
    client_phone: "",
    client_phone_alter: "",
    client_address1: "",
    client_address2: "",
    client_address3: "",
    client_place: "",
    client_district: "",
    client_state: "",
    client_profile: null,
  
    client_bussiness_name: "",
    client_bussiness_email_primary: "",
    client_bussiness_email_alter: "",
    client_bussiness_website: "",
    client_bussiness_phone: "",
    client_bussiness_phone_alter: "",
    client_bussiness_address1: "",
    client_bussiness_address2: "",
    client_bussiness_address3: "",
    client_bussiness_place: "",
 
    client_bussiness_state:"",
    client_bussiness_district:"",
    bussiness_logo: '',
    more_discription: '',
    client_bussiness_file:'',
  });

 
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    if (formData.client_phone && formData.client_phone === formData.client_phone_alter) {
    errors.client_phone_alter = "Alternate client phone must be different from primary phone.";
    }

    if (formData.client_bussiness_phone && formData.client_bussiness_phone === formData.client_bussiness_phone_alter) {
    errors.client_bussiness_phone_alter = "Alternate business phone must be different from primary phone.";
    }

    if (Object.keys(errors).length > 0) {
        Object.values(errors).forEach((errMsg) => {
          toast.error(errMsg);
        });
        console.error("Validation errors:", errors);
        return;
      }
  
    const submitData = new FormData();
    for (const key in formData) {
      if (formData[key] !== null && formData[key] !== "") {
        submitData.append(key, formData[key]);
      }
    }
    submitData.append("user_id", userId);
  
    try {
      const response = await fetch(`${config.baseurl}create_client/`, {
        method: "POST",
        body: submitData,
      });
  
      const data = await response.json();
  
      if (response.ok) {
        console.log("Success:", data);
        toast.success("Client Registered successfully!");
        setIsModalOpen(false);  

        setFormData({           
          client_name: "",
          client_email_primary: "",
          client_email_alter: "",
          client_phone: "",
          client_phone_alter: "",
          client_address1: "",
          client_address2: "",
          client_address3: "",
          client_place: "",
          client_district: "",
          client_state: "",
          client_profile: null,
  
          client_bussiness_name: "",
          client_bussiness_email_primary: "",
          client_bussiness_email_alter: "",
          client_bussiness_website: "",
          client_bussiness_phone: "",
          client_bussiness_phone_alter: "",
          client_bussiness_address1: "",
          client_bussiness_address2: "",
          client_bussiness_address3 :"",
          client_bussiness_place: "",
          client_bussiness_state:"",
          client_bussiness_district:"",
          client_bussiness_file:"",
          bussiness_logo: '',
          more_discription: '',
     
        });
        fetchClients();
      } else {
        console.error("Validation errors:", data.errors);
          toast.error("Validation failed. Check the form.");
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Something went wrong!");
    }
  };

  const handleClear = () => {
    setFormData({
      client_name: '',
      client_email_primary: '',
      client_email_alter: '',
      client_phone: '',
      client_phone_alter: '',
      client_address1: '',
      client_address2: '',
      client_address3: '',
      client_place: '',
      client_district: '',
      client_state: '',
      client_profile: '',
      sameAddress: false,
      client_bussiness_name: '',
      client_bussiness_email_primary: '',
      client_bussiness_email_alter: '',
      client_bussiness_website: '',
      client_bussiness_phone: '',
      client_bussiness_phone_alter: '',
      client_bussiness_address1: '',
      client_bussiness_address2: '',
      client_bussiness_address3: '',
      client_bussiness_place: '',
      client_bussiness_district: '',
      client_bussiness_state: '',
      bussiness_logo: '',
      more_discription: '',
      client_bussiness_file:'',

    });
    if (profileRef.current) profileRef.current.value = '';
    if (logoRef.current) logoRef.current.value = '';
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSameAddress = (e) => {
    const isChecked = e.target.checked;
    setSameAddress(isChecked);
  
    if (isChecked) {
      setFormData((prevData) => ({
        ...prevData,
        client_bussiness_address1: prevData.client_address1,
        client_bussiness_address2: prevData.client_address2,
        client_bussiness_address3: prevData.client_address3,
        client_bussiness_place: prevData.client_place,
        client_bussiness_district: prevData.client_district,
        client_bussiness_state: prevData.client_state,
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        client_bussiness_address1: "",
        client_bussiness_address2: "",
        client_bussiness_address3: "",
        client_bussiness_place: "",
        client_bussiness_district:"",
        client_bussiness_state:"",

      }));
    }
  };

  const handleDeleteClient = async (clientId) => {
   

    if (!window.confirm("Are you sure you want to delete this client?")) return;

    try {
        const response = await axios.delete(`${config.baseurl}delete_client/${clientId}/`);

        if (response.data?.status === true) {
            toast.success("Client deleted successfully!", { position: "top-right", autoClose: 3000 });
            fetchClients();
        } else {
            toast.error(response.data.message);
        }
    } catch (error) {
        console.error("Error deleting client:", error);
        toast.error("Failed to delete client");
    }
};

const handleEditClientSubmit = async (e) => {
    e.preventDefault();
  
    const formData = new FormData();
    formData.append("client_name", editclients.client_name);
    formData.append("client_email_primary", editclients.client_email_primary);
    formData.append("client_email_alter", editclients.client_email_alter);
    formData.append("client_phone", editclients.client_phone);
    formData.append("client_phone_alter", editclients.client_phone_alter);
    formData.append("client_address1", editclients.client_address1);
    formData.append("client_address2", editclients.client_address2);
    formData.append("client_address3", editclients.client_address3);
    formData.append("client_place", editclients.client_place);
    formData.append("client_district", editclients.client_district);
    formData.append("client_state", editclients.client_state);

    formData.append("client_bussiness_name", editclients.client_bussiness_name);
    formData.append("client_bussiness_email_primary", editclients.client_bussiness_email_primary);
    formData.append("client_bussiness_email_alter", editclients.client_bussiness_email_alter);
    formData.append("client_bussiness_phone", editclients.client_bussiness_phone);
    formData.append("client_bussiness_phone_alter", editclients.client_bussiness_phone_alter);
    formData.append("client_bussiness_website",   editclients.client_bussiness_website?.trim() || "");
    formData.append("client_bussiness_address1", editclients.client_bussiness_address1);
    formData.append("client_bussiness_address2", editclients.client_bussiness_address2);
    formData.append("client_bussiness_address3", editclients.client_bussiness_address3);
    formData.append("client_bussiness_place", editclients.client_bussiness_place);
    formData.append("client_bussiness_district", editclients.client_bussiness_district);
    formData.append("client_bussiness_state", editclients.client_bussiness_state);
    formData.append("more_discription", editclients.more_discription);

    // Only append the file if it's a new one
    if (
        typeof editclients.client_profile === "object" &&
        editclients.client_profile instanceof File
      ) {
          formData.append("client_profile", editclients.client_profile);
      }
      if (
        typeof editclients.bussiness_logo === "object" &&
        editclients.bussiness_logo instanceof File
      ) {
          formData.append("bussiness_logo", editclients.bussiness_logo);
      }
      
      if (
        typeof editclients.client_bussiness_file === "object" &&
        editclients.client_bussiness_file instanceof File
      ) {
          formData.append("client_bussiness_file", editclients.client_bussiness_file);
      }

    try {
        const response = await axios.put(`${config.baseurl}update_client/${editclients.id}/`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });

      
        toast.success("Client updated successfully!");
        
       
        setIsEditModalOpen(false);

      
        fetchClients(); 
    } catch (error) {
        console.error(error);
        toast.error("Failed to update client.");
    }
};


  
const filteredClients = clients.filter((client) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (client.client_name || "").toLowerCase().indexOf(searchLower) !== -1 ||
      (client.client_email_primary || "").toLowerCase().indexOf(searchLower) !== -1 ||
      (client.client_phone || "").toLowerCase().indexOf(searchLower) !== -1 ||
      (client.client_bussiness_name || "").toLowerCase().indexOf(searchLower) !== -1 ||
      (client.client_bussiness_email_primary || "").toLowerCase().indexOf(searchLower) !== -1 ||
      (client.client_bussiness_phone || "").toLowerCase().indexOf(searchLower) !== -1
    );
  });
  
  useEffect(() => {
   
  
    if (userId) {
      fetch(`${config.baseurl}get_tasks/?user_id=${userId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.status) {
            const dynamicTasks = data.data;
  
            // 👉 Add "Lead Collection" as the first task manually
            const allTasks = [
             
              ...dynamicTasks,
            ];
  
            setTaskList(allTasks);
          } else {
            console.error("Error fetching tasks:", data.message);
          }
        })
        .catch((err) => {
          console.error("API error:", err);
        });
    }
  }, []);

  


  const handleworkSubmit = async (e) => {
    e.preventDefault();
  
    const workForm = e.target;
    const workFormData = new FormData();
  
    workFormData.append("user_id", userId);
    workFormData.append("clientId", selectedClient.id);
    workFormData.append("work_create_date", workForm.work_create_date.value);
    workFormData.append("work_end_date", workForm.work_end_date.value);
    workFormData.append("work_discription", workForm.work_discription.value);
  
    // Combine selected + new task
    const allTasks = selectedTasks
    .map((taskId) => {
      const taskObj = taskList.find((t) => t.id === taskId);
      return taskObj ? taskObj.task_name : null;
    })
    .filter((name) => name !== null);
  
  // Add new task if entered
  if (newTask.trim()) {
    allTasks.push(newTask.trim());
  }
  
  workFormData.append("tasks", allTasks.join(","));
  
    // File
    if (workForm.work_file.files.length > 0) {
      workFormData.append("work_file", workForm.work_file.files[0]);
    }
  
    // Employees
    selectedEmployees.forEach((empId) => {
      workFormData.append("allocated_emp", empId);
    });
  
    try {
      const response = await fetch(`${config.baseurl}create_work_register/`, {
        method: "POST",
        body: workFormData,
      });
  
      const data = await response.json();
      if (data.status) {
        toast.success("Work registered successfully!");
        setWorkRegisteredClientId((prev) => [...prev, selectedClient.id]);
        workForm.reset();
        setSelectedTasks([]);
        setNewTask("");
        setSelectedClient(null);
        setIsWorkModalOpen(false);
      } else {
        toast.error("Error: " + data.message);
      }
    } catch (err) {
      console.error("Error submitting work register:", err);
      toast.error("Something went wrong!");
    }
  };
  
  
  const handleClearWorkForm = () => {
    
    document.querySelector("form").reset();
  
   
    setSelectedTasks([]);
 
    setNewTask("");
 
    setShowTaskInput(false);
  };
  
  
  
  
    return (
        <div className="flex">
            {/* Sidebar */}
            <div className="md:w-52 md:fixed h-screen bg-gray-800">
                <Head_sidebar />
            </div>

            {/* Main Content */}
            <div className="md:ml-52 w-full flex flex-col bg-black min-h-[100dvh] overflow-hidden">
                <Head_topbar />
                <div className="flex items-center text-sm text-white mb-4 mt-4  m-3">
            <Link to="/digital_marketing_head_dashboard" className="text-gray-400 ">
                Dashboard
            </Link>
            <span className="mx-1">/</span>
            <Link to="/register_client" className="text-gray-400 ">
                Client creation
            </Link>
           </div> 
          
           <div style={{ backgroundColor: "#191c24" }} className="p-4 m-3 bg-gray-800 rounded-lg">
        {/* Table with Search & Add Client Button */}
        <div className="mb-4 flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-2 sm:space-y-0">
            <h2 className="text-lg font-semibold text-white">Register Clients</h2>

            <div className="flex flex-col sm:flex-row items-center w-full sm:w-auto space-y-2 sm:space-y-0 sm:space-x-2">
            <input
                type="text"
                placeholder="Search here..."
                className="p-2 text-sm text-gray-300 rounded-md border border-gray-500 w-full sm:w-auto"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
                onClick={() => setIsModalOpen(true)}
                className="hover:bg-blue-600 text-blue-500 px-4 py-2 text-sm rounded-sm border border-blue-500 hover:bg-blue-500 hover:text-white w-full sm:w-auto"
            >
                + Client Register
            </button>
            </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
            <table className="w-full min-w-max text-xs">
            <thead>
                <tr className="text-white">
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-lef">Edit/Remove</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Client Name</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Business Name</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Reg. Date/Business Website</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Work Register</th>
                </tr>
            </thead>
            <tbody>
            {filteredClients.map((client, index) => (
          <tr key={index} className="items-start align-top">

             <td className="py-2 px-2 sm:px-4 border-b align-top min-h-[80px] text-xs text-gray-300">
                <button
                    className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-2 rounded-md mr-1 sm:mr-2"
                    onClick={() => {
                        setEditClients(client);
                        setIsEditModalOpen(true);
                      
                      }}
                >
                    <FiEdit2/>
                </button>
                <button
                    className="bg-red-500 hover:bg-red-600 text-white px-2 py-2 rounded-md"
                    onClick={() => handleDeleteClient(client.id)}
                >
                    <MdDeleteOutline />
                </button>
                </td>
            
            <td className="py-2 px-2 sm:px-4 border-b align-top min-h-[80px] text-xs text-gray-300">
            <div className="flex items-start gap-2">
        <img
          src={client.client_profile ? `${config.baseurl}${client.client_profile}` : "https://static.vecteezy.com/system/resources/previews/005/544/718/original/profile-icon-design-free-vector.jpg"}
          alt="Client"
          className="w-8 h-8 rounded-full object-cover"
        />
        <div>
          <div className="font-semibold text-xs text-gray-300">{client.client_name}</div>
          <div className="text-xs text-gray-300">{client.client_email_primary}</div>
          <div className="text-xs text-gray-300">{client.client_phone}</div>
        </div>
      </div>
            </td>
            

            <td className="py-2 px-2 sm:px-4 border-b align-top min-h-[80px] text-xs text-gray-300">
            <div className="flex items-start gap-2">
        <img
          src={client.bussiness_logo ? `${config.baseurl}${client.bussiness_logo}` : "https://static.vecteezy.com/system/resources/previews/005/544/718/original/profile-icon-design-free-vector.jpg"}
          alt="Business Logo"
          className="w-8 h-8 rounded-full object-cover"
        />
        <div>
          <div className="font-semibold text-xs text-gray-300">{client.client_bussiness_name}</div>
          <div className="text-xs text-gray-300">{client.client_bussiness_email_primary}</div>
          <div className="text-xs text-gray-300">{client.client_bussiness_phone}</div>
        </div>
      </div>
            </td>

            <td className="py-2 px-2 sm:px-4 border-b align-top min-h-[80px] text-xs text-gray-300">
            {new Date(client.client_reg_date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            })}\
              <a href={client.client_bussiness_website} className="text-gray-300 text-xs" target="_blank" rel="noreferrer">
                {client.client_bussiness_website}
              </a>
            </td>

            <td className="py-2 px-2 sm:px-4 border-b align-top min-h-[80px] text-xs text-gray-300">
            <button
            className={`w-32 text-xs px-2 py-1 rounded ${
                workRegisteredClientId.includes(client.id)
                ? 'text-green-600 hover:bg-green-700 border border-green-600 hover:text-white'
                : 'text-yellow-600 hover:bg-yellow-700 border border-yellow-600 hover:text-white'
            }`}
            onClick={() => {
                if (!workRegisteredClientId.includes(client.id)) {
                setSelectedClient(client);
                setIsWorkModalOpen(true);
                } else {
                navigate('/work_register'); 
                }
            }}
            disabled={false}
            >
            {workRegisteredClientId.includes(client.id) ? 'Work Registered' : 'Create Work'}
            </button>


             
            </td>
          </tr>
        ))}
            </tbody>
            </table>
        </div>
        </div>

        </div>
    {isModalOpen && (
    <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog"
    aria-modal="true">
         <form
         onSubmit={handleSubmit} className="bg-gray-900 p-6 rounded-lg w-full max-w-3xl shadow-lg relative overflow-y-auto" 
             style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none"  }}>

        
            <button 
               
                onClick={() => {
                    setIsModalOpen(false);
                    setErrors({}); 
                  }}
                className="absolute top-3 right-3 text-red-500 hover:text-red-700"
            >
                <FaRegTimesCircle size={18} />
            </button>

           
            <h2 className="text-lg font-semibold text-white mb-4 ">Client Register </h2>
            
            <div className="space-y-4">
               
                <h3 className="text-md font-semibold text-white border-b border-gray-700 pb-1">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
             
                    <div>
                        <label className="text-sm text-white">Client Name *</label>
                        <input 
                            type="text" 
                            name="client_name" 
                            placeholder="Enter Client Name" 
                            value={formData.client_name}
                            required 
                            onChange={handleChange} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>

                 
                    <div>
                        <label className="text-sm text-white">Email ID *</label>
                        <input 
                            type="email" 
                            name="client_email_primary" 
                            placeholder="Enter Email" 
                            required 
                            value={formData.client_email_primary}
                            onChange={handleChange} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                        {errors.client_email_primary && (
                        <span className="text-red-500 text-sm">{errors.client_email_primary}</span>
                        )}
                    </div>

                  
                    <div>
                        <label className="text-sm text-white">Alternative Email ID *</label>
                        <input 
                            type="email" 
                            name="client_email_alter" 
                            placeholder="Enter Alternative Email"  
                            onChange={handleChange} 
                            value={formData.client_email_alter}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                            required
                        />
                        {errors.client_email_alter && (
                        <span className="text-red-500 text-sm">{errors.client_email_alter}</span>
                        )}
                    </div>


                    <div>
                        <label className="text-sm text-white">Phone Number *</label>
                        <input 
                            type="number" 
                            name="client_phone" 
                            placeholder="Enter Phone Number" 
                            required 
                            pattern="\d{10}"  
                            onChange={handleChange} 
                            value={formData.client_phone}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                        {errors.client_phone && (
                    <span className="text-red-500 text-sm">{errors.client_phone}</span>
                    )}
                                        
                    </div>

              
                    <div>
                        <label className="text-sm text-white">Alternate Phone Number *</label>
                        <input 
                            type="number" 
                            name="client_phone_alter" 
                            placeholder="Enter Alternate Phone Number"  
                            onChange={handleChange} 
                            value={formData.client_phone_alter}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                            required
                        />
                        {errors.client_phone_alter && (
                    <span className="text-red-500 text-sm">{errors.client_phone_alter}</span>
                    )}
                    </div>

             
                    <div>
                        <label className="text-sm text-white">Address Line 1</label>
                        <input 
                            type="text" 
                            name="client_address1" 
                            placeholder="Enter Address Line 1"  
                            onChange={handleChange} 
                            value={formData.client_address1}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">Address Line 2</label>
                        <input 
                            type="text" 
                            name="client_address2" 
                            placeholder="Enter Address Line "  
                            onChange={handleChange} 
                            value={formData.client_address2}
                            className="p-2 w-full bg-gray-700 text-white text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">Address Line 3</label>
                        <input 
                            type="text" 
                            name="client_address3" 
                            placeholder="Enter Address Line "  
                            onChange={handleChange} 
                            value={formData.client_address3}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">Place</label>
                        <input 
                            type="text" 
                            name="client_place" 
                            placeholder="Enter Place "  
                            onChange={handleChange} 
                            value={formData.client_place}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">District</label>
                        <input 
                            type="text" 
                            name="client_district" 
                            placeholder="Enter District"  
                            onChange={handleChange} 
                            value={formData.client_district}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">State</label>
                        <input 
                            type="text" 
                            name="client_state" 
                            placeholder="Enter State"  
                            onChange={handleChange} 
                            value={formData.client_state}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">Profile</label>
                        <input 
                            type="file" 
                            name="client_profile" 
                            ref={profileRef}
                            accept="image/*" 
                            onChange={handleChange} 
                         
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                </div>

                <div className="flex items-center mb-4">
                <input 
                    type="checkbox" 
                    id="sameAddress"
                    checked={sameAddress}
                    onChange={handleSameAddress}
                   
                    className="mr-2"
                />
                <label htmlFor="sameAddress" className="text-sm text-white"  >Check if address is same</label>
            </div>
               
                <h3 className="text-md font-semibold text-white border-b border-gray-700 pb-1">Bussiness Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                  
                    <div>
                        <label className="text-sm text-white ">Bussiness Name *</label>
                        <input 
                            type="text" 
                            name="client_bussiness_name" 
                            placeholder="Enter Client Name" 
                            required 
                            onChange={handleChange} 
                            value={formData.client_bussiness_name}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>

                
                    <div>
                        <label className="text-sm text-white ">Bussiness Email ID *</label>
                        <input 
                            type="email" 
                            name="client_bussiness_email_primary" 
                            placeholder="Enter Email" 
                            required 
                            onChange={handleChange} 
                            value={formData.client_bussiness_email_primary}
                            className="p-2 w-full bg-gray-700 text-white text-xs" 
                        />
                         {errors.client_bussiness_email_primary && (
                        <span className="text-red-500 text-sm">{errors.client_bussiness_email_primary}</span>
                        )}
                    </div>

               
                    <div>
                        <label className="text-sm text-white ">Alternative Email ID *</label>
                        <input 
                            type="email" 
                            name="client_bussiness_email_alter" 
                            placeholder="Enter Alternative Email"  
                            onChange={handleChange}
                            value={formData.client_bussiness_email_alter} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                            required
                        />
                        {errors.client_bussiness_email_alter && (
                        <span className="text-red-500 text-sm">{errors.client_bussiness_email_alter}</span>
                        )}
                    </div>
                    <div>
                        <label className="text-sm text-white ">Website URL</label>
                        <input 
                            type="url" 
                            name="client_bussiness_website" 
                            placeholder="Enter website" 
                            
                            pattern="https?://.+"  
                            onChange={handleChange} 
                            value={formData.client_bussiness_website} 
                            className="p-2 w-full bg-gray-700 text-white text-xs" 
                        />
                        {errors.client_bussiness_website && (
                        <span className="text-red-500 text-sm">{errors.client_bussiness_website}</span>
                        )}
                    </div>

                    <div>
                        <label className="text-sm text-white ">Phone Number *</label>
                        <input 
                            type="number" 
                            name="client_bussiness_phone" 
                            placeholder="Enter Phone Number" 
                            required 
                            pattern="\d{10}"  
                            onChange={handleChange} 
                            value={formData.client_bussiness_phone} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                        {errors.client_bussiness_phone && (
                        <span className="text-red-500 text-sm">{errors.client_bussiness_phone}</span>
                        )}
                    </div>

                    
                    <div>
                        <label className="text-sm text-white ">Alternate Phone Number *</label>
                        <input 
                            type="number" 
                            name="client_bussiness_phone_alter" 
                            placeholder="Enter Alternate Phone Number"  
                            onChange={handleChange} 
                            value={formData.client_bussiness_phone_alter} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                            required
                        />
                         {errors.client_bussiness_phone_alter && (
                        <span className="text-red-500 text-sm">{errors.client_bussiness_phone_alter}</span>
                        )}
                    </div>

                    <div>
                        <label className="text-sm text-white ">Bussiness Address Line 1</label>
                        <input 
                            type="text" 
                            name="client_bussiness_address1" 
                            placeholder="Enter Address Line 1"  
                            onChange={handleChange} 

                            value={formData.client_bussiness_address1} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">Bussiness Address Line 2</label>
                        <input 
                            type="text" 
                            name="client_bussiness_address2" 
                            placeholder="Enter Address Line "  
                            onChange={handleChange} 
                            value={formData.client_bussiness_address2} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">Bussiness Address Line 3</label>
                        <input 
                            type="text" 
                            name="client_bussiness_address3" 
                            placeholder="Enter Address Line "  
                            onChange={handleChange} 
                            value={formData.client_bussiness_address3} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">Location</label>
                        <input 
                            type="text" 
                            name="client_bussiness_place" 
                            placeholder="Enter location "  
                            onChange={handleChange} 
                            value={formData.client_bussiness_place} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">District</label>
                        <input 
                            type="text" 
                            name="client_bussiness_district" 
                            placeholder="Enter District"  
                            onChange={handleChange} 
                            value={formData.client_bussiness_district} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">State</label>
                        <input 
                            type="text" 
                            name="client_bussiness_state" 
                            placeholder="Enter State"  
                            onChange={handleChange} 
                            value={formData.client_bussiness_state} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">Logo</label>
                        <input 
                            type="file" 
                            name="bussiness_logo" 
                            ref={logoRef}
                            onChange={handleChange} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">File</label>
                        <input 
                            type="file" 
                            name="client_bussiness_file" 
                            ref={fileRef}
                            onChange={handleChange} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                </div>
                <div className="col-span-1 md:col-span-3">
            <label className="text-sm text-white">More About</label>
            <textarea 
                name="more_discription" 
                value={formData.more_discription} 
                onChange={handleChange} 
                className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
            />
        </div>
                    
            </div>

       
            <div className="flex justify-center space-x-3 pt-4">
            
            <button
                type="button"
               onClick={handleClear}
                className="px-4 py-2 text-yellow-500 text-sm border border-yellow-500 hover:bg-yellow-600 hover:text-white rounded-md text-sm"
            >
                Clear
            </button>
                 <button type="submit" 
                    className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
                    
                    >
                    Register
                </button>
                <button type="button" 
                
                onClick={() => {
                    setIsModalOpen(false);
                    setErrors({}); 
                  }}
                    className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all">
                    Close
                </button>
                
              
            </div>
           </form>
        </div>
       

    
)}

{isEditModalOpen && (
    <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog"
    aria-modal="true">
         <form
         onSubmit={handleEditClientSubmit} className="bg-gray-900 p-6 rounded-lg w-full max-w-3xl shadow-lg relative overflow-y-auto" 
             style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none"  }}>

        
            <button 
               
                onClick={() => {
                    setIsEditModalOpen(false);
                    setErrors({});
                  }}
                
                className="absolute top-3 right-3 text-red-500 hover:text-red-700"
            >
                <FaRegTimesCircle size={18} />
            </button>

           
            <h2 className="text-lg font-semibold text-white mb-4 ">Client Edit Form </h2>
            
            <div className="space-y-4">
               
                <h3 className="text-md font-semibold text-white border-b border-gray-700 pb-1">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
             
                    <div>
                        <label className="text-sm text-white">Client Name *</label>
                        <input 
                            type="text" 
                            name="client_name" 
                            placeholder="Enter Client Name" 
                            value={editclients.client_name}
                           
                             onChange={(e) => setEditClients({ ...editclients, client_name: e.target.value })}
                            required 
                          
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>

                 
                    <div>
                        <label className="text-sm text-white">Email ID *</label>
                        <input 
                            type="email" 
                            name="client_email_primary" 
                            placeholder="Enter Email" 
                            required 
                            value={editclients.client_email_primary}
                            onChange={(e) => {
                                const { name, value } = e.target;
                                setEditClients({ ...editclients, [name]: value });
                                validateField(name, value);
                              }}
                          
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                        {errors.client_email_primary && (
                        <span className="text-red-500 text-sm">{errors.client_email_primary}</span>
                        )}
                    </div>

                  
                    <div>
                        <label className="text-sm text-white">Alternative Email ID *</label>
                        <input 
                            type="email" 
                            name="client_email_alter" 
                            placeholder="Enter Alternative Email"  
                            onChange={(e) => {
                                const { name, value } = e.target;
                                setEditClients({ ...editclients, [name]: value });
                                validateField(name, value);
                              }}
                            value={editclients.client_email_alter}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                            required
                        />
                        {errors.client_email_alter && (
                        <span className="text-red-500 text-sm">{errors.client_email_alter}</span>
                        )}
                    </div>


                    <div>
                        <label className="text-sm text-white">Phone Number *</label>
                        <input 
                            type="number" 
                            name="client_phone" 
                            placeholder="Enter Phone Number" 
                            required 
                            pattern="\d{10}"  
                            onChange={(e) => {
                                const { name, value } = e.target;
                                setEditClients({ ...editclients, [name]: value });
                                validateField(name, value); 
                              }}
                            value={editclients.client_phone}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                        {errors.client_phone && (
                    <span className="text-red-500 text-sm">{errors.client_phone}</span>
                    )}
                                        
                    </div>

              
                    <div>
                        <label className="text-sm text-white">Alternate Phone Number *</label>
                        <input 
                            type="number" 
                            name="client_phone_alter" 
                            placeholder="Enter Alternate Phone Number"  
                            onChange={(e) => {
                                const { name, value } = e.target;
                                setEditClients({ ...editclients, [name]: value });
                                validateField(name, value); 
                              }}
                            value={editclients.client_phone_alter}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                            required
                        />
                        {errors.client_phone_alter && (
                    <span className="text-red-500 text-sm">{errors.client_phone_alter}</span>
                    )}
                    </div>

             
                    <div>
                        <label className="text-sm text-white">Address Line 1</label>
                        <input 
                            type="text" 
                            name="client_address1" 
                            placeholder="Enter Address Line 1"  
                            onChange={(e) => setEditClients({ ...editclients, client_address1: e.target.value })}
                            value={editclients.client_address1}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">Address Line 2</label>
                        <input 
                            type="text" 
                            name="client_address2" 
                            placeholder="Enter Address Line "  
                            onChange={(e) => setEditClients({ ...editclients, client_address2: e.target.value })} 
                            value={editclients.client_address2}
                            className="p-2 w-full bg-gray-700 text-white text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">Address Line 3</label>
                        <input 
                            type="text" 
                            name="client_address3" 
                            placeholder="Enter Address Line "  
                            onChange={(e) => setEditClients({ ...editclients, client_address3: e.target.value })} 
                            value={editclients.client_address3}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">Place</label>
                        <input 
                            type="text" 
                            name="client_place" 
                            placeholder="Enter Place "  
                            onChange={(e) => setEditClients({ ...editclients, client_place: e.target.value })}  
                            value={editclients.client_place}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">District</label>
                        <input 
                            type="text" 
                            name="client_district" 
                            placeholder="Enter District"  
                            onChange={(e) => setEditClients({ ...editclients, client_district: e.target.value })}  
                            value={editclients.client_district}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">State</label>
                        <input 
                            type="text" 
                            name="client_state" 
                            placeholder="Enter State"  
                            onChange={(e) => setEditClients({ ...editclients, client_state: e.target.value })}   
                            value={editclients.client_state}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                <label className="text-sm text-white block mb-1">Profile</label>
                
                <div className="flex items-center gap-2">
                    <label
                    htmlFor="client_profile"
                    className="cursor-pointer bg-gray-600 text-white text-xs px-3 py-2 rounded"
                    >
                    Choose File
                    </label>
                    
                    <span className="text-white text-xs">
                    {
                        editclients.client_profile && typeof editclients.client_profile === 'object'
                        ? editclients.client_profile.name
                        : editclients.client_profile && typeof editclients.client_profile === 'string'
                        ? editclients.client_profile.split('/').pop()
                        : 'No file chosen'
                    }
                    </span>
                </div>

                <input
                    id="client_profile"
                    type="file"
                    name="client_profile"
                    ref={profileRef}
                    accept="image/*"
                    onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                        setEditClients({
                        ...editclients,
                        client_profile: file,
                        preview: URL.createObjectURL(file),
                        });
                    }
                    }}
                    className="hidden"
                />

                <div className="mt-2">
                    <img
                    src={
                        editclients.preview
                        ? editclients.preview
                        : typeof editclients.client_profile === 'string' && editclients.client_profile
                        ? `${config.baseurl}/${editclients.client_profile}`
                        : "https://static.vecteezy.com/system/resources/previews/005/544/718/original/profile-icon-design-free-vector.jpg"
                    }
                    alt="Profile Preview"
                    className="h-16 w-16 object-cover rounded-md border border-gray-500"
                    />
                </div>
                </div>
                </div>

               
               
                <h3 className="text-md font-semibold text-white border-b border-gray-700 pb-1">Bussiness Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                  
                    <div>
                        <label className="text-sm text-white ">Bussiness Name *</label>
                        <input 
                            type="text" 
                            name="client_bussiness_name" 
                            placeholder="Enter Client Name" 
                            required 
                            onChange={(e) => setEditClients({ ...editclients, client_bussiness_name: e.target.value })}   
                            value={editclients.client_bussiness_name}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>

                
                    <div>
                        <label className="text-sm text-white ">Bussiness Email ID *</label>
                        <input 
                            type="email" 
                            name="client_bussiness_email_primary" 
                            placeholder="Enter Email" 
                            required 
                            onChange={(e) => {
                                const { name, value } = e.target;
                                setEditClients({ ...editclients, [name]: value });
                                validateField(name, value);
                              }}                            value={editclients.client_bussiness_email_primary}
                            className="p-2 w-full bg-gray-700 text-white text-xs" 
                        />
                         {errors.client_bussiness_email_primary && (
                        <span className="text-red-500 text-sm">{errors.client_bussiness_email_primary}</span>
                        )}
                    </div>

               
                    <div>
                        <label className="text-sm text-white ">Alternative Email ID *</label>
                        <input 
                            type="email" 
                            name="client_bussiness_email_alter" 
                            placeholder="Enter Alternative Email"  
                            onChange={(e) => {
                                const { name, value } = e.target;
                                setEditClients({ ...editclients, [name]: value });
                                validateField(name, value);
                              }}                            
                              value={editclients.client_bussiness_email_alter} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                            required
                        />
                        {errors.client_bussiness_email_alter && (
                        <span className="text-red-500 text-sm">{errors.client_bussiness_email_alter}</span>
                        )}
                    </div>
                    <div>
                    <label className="text-sm text-white ">Website URL</label>
                    <input 
                        type="text" 
                        name="client_bussiness_website" 
                        placeholder="Enter website" 
                        onChange={(e) => {
                        const { name, value } = e.target;
                        setEditClients({ ...editclients, [name]: value });
                        validateField(name, value); 
                        }}                               
                        value={editclients.client_bussiness_website} 
                        className="p-2 w-full bg-gray-700 text-white text-xs" 
                    />
                    {errors.client_bussiness_website && (
                        <span className="text-red-500 text-sm">{errors.client_bussiness_website}</span>
                    )}
                    </div>


                    <div>
                        <label className="text-sm text-white ">Phone Number *</label>
                        <input 
                            type="number" 
                            name="client_bussiness_phone" 
                            placeholder="Enter Phone Number" 
                            required 
                            pattern="\d{10}"  
                            onChange={(e) => {
                                const { name, value } = e.target;
                                setEditClients({ ...editclients, [name]: value });
                                validateField(name, value); 
                              }}                           
                               value={editclients.client_bussiness_phone} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                        {errors.client_bussiness_phone && (
                        <span className="text-red-500 text-sm">{errors.client_bussiness_phone}</span>
                        )}
                    </div>

                    
                    <div>
                        <label className="text-sm text-white ">Alternate Phone Number *</label>
                        <input 
                            type="number" 
                            name="client_bussiness_phone_alter" 
                            placeholder="Enter Alternate Phone Number"  
                            onChange={(e) => {
                                const { name, value } = e.target;
                                setEditClients({ ...editclients, [name]: value });
                                validateField(name, value); 
                              }}                            value={editclients.client_bussiness_phone_alter} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                            required
                        />
                         {errors.client_bussiness_phone_alter && (
                        <span className="text-red-500 text-sm">{errors.client_bussiness_phone_alter}</span>
                        )}
                    </div>

                    <div>
                        <label className="text-sm text-white ">Bussiness Address Line 1</label>
                        <input 
                            type="text" 
                            name="client_bussiness_address1" 
                            placeholder="Enter Address Line 1"  
                            onChange={(e) => setEditClients({ ...editclients, client_bussiness_address1: e.target.value })}   

                            value={editclients.client_bussiness_address1} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">Bussiness Address Line 2</label>
                        <input 
                            type="text" 
                            name="client_bussiness_address2" 
                            placeholder="Enter Address Line "  
                            onChange={(e) => setEditClients({ ...editclients, client_bussiness_address2: e.target.value })}    
                            value={editclients.client_bussiness_address2} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">Bussiness Address Line 3</label>
                        <input 
                            type="text" 
                            name="client_bussiness_address3" 
                            placeholder="Enter Address Line "  
                            onChange={(e) => setEditClients({ ...editclients, client_bussiness_address3: e.target.value })}    
                            value={editclients.client_bussiness_address3} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">Location</label>
                        <input 
                            type="text" 
                            name="client_bussiness_place" 
                            placeholder="Enter location "  
                            onChange={(e) => setEditClients({ ...editclients, client_bussiness_place: e.target.value })}   
                            value={editclients.client_bussiness_place} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">District</label>
                        <input 
                            type="text" 
                            name="client_bussiness_district" 
                            placeholder="Enter District"  
                            onChange={(e) => setEditClients({ ...editclients, client_bussiness_district: e.target.value })}   
                            value={editclients.client_bussiness_district} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white ">State</label>
                        <input 
                            type="text" 
                            name="client_bussiness_state" 
                            placeholder="Enter State"  
                            onChange={(e) => setEditClients({ ...editclients, client_bussiness_state: e.target.value })}   
                            value={editclients.client_bussiness_state} 
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    
                    <div>
                    <label className="text-sm text-white block mb-1">Logo</label>
                    
                    <div className="flex items-center gap-2">
                        <label
                        htmlFor="bussiness_logo"
                        className="cursor-pointer bg-gray-600 text-white text-xs px-3 py-2 rounded"
                        >
                        Choose File
                        </label>
                        
                        <span className="text-white text-xs">
                        {
                            editclients.bussiness_logo && typeof editclients.bussiness_logo === 'object'
                            ? editclients.bussiness_logo.name
                            : editclients.bussiness_logo && typeof editclients.bussiness_logo === 'string'
                            ? editclients.bussiness_logo.split('/').pop()
                            : 'No file chosen'
                        }
                        </span>
                    </div>

                    <input
                        id="bussiness_logo"
                        type="file"
                        name="bussiness_logo"
                        ref={logoRef}
                        accept="image/*"
                        onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                            setEditClients({
                            ...editclients,
                            bussiness_logo: file,
                            bussiness_logo_preview: URL.createObjectURL(file),
                            });
                        }
                        }}
                        className="hidden"
                    />

                    <div className="mt-2">
                        <img
                        src={
                            editclients.bussiness_logo_preview
                            ? editclients.bussiness_logo_preview
                            : typeof editclients.bussiness_logo === 'string' && editclients.bussiness_logo
                            ? `${config.baseurl}/${editclients.bussiness_logo}`
                            : "https://static.vecteezy.com/system/resources/previews/005/544/718/original/profile-icon-design-free-vector.jpg"
                        }
                        alt="bussiness_logo_preview"
                        className="h-16 w-16 object-cover rounded-md border border-gray-500"
                        />
                    </div>
                    </div>

                   
                    <div>
  <label className="text-sm text-white block mb-1">File</label>
  
  <div className="flex items-center gap-2">
    <label
      htmlFor="client_bussiness_file"
      className="cursor-pointer bg-gray-600 text-white text-xs px-3 py-2 rounded"
    >
      Choose File
    </label>
    
    <span className="text-white text-xs">
      {
        editclients.client_bussiness_file && typeof editclients.client_bussiness_file === 'object'
          ? editclients.client_bussiness_file.name
          : editclients.client_bussiness_file && typeof editclients.client_bussiness_file === 'string'
          ? editclients.client_bussiness_file.split('/').pop()
          : 'No file chosen'
      }
    </span>
  </div>

  <input
    id="client_bussiness_file"
    type="file"
    name="client_bussiness_file"
    ref={fileRef}
    accept="image/*"
    onChange={(e) => {
      const file = e.target.files[0];
      if (file) {
        setEditClients({
          ...editclients,
          client_bussiness_file: file,
          client_bussiness_filepreview: URL.createObjectURL(file),
        });
      }
    }}
    className="hidden"
  />

  <div className="mt-2">
    <img
      src={
        editclients.client_bussiness_filepreview
          ? editclients.client_bussiness_filepreview
          : typeof editclients.client_bussiness_file === 'string' && editclients.client_bussiness_file
          ? `${config.baseurl}/${editclients.client_bussiness_file}`
          : "https://static.vecteezy.com/system/resources/previews/005/544/718/original/profile-icon-design-free-vector.jpg"
      }
      alt="client_bussiness_filepreview"
      className="h-16 w-16 object-cover rounded-md border border-gray-500"
    />
  </div>
</div>

                </div>
                <div className="col-span-1 md:col-span-3">
            <label className="text-sm text-white">More About</label>
            <textarea 
                name="more_discription" 
                value={editclients.more_discription} 
                onChange={(e) => setEditClients({ ...editclients, more_discription: e.target.value })}   
                className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
            />
        </div>
                    
            </div>

       
            <div className="flex justify-center space-x-3 pt-4">
            
           
                 <button type="submit" 
                    className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
                    
                    >
                    Update
                </button>
                <button type="button"
               onClick={() => {
                setIsEditModalOpen(false);
                setErrors({}); 
              }} 
                    className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all">
                    Close
                </button>
                
              
            </div>
           </form>
        </div>
       

    
)}

{isWorkModalOpen && (
    <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog"
    aria-modal="true">
         <form
         onSubmit={handleworkSubmit} className="bg-gray-900 p-6 rounded-lg w-full max-w-md  shadow-lg relative overflow-y-auto" 
             style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none"  }}>

        
            <button 
                onClick={() => setIsWorkModalOpen(false)}
                className="absolute top-3 right-3 text-red-500 hover:text-red-700"
            >
                <FaRegTimesCircle size={18} />
            </button>

           
            <h2 className="text-lg font-semibold text-white mb-4 ">Work Register Form</h2>
            
            <div className="space-y-4">
               
                
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                 <div>
                        <label className="text-sm text-white">Client Name *</label>
                        <input 
                            type="text" 
                            name="client_name" 
                             
                            defaultValue={selectedClient?.client_name}
                            required 
                            
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>

                 
                    <div>
                        <label className="text-sm text-white">Bussiness Name *</label>
                        <input 
                            type="text" 
                            name="client_bussiness_name" 
                            
                            required  
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                            defaultValue={selectedClient?.client_bussiness_name}
                        />
                       
                    </div>

                  
                   </div>
                   <h3 className="text-sm  text-white ">Pick Your Work Dates</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                        <label className="text-sm text-white">Start Date</label>
                        <input 
                            type="date" 
                            name="work_create_date" 
                            placeholder="Enter Client Name" 
                            required
                           
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    <div>
                        <label className="text-sm text-white">End Date</label>
                        <input 
                            type="date" 
                            name="work_end_date" 
                            placeholder="Enter Client Name" 
                           required
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
                    </div>
                    <div className="mt-4">
            <label className="text-sm text-white">Check Client Requirements</label>

            <div className="grid grid-cols-2 gap-y-2 gap-x-4 mt-2">
            {taskList.map((task) => (
            <div key={task.id} className="flex items-center gap-2 text-white text-sm">
                <input
                type="checkbox"
                checked={selectedTasks.includes(task.id)}
                onChange={(e) => {
                    if (e.target.checked) {
                    setSelectedTasks((prev) => [...prev, task.id]);
                    } else {
                    setSelectedTasks((prev) => prev.filter((id) => id !== task.id));
                    }
                }}
                className="form-checkbox text-blue-500"
                />
                <label>{task.task_name}</label>
            </div>
            ))}
            </div>
            </div>

                    <div className="flex items-center justify-between">
                    <h4 className="text-gray-400 text-xs">
                        Note*: if you need to add any additional task click on
                    </h4>
                    <button
                        type="button"
                        onClick={() => setShowTaskInput(!showTaskInput)}
                        className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all"
                        title="Add Task"
                    >
                        {showTaskInput ? <FaMinus /> : <FaPlus />}
                    </button>
                    </div>

                    {showTaskInput && (
                    <div className="mt-2">
                        <input
                        type="text"
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        placeholder="Enter new task"
                        className="p-2 w-full bg-gray-700 text-white text-xs mt-1"
                        />
                    </div>
                    )}


                    <div>
                        <label className="text-sm text-white ">File</label>
                        <input 
                            type="file" 
                            name="work_file" 
                          
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>
               
                <div className="col-span-1 md:col-span-3">
            <label className="text-sm text-white">More About Work</label>
            <textarea 
                name="work_discription" 
               
                className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
            />
        </div>
                    
            </div>

       
            <div className="flex justify-center space-x-3 pt-4">
            
            <button
                type="button"
                onClick={handleClearWorkForm}
                className="px-4 py-2 text-yellow-500 text-sm border border-yellow-500 hover:bg-yellow-600 hover:text-white rounded-md text-sm"
            >
                Clear
            </button>
                 <button type="submit" 
                    className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
                    
                    >
                   Create
                </button>
                <button type="button" onClick={() => setIsWorkModalOpen(false)} 
                    className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all">
                    Close
                </button>
                
              
            </div>
           </form>
        </div>
       

    
)}


                     </div>
    );
}

export default Register_Client;
