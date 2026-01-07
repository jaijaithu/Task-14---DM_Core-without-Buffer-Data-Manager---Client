import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Executive_sidebar from '../Executive_sidebar'
import Executive_topbar from '../Executive_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { FaPlus, FaTrash } from 'react-icons/fa'
import axios from 'axios'
import {toast} from 'react-toastify'
import config from '../../../utils/config'

export default function Executive_LeadDailyWork() {
    const navigate = useNavigate()
    const location = useLocation()
    const selectedTask = location.state?.task
    console.log('Selected Task',selectedTask)
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [files, setFiles] = useState([])
    const [remarks, setRemarks] = useState('')
    const [achievedTarget, setAchievedTarget] = useState('')
    const [selectedPlatforms, setSelectedPlatforms] = useState([]) 
    const [urlErrors, setUrlErrors] = useState({});
    const [promotionScreenshots, setPromotionScreenshots] = useState({})
    console.log(selectedTask)
    const [promotions, setPromotions] = useState([]);

    useEffect(() => {
    if (selectedTask) {
        const platforms = [
        { name: 'Instagram', key: 'instagram_target' },
        { name: 'Facebook', key: 'facebook_target' },
        { name: 'Twitter', key: 'twitter_target' }
        ];

        const updatedTargets = platforms
        .filter(p => selectedTask[p.key] > 0)
        .map(p => ({
            platform: p.name,
            target: selectedTask[p.key], // Use value from main object
            achieved: '',
            urls: [''],
            remarks: ''
        }));

        setPromotions(updatedTargets);
    }
    }, [selectedTask]);

    console.log('promotions',promotions)
    const handlePromotionChange = (platform, field, value) => {
        const updated = promotions.map(item =>
            item.platform === platform ? { ...item, [field]: value } : item
        )
        setPromotions(updated)
    }

    const handleUrlChange = (platform, urlIndex, value) => {
        const urlPattern = /^(https?:\/\/)([\w\-]+\.)+[\w\-]{2,}(\/[\w\-._~:/?#[\]@!$&'()*+,;=]*)?$/i

        // Update URLs
        const updated = promotions.map(item => {
        if (item.platform === platform) {
            const newUrls = [...item.urls]
            newUrls[urlIndex] = value
            return { ...item, urls: newUrls }
        }
        return item
        })
        setPromotions(updated)

        // Validate and set error
        setUrlErrors(prev => {
        const platformErrors = prev[platform] ? { ...prev[platform] } : {};
        if (value && !urlPattern.test(value)) {
            if(!platformErrors[urlIndex]){
                toast.warning('invalid URL')
            }
            platformErrors[urlIndex] = 'Invalid URL (must start with http:// or https://)';
        } else {
            delete platformErrors[urlIndex];
        }
        return { ...prev, [platform]: platformErrors };
        });
    }

    const addUrlRow = (platform) => {
        const updated = promotions.map(item =>
            item.platform === platform
                ? { ...item, urls: [...item.urls, ''] }
                : item
        )
        setPromotions(updated)
    }

    const removeUrlRow = (platform, urlIndex) => {
        const updated = promotions.map(item => {
            if (item.platform === platform) {
                const newUrls = [...item.urls]
                newUrls.splice(urlIndex, 1)
                return { ...item, urls: newUrls }
            }
            return item
        })
        setPromotions(updated)
    }

    const handleFileChange = (e) => {
        setFiles([...e.target.files])
    }

    const handleScreenshotChange = (platform, e) => {
        setPromotionScreenshots(prev => ({
            ...prev,
            [platform]: [...e.target.files]
        }))
    }

    const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        const formData = new FormData();

        // Add basic fields
        formData.append('task_name', selectedTask.client_task_name);
        formData.append('date', date);
        formData.append('title', title);
        formData.append('description', description);
        formData.append('achieved_target', achievedTarget);
        formData.append('remarks', remarks);
        formData.append('promotions', JSON.stringify(promotions));
        formData.append('work_assign_id', selectedTask.work_assign);
        formData.append('task_assign_id', selectedTask.id);

        // Handle category
        const firstCategoryId = (selectedTask.lead_categories && selectedTask.lead_categories.length > 0)
        ? selectedTask.lead_categories[0].id
        : null;

        if (firstCategoryId) {
        formData.append('is_category', 'true');
        formData.append('category_assign_id', firstCategoryId);
        } else {
        formData.append('is_category', 'false');
        }

        // Add files
        files.forEach((file) => formData.append('files', file));

        // Add promotion screenshots by platform
        Object.entries(promotionScreenshots).forEach(([platform, screenshots]) => {
        screenshots.forEach((file) => {
            formData.append(`screenshots_${platform}`, file);
        });
        });

        // 🔍 Log to check what’s sent (very useful for debug)
        console.log('Submitting Daily Work:', {
        task_name: selectedTask.client_task_name,
        date,
        title,
        description,
        achieved_target: achievedTarget,
        remarks,
        promotions,
        work_assign_id: selectedTask.work_assign,
        task_assign_id: selectedTask.id,
        is_category: firstCategoryId ? 'true' : 'false',
        category_assign_id: firstCategoryId,
        files_count: files.length,
        promotionScreenshots: Object.fromEntries(
            Object.entries(promotionScreenshots).map(([platform, arr]) => [platform, arr.length])
        ),
        });

        // Submit to backend
        await axios.post(`${config.baseurl}daily_work/`, formData);
        toast.success('✅ Daily work added successfully!');
        setTimeout(() => {
            navigate('/executive_add_lead_dailywork',{state: {task: selectedTask, leadCategoryId:selectedTask.lead_categories?.[0]?.id}});
        }, 1000);

    } catch (error) {
        console.error('❌ Submit failed:', error);
        if (error.response?.data?.error) {
        toast.error(`Error: ${error.response.data.error}`);
        } else {
        toast.error('Failed to submit daily work.');
        }
    }
    };

  return (
    <div className='flex'>
        <div className='md:52 md:fixed h-screen bg-gray-800'>
            <Executive_sidebar/>
        </div>
        <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
            <Executive_topbar/>
            <Breadcrumb
                items={[
                    {label: "Work Section", path: "/executive_worksection"},
                    {label: "Ongoing Works", path: "/executive_ongoing_work"},
                    {label: "Add Daily Works", path: "/executive_add_lead_dailywork"},
                ]}
            />

                <div className='p-4 text-white'>
                    <form onSubmit={handleSubmit} className='bg-[#191c24] rounded-xl max-w-5xl m-auto p-6 space-y-4'>
                        <h2 className='text-xl font-semibold'>Daily Works</h2>
                        {selectedTask ? (
                            <>
                                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                                    <div>
                                        <label className='block mb-1 font-semibold'>Task Name</label>
                                        <input type="text" readOnly value={selectedTask.client_task_name} className='w-full p-2 rounded bg-gray-700'/>
                                    </div>
                                    <div>
                                        <label className='block mb-1 font-semibold'>Lead Category</label>
                                        <input type="text" readOnly 
                                            value={
                                                selectedTask.lead_categories && selectedTask.lead_categories.length > 0
                                                    ? selectedTask.lead_categories.map(c => c.name).join(', ')
                                                    : ''
                                            }
                                            className='w-full p-2 rounded bg-gray-700'/>
                                    </div>
                                    <div>
                                        <label className='block mb-1 font-semibold'>Date</label>
                                        <input type="date" value={date} readOnly className='w-full p-2 rounded bg-gray-700'/>
                                    </div>
                                </div>
                                <div>
                                    <label className='block mb-1 font-semibold'>Title</label>
                                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className='w-full p-2 rounded bg-gray-700'/>
                                </div>
                                <div>
                                    <label className='block mb-1 font-semibold'>Daily Works</label>
                                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} className='w-full p-2 rounded bg-gray-700' rows={4}/>
                                </div>
                                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                    <div>
                                        <label className='block mb-1 font-semibold'>Target</label>
                                        <input type="number" value={achievedTarget} onChange={(e) => setAchievedTarget(e.target.value)} className='w-full p-2 rounded bg-gray-700'/>
                                    </div>
                                    <div>
                                        <label className='block mb-1 font-semibold'>Files</label>
                                        <input type="file" multiple onChange={handleFileChange} className='w-full p-2 rounded bg-gray-700'/>
                                    </div>
                                </div>
                                <h3 className='text-lg font-semibold mt-4'>Social Media Promotions</h3>
                                <div className='grid grid-cols-2 md:grid-cols-3 gap-4 mb-4'>
                                    {promotions.map((task, index) => (
                                        <label key={task.platform} className='flex items-center space-x-2'>
                                            <input
                                                type="checkbox"
                                                checked={selectedPlatforms.includes(task.platform)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedPlatforms(prev => [...prev, task.platform])
                                                    } else {
                                                        setSelectedPlatforms(prev => prev.filter(p => p !== task.platform))
                                                    }
                                                }}
                                            />
                                            <span>{task.platform}</span>
                                        </label>
                                    ))}
                                </div>

                                {promotions
                                    .filter(item => selectedPlatforms.includes(item.platform))
                                    .map((item) => (
                                        <div key={item.platform} className='border border-gray-600 p-3 rounded mb-2'>
                                            <div className='mb-2'>
                                                <label className='block mb-1 font-semibold'>Platform</label>
                                                <input type="text" readOnly value={item.platform} className='w-full p-2 rounded bg-gray-700'/>
                                            </div>
                                            <div className='mb-2'>
                                                <label className='block mb-1 font-semibold'>Achieved Promotion</label>
                                                <input
                                                    type="text"
                                                    value={item.achieved}
                                                    onChange={(e) => handlePromotionChange(item.platform, 'achieved', e.target.value)}
                                                    className='w-full p-2 rounded bg-gray-700'
                                                />
                                                {parseInt(item.achieved) === parseInt(item.target) && (
                                                    <p className='text-green-500 text-sm mt-1 font-semibold'>🎯 Target Achieved!</p>
                                                )}
                                                {parseInt(item.achieved) > parseInt(item.target) && (
                                                    <p className='text-blue-400 text-sm mt-1 font-semibold'>✅ Exceeded Target</p>
                                                )}
                                                {parseInt(item.achieved) < parseInt(item.target) && (
                                                    <p className='text-yellow-400 text-sm mt-1 font-semibold'>🚀 Keep Going...</p>
                                                )}
                                            </div>
<div className='mb-2'>
  <label className='block mb-1 font-semibold'>URLs</label>
  {item.urls.map((url, urlIndex) => (
    <div key={urlIndex} className='flex items-start mb-1'>
      <div className='w-full'>
        <input
          type="text"
          value={url}
          onChange={(e) => handleUrlChange(item.platform, urlIndex, e.target.value)}
          className='w-full p-2 rounded bg-gray-700'
        />
        {urlErrors[item.platform]?.[urlIndex] && (
          <p className='text-red-500 text-sm mt-1'>
            {urlErrors[item.platform][urlIndex]}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => removeUrlRow(item.platform, urlIndex)}
        className='ml-2 text-red-500 mt-2'
      >
        <FaTrash />
      </button>
    </div>
  ))}
  <button
    type="button"
    onClick={() => addUrlRow(item.platform)}
    className='mt-1 text-green-500 flex items-center'
  >
    <FaPlus className='mr-1' /> Add URL
  </button>
</div>
                                            <div className='mb-2'>
                                                <label className='block mb-1 font-semibold'>Upload Screenshort</label>
                                                <input
                                                    type="file"
                                                    multiple
                                                    onChange={(e) => handleScreenshotChange(item.platform, e)}
                                                    className='w-full p-2 rounded bg-gray-700'
                                                />
                                            </div>
                                            <div className='mb-2'>
                                                <label className='block mb-1 font-semibold'>Remarks</label>
                                                <input
                                                    type="text"
                                                    value={item.remarks}
                                                    onChange={(e) => handlePromotionChange(item.platform, 'remarks', e.target.value)}
                                                    className='w-full p-2 rounded bg-gray-700'
                                                />
                                            </div>
                                        </div>
                                    ))}
                                <button type="submit" className='mt-4 w-full bg-blue-500 hover:bg-blue-600 text-white p-2 rounded'>
                                    Submit
                                </button>
                            </>
                        ) : (
                            <div className='text-red-500'>No Ongoing Task found</div>
                        )}
                    </form>
                </div>
        </div>
    </div>
  )
}
