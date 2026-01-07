import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

function TelecallerRoute() {
    const isTelecaller = localStorage.getItem("role") === "Telecaller";
  return (
      isTelecaller ? <Outlet /> : <Navigate to={"/"}/>
  )
}

export default TelecallerRoute