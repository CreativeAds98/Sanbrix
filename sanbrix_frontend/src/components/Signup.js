import React, { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
//import axios from "axios";
import { Link } from "react-router-dom";
import "../styles/signup.css";
import logo from "../assets/logo.png";
import { publicAPI } from "../api/api"; 

const Signup = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirm_password: "",
    terms_agreed: false,
  });
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);


  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await publicAPI.post("/api/auth/signup/", formData);
      setMessage("Signup successful! You can now login.");
      console.log(res.data);
    } catch (err) {
      console.log(err.response.data);
      setMessage(JSON.stringify(err.response.data));
    }
  };

  return (
  <div className="signup-wrapper">
      <div className="signup-frame">
        
       {/* LEFT BRANDING */}
         <div className="signup-left">
          <div className="signup-brand-card">
             <img src={logo} alt="Sanbrix Logo" />
           </div>
         </div>

         {/* RIGHT FORM */}
         <div className="signup-right">
           <h2>Create your Account</h2>

           {message && <p className="signup-message">{message}</p>}

           <form onSubmit={handleSubmit}>
            
             <div className="signup-form-group">
               <label>Username</label>
               <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            <div className="signup-form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="signup-form-group signup-password-wrapper">
              <label>Password</label>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
        
              />
            <span
              className="eye-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
            </div>

            <div className="signup-form-group signup-password-wrapper">
              <label>Confirm Password</label>
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                required
              />
            <span
              className="eye-icon"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            >
              {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
            </div>

            <div className="terms-group">
             
                <input 
                  type="checkbox"
                  name="terms_agreed"
                  checked={formData.terms_agreed}
                  onChange={handleChange}
                />{" "}
                <label className="terms-link-text">
                I agree to terms and conditions
              </label>
            </div>

            <button type="submit" className="signup-btn-primary">
              Sign Up
            </button>
            {/* <button type="submit" className="signubtn-primary" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button> */}
          </form>

          <div className="signup-footer">
            Already have an account?{" "}
            <Link to="/login" className="signup-footer-link">
              Login
            </Link>
          </div>
        </div>
      </div>
     </div>
  );

};

export default Signup;
