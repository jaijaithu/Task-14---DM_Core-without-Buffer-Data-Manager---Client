import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

function ExecutiveRoute() {
    const isExecutive = localStorage.getItem("role") === "Executive";
  return (
      isExecutive ? <Outlet /> : <Navigate to={"/"}/>
  )
}

export default ExecutiveRoute