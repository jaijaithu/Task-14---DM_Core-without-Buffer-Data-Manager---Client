import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

function AdminRoute() {
    const isAdmin = localStorage.getItem("role") === "Admin";
  return (
      isAdmin ? <Outlet /> : <Navigate to={"/"}/>
  )
}

export default AdminRoute