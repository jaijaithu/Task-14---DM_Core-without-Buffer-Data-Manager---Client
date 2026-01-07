import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

function DataManagerRoute() {
    const isManager = localStorage.getItem("role") === "Data_Manager";
  return (
      isManager ? <Outlet /> : <Navigate to={"/"}/>
  )
}

export default DataManagerRoute