import { Navigate } from "react-router-dom";
import axios from "axios";
import { useEffect, useState } from "react";

const PrivateRoute = ({ children }) => {
  const [auth, setAuth] = useState(null); // null = loading

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/auth/me", { withCredentials: true })
      .then((res) => {
        setAuth(res.data.authenticated);
      })
      .catch(() => {
        setAuth(false);
      });
  }, []);

  if (auth === null) return null; // hoặc loading spinner

  return auth ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute;
