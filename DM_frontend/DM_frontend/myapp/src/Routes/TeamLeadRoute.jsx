import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

function TeamLeadRoute() {
    const isTeamLead = localStorage.getItem("role") === "Team_Lead";
  return (
      isTeamLead ? <Outlet /> : <Navigate to={"/"}/>
  )
}

export default TeamLeadRoute