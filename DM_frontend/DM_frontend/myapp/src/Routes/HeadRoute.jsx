import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

function HeadRoute() {
    const isHead = localStorage.getItem("role") === "Digital_Marketing_Head";
  return (
      isHead ? <Outlet /> : <Navigate to={"/"}/>
  )
}

export default HeadRoute