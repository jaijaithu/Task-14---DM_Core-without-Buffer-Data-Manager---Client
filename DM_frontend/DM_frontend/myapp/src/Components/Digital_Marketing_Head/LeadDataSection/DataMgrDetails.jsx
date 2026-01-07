import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { FaCalendar, FaClock, FaEnvelope, FaIdCard, FaPhoneAlt, FaTasks, FaTimes, FaUserAlt } from 'react-icons/fa'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import config from '../../../utils/config'
import jsPDF from 'jspdf'

export default function DataMgrDetails({ isOpen, onClose, task, leadId }) {
  const location = useLocation()
  const navigate = useNavigate()
  const userId = localStorage.getItem('user_id')
  const [datMgr, setDatMgr] = useState({})
  const [choices, setChoices] = useState({})

  useEffect(() => {
    const fetchDataManagerDetails = async () => {
      if (!leadId) {
        toast.error('No Lead ID Provided')
        return
      }

      try {
        const endpoints = [
          'get_databank',
          'get_lead_callrecord',
          'get_waste_lead',
          'get_followup_detail',
          'get_followup_history'
        ]

        const requests = endpoints.map(endpoint =>
          axios.get(`${config.baseurl}${endpoint}/?lead_id=${leadId}`)
        )

        const responses = await Promise.all(requests)

        if (responses.every(res => res.status === 200)) {
          setDatMgr({
            dataBank: responses[0].data.data,
            callRecords: responses[1].data.data,
            wasteLeads: responses[2].data.data,
            followupDetails: responses[3].data.data,
            followupHistory: responses[4].data.data,
          })
        } else {
          toast.error('Error occurred while loading data')
        }
      } catch (error) {
        console.error('Error fetching DataManager details:', error)
        toast.error('Error while fetching the data')
      }
    }
    fetchDataManagerDetails()
  }, [leadId])

  const handleChoice = (id, value) => {
    setChoices(prev => ({ ...prev, [id]: value }))
  }

  const handleUpdate = async () => {
    if (!datMgr.wasteLeads?.length) return

    try {
      const updatePromises = datMgr.wasteLeads.map(item => {
        const choice = choices[item.id]
        let newConfirmation = item.confirmation // default: no change

        if (choice === "Confirm") newConfirmation = 1
        if (choice === "Remove") newConfirmation = 0

        return axios.post(`${config.baseurl}waste_lead_update/${item.id}`, {
          confirmation: newConfirmation
        })
      })

      await Promise.all(updatePromises)

      // Update local state to reflect changes immediately
      setDatMgr(prev => ({
        ...prev,
        wasteLeads: prev.wasteLeads.map(item => ({
          ...item,
          confirmation: choices[item.id] === "Confirm" ? 1 : choices[item.id] === "Remove" ? 0 : item.confirmation
        }))
      }))

      setChoices({})
      toast.success("Waste lead confirmations updated!")
    } catch (error) {
      console.error(error)
      toast.error("Failed to update waste leads")
    }
  }

  const leadInfo = datMgr.dataBank?.[0] || {}

  const handlePdfPreview = () => {
    try {
      const pdfContent = document.getElementById("pdfContent");
      if (!pdfContent) {
        alert("No content available for PDF preview.");
        return;
      }

      const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 40;
      const columnGap = 20;
      const leftColumnWidth = (pageWidth - 2 * margin - columnGap) / 3;
      const rightColumnWidth = (pageWidth - 2 * margin - columnGap) * 2 / 3;

      let yLeft = 50;
      let yRightLeft = 50;
      let yRightRight = 50;

      const writeText = (text, x, y, maxWidth, fontSize = 12, isBold = false) => {
        doc.setFont("helvetica", isBold ? "bold" : "normal");
        doc.setFontSize(fontSize);
        const lines = doc.splitTextToSize(text, maxWidth);
        doc.text(lines, x, y);
        return lines.length * (fontSize + 4);
      };

      // --- LEFT PANEL ---
      const leftPanel = pdfContent.querySelector(".left-panel");
      if (leftPanel) {
        leftPanel.querySelectorAll("h2, h3, h4, p, li").forEach(el => {
          if (!el.innerText.trim() || el.tagName === "INPUT") return;

          const text = el.innerText.trim();
          let fontSize = el.tagName === "H2" ? 16 : el.tagName === "H3" ? 14 : el.tagName === "H4" ? 13 : 12;
          let isBold = ["H2", "H3", "H4"].includes(el.tagName);
          let extraSpace = el.tagName === "H2" ? 16 : el.tagName === "H3" ? 12 : el.tagName === "H4" ? 10 : 0;

          yLeft += extraSpace;
          yLeft += writeText(text, margin, yLeft, leftColumnWidth, fontSize, isBold);
        });
      }

      // --- RIGHT PANEL ---
      const rightPanel = pdfContent.querySelector(".right-panel");
      if (rightPanel) {
        // Nested Left (FollowUps + History)
        const rightNestedLeft = rightPanel.querySelector(".grid-cols-1.md\\:grid-cols-2 > div:first-child");
        if (rightNestedLeft) {
          rightNestedLeft.querySelectorAll("h3, h4, p, li").forEach(el => {
            if (!el.innerText.trim() || el.tagName === "INPUT") return;

            const text = el.innerText.trim();
            let fontSize = el.tagName === "H3" ? 14 : el.tagName === "H4" ? 13 : 12;
            let isBold = ["H3", "H4"].includes(el.tagName);
            let extraSpace = el.tagName === "H3" ? 12 : el.tagName === "H4" ? 10 : 0;

            yRightLeft += extraSpace;
            yRightLeft += writeText(text, margin + leftColumnWidth + columnGap, yRightLeft, rightColumnWidth / 2, fontSize, isBold);
          });
        }

        // Nested Right (Lead Collected By, Allocated To, Waste Leads)
        const rightNestedRight = rightPanel.querySelector(".grid-cols-1.md\\:grid-cols-2 > div:last-child");
        if (rightNestedRight) {
          // Lead Collected By / Allocated To
          rightNestedRight.querySelectorAll("h3, h4, p, li").forEach(el => {
            if (!el.innerText.trim() || el.tagName === "INPUT") return;
            const text = el.innerText.trim();
            let fontSize = el.tagName === "H3" ? 14 : el.tagName === "H4" ? 13 : 12;
            let isBold = ["H3", "H4"].includes(el.tagName);
            let extraSpace = el.tagName === "H3" ? 12 : el.tagName === "H4" ? 10 : 0;

            yRightRight += extraSpace;
            yRightRight += writeText(text, margin + leftColumnWidth + columnGap + rightColumnWidth / 2, yRightRight, rightColumnWidth / 2, fontSize, isBold);
          });

          // Add Waste Leads with confirmation text
          if (datMgr.wasteLeads?.length) {
            datMgr.wasteLeads.forEach(item => {
              yRightRight += writeText(`Waste Lead Reason: ${item.reason || "N/A"}`, margin + leftColumnWidth + columnGap + rightColumnWidth / 2, yRightRight, rightColumnWidth / 2, 12, true);
              let confirmationText = item.confirmation === 1 ? "Waste Confirmed" : item.confirmation === 0 ? "Waste Not Confirmed" : "Pending";
              yRightRight += writeText(`Confirmation: ${confirmationText}`, margin + leftColumnWidth + columnGap + rightColumnWidth / 2, yRightRight, rightColumnWidth / 2);
              yRightRight += 6;
            });
          }
        }
      }

      doc.output("dataurlnewwindow");
    } catch (error) {
      console.error("Error generating PDF preview:", error);
      alert("An error occurred while generating the PDF preview.");
    }
  };


  if (!isOpen || !task) return null

  return (
    <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4'>
      <div className='bg-[#191c24] rounded-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto p-6'>
        <div className='flex justify-between items-center mb-4 bg-[#191c24] z-10'>
          <h2>Waste Leads</h2>
        </div>

        <div id='pdfContent' className='flex flex-col md:flex-row gap-6 p-4'>
          {/* Left Panel */}
          <div className="left-panel w-full md:w-1/3 space-y-6">
            <div className='bg-gray-900 rounded-xl p-6 border border-gray-700 shadow'>
              <FaIdCard className='text-3xl text-indigo-500' />
              <div>
                <h2 className='font-semibold text-lg'>{leadInfo.lead?.name || 'N/A'}</h2>
                <p className='flex items-center gap-2 text-gray-300'>
                  <FaEnvelope /> {leadInfo.lead?.email}
                </p>
                <p className='flex items-center gap-2 text-gray-300'>
                  <FaPhoneAlt /> {leadInfo.lead?.contact}
                </p>
              </div>
            </div>

            <div>
              <p className='flex items-center gap-2 text-gray-300'>
                <FaUserAlt /> Client: {leadInfo.lead?.client_name}
              </p>
              <p className='flex items-center gap-2 text-gray-300'>
                <FaTasks /> Lead Collected For: {leadInfo.lead?.lead_category_name}
              </p>
            </div>

            <button
              onClick={() => navigate(-1)}
              className='mt-4 flex items-center gap-2 text-indigo-500 hover:font-medium'
            >
              Back
            </button>

            {/* Collected Details */}
            <div className='bg-gray-900 rounded-xl p-6 border border-gray-700 shadow'>
              <h3 className='font-semibold text-lg mb-2'>Collected Details</h3>
              {leadInfo.lead?.details?.length ? (
                <ul className='list-disc pl-5 space-y-1 text-gray-300'>
                  {leadInfo.lead.details.map(items => (
                    <li key={items.id}>
                      <span className='font-medium'>{items.field_name}:</span> {items.field_data}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className='text-gray-500'>No Collected details available</p>
              )} 
            </div>

          </div>

          {/* Right Panel */}
          <div className="right-panel flex-1 bg-gray-900 rounded-xl p-6 border border-gray-700 shadow text-white">
            {/* Active Panel */}
            <div className="border-b mb-6 pd-4">
              <h3 className="text-lg font-semibold mb-2 border-b border-gray-600">
                Active Panel
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Side */}
                <div className="first-child space-y-6">
                  {/* Followup Track */}
                  <div>
                    <h4 className="font-semibold mb-2">FollowUp Track</h4>
                    {datMgr.followupDetails?.length ? (
                      (() => {
                        const validFollowup = datMgr.followupDetails.filter(
                          (item) =>
                            item.next_followup_date &&
                            item.response_date &&
                            item.response_status &&
                            item.telecaller?.emp_name
                        )

                        return validFollowup.length ? (
                          <div className="space-y-3">
                            {validFollowup.map((items, id) => (
                              <div key={id} className="p-3 bg-gray-700/40 rounded-lg border border-gray-600">
                                <p className="font-medium">Next FollowUp: {items.next_followup_date}</p>
                                <p className="font-medium">Response Date: {items.response_date}</p>
                                <p className="font-medium">Status: {items.response_status}</p>
                                <p className="font-medium">Telecaller: {items.telecaller?.emp_name || "N/A"}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-gray-400">No Followup Details</p>
                        )
                      })()
                    ) : (
                      <p className="text-gray-400">No Followup Details</p>
                    )}
                  </div>

                  {/* Followup History */}
                  <div>
                    <h4 className="font-semibold mb-2">FollowUp History</h4>
                    {datMgr.followupHistory?.length ? (
                      <div className="grid grid-cols-1 gap-3 mt-2">
                        {datMgr.followupHistory.map((items, id) => (
                          <div key={id} className="p-3 bg-gray-700/40 rounded-lg border border-gray-600">
                            <p className="font-medium">Allocated On: {items.allocated_date}</p>
                            <p className="font-medium">Assigned To: {items.telecaller_name}</p>
                            <p className="font-medium">Note: {items.note}</p>
                            <p className="font-medium">Final Status: {items.final_status}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 mt-2">No Follow up history</p>
                    )}
                  </div>
                </div>

                {/* Right Side */}
                <div className="last-child space-y-6">
                  {/* Lead Collected By */}
                  <div>
                    <h4 className="font-semibold mb-2">Lead Collected By</h4>
                    <div className="p-3 bg-gray-700/40 rounded-lg border border-gray-600">
                      <p className='flex space-x-3'>
                        <FaUserAlt />{datMgr.wasteLeads?.[0]?.assignment?.databank?.lead?.collected_by_name || "N/A"}
                      </p>
                      <p className='flex space-x-3'>
                        <FaCalendar />{datMgr.wasteLeads?.[0]?.assignment?.databank?.lead?.added_date || "N/A"}
                      </p>
                      <p className="flex items-center space-x-2">
                        <FaClock />
                        <span>
                          {datMgr.wasteLeads?.[0]?.assignment?.databank?.lead?.added_time
                            ? datMgr.wasteLeads[0].assignment.databank.lead.added_time.slice(0, 5)
                            : "N/A"}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Lead Allocated To */}
                  <div>
                    <h4 className="font-semibold mb-2">Lead Allocated To</h4>
                    <div className="p-3 bg-gray-700/40 rounded-lg border border-gray-600">
                      <p className='flex items-center space-x-3'>
                        <FaUserAlt />{datMgr.wasteLeads?.[0]?.assignment?.telecaller_name || "N/A"}
                      </p>
                      <p className='flex items-center space-x-3'>
                        <FaCalendar />{datMgr.wasteLeads?.[0]?.assignment?.assign_date || "N/A"}
                      </p>
                      <p className='flex items-center space-x-3'>
                        <FaClock />{datMgr.wasteLeads?.[0]?.assignment?.allocate_time
                          ? datMgr.wasteLeads?.[0]?.assignment?.allocate_time.slice(0, 5)
                          : "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Waste Leads */}
                  <div>
                    <h4 className="font-semibold mb-2">Waste Leads Details</h4>
                    {datMgr.wasteLeads?.length ? (
                      <div className="space-y-3">
                        {datMgr.wasteLeads.map((item, id) => (
                          <div key={item.id} className="p-3 bg-gray-700/40 rounded-lg border border-gray-600">
                            <p className="font-medium">Waste Marked Date: {item.waste_marked_date || "N/A"}</p>
                            <p className="font-medium">Reason: {item.reason || "N/A"}</p>
                            <p className="font-medium">Confirmation: {item.confirmation}</p>

                            {/* Radio Buttons */}
                            <div className="mt-3 flex space-x-6 justify-center items-center text-center">
                              <label className="flex items-center space-x-1 border border-green-600 text-green-600 p-1 rounded-lg">
                                <input
                                  type="radio"
                                  name={`choice-${item.id}`}
                                  value="Confirm"
                                  checked={choices[item.id] === "Confirm"}
                                  onChange={() => handleChoice(item.id, "Confirm")}
                                />
                                <span>Confirm</span>
                              </label>

                              <label className="flex items-center space-x-1 border border-red-600 text-red-600 p-1 rounded-lg">
                                <input
                                  type="radio"
                                  name={`choice-${item.id}`}
                                  value="Remove"
                                  checked={choices[item.id] === "Remove"}
                                  onChange={() => handleChoice(item.id, "Remove")}
                                />
                                <span>Remove</span>
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400">No Waste Leads Available</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className='flex space-x-2 justify-center items-center text-center'>
          <button onClick={handlePdfPreview} className="bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600">
            PDF Preview
          </button>
          <button onClick={onClose} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
            Close
          </button>
          <button onClick={handleUpdate} className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600">
            Update
          </button>
        </div>
      </div>
    </div>
  )
}
