import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.removeItem("access");
    localStorage.removeItem("role");
    localStorage.removeItem("user_id");
    navigate("/");
  }, [navigate]);

  return null;
}

export default Logout;
