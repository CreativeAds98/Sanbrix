import React, { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
//import axios from "axios";
import { Link } from "react-router-dom";
import "../styles/Auth.css";
import logo from "../assets/logo.png";
// import main from "./main";
import { useNavigate } from "react-router-dom";
import { publicAPI } from "../api/api";  

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  console.log("🔥 LOGIN CLICKED");
  setLoading(true);
  setMessage("");
  delete publicAPI.defaults.headers.common["Authorization"];

  try {
    // 🧹 clear old auth (important after DB change)
    localStorage.clear();

    const res = await publicAPI.post(
      "/login/",
      formData
    );
    console.log("Login response:", res.data);

    // ✅ store tokens
    localStorage.setItem("access_token", res.data.access);
localStorage.setItem("refresh_token", res.data.refresh);

if (res.data.role) {
  localStorage.setItem("role", res.data.role.toUpperCase());
}

if (res.data.email) {
  localStorage.setItem("email", res.data.email);
}

    // ✅ attach token for future API calls
    publicAPI.defaults.headers.common["Authorization"] =
      `Bearer ${res.data.access}`;

    setMessage("Login successful!");

    navigate("/main");

  } catch (err) {
    console.error(err);
    setMessage("Invalid email or password");
  } finally {
    setLoading(false);
  }
};


//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setMessage("");

//     try {
//         const res = await axios.post(
//             "http://127.0.0.1:8000/api/login/",
//             formData
//         );

//         // SAFE CHECK: Check if the response exists before reading it
//         if (res && res.data) {
//             localStorage.setItem("access_token", res.data.access);
//             localStorage.setItem("refresh_token", res.data.refresh);
//             localStorage.setItem("role", res.data.role);

//             setMessage("Login successful!");

//             const userRole = res.data.role;

//             if (userRole === "ADMIN") {
//                 navigate("/admin");
//             } else if (userRole === "CEO") {
//                 navigate("/ceo");
//             } else if (userRole === "HR") {
//                 navigate("/hr");
//             } else if (userRole === "ACCOUNTS") {
//                 navigate("/accounts");
//             } else if (userRole === "SECRETARY") {
//                 navigate("/secretary");
//             } else {
//                 navigate("/main");
//             }
//         }
//     } catch (err) {
//         // If the backend is turned off or blocked, this code runs
//         console.error("The error is:", err);
        
//         // This line checks if the backend sent a specific error message
//         const errorMessage = err.response?.data?.detail || "Could not connect to the server.";
//         setMessage(errorMessage);
//     } finally {
//         setLoading(false);
//     }
// };

  return (
    <div className="auth-wrapper">
        <div className="auth-frame">
      <div className="auth-left">
        <div className="brand-card">
          <img src={logo} alt="Sanbrix Logo" />
        </div>
      </div>

      <div className="auth-right">
        <h2>Login Your Account</h2>

        {message && <p className="auth-message">{message}</p>}

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
            
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group password-wrapper">
            <label>Password</label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <span className="login-eye-icon"
              onClick={() => setShowPassword(!showPassword)}>
                          {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </span>
          </div>

          <div className="forgot-link">
            <Link to="/forgot-password" className="forgot-link-text">Forgot password?</Link>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="auth-footer">
          Not Registered Yet? <Link to="/signup" className="auth-footer-link">Create an account</Link>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Login;
