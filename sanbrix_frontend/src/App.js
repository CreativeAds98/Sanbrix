// import React from "react";
// import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
// // Import your components
// import Signup from "./components/Signup";
// import Login from "./components/Login";
// import Dashboard from "./components/dashboard";
// import Main from "./components/main";
// import Accounts from "./components/accounts";
// import Admin from "./components/admin";
// import HR from "./components/hr";
// import CEO from "./components/ceo";
// import Secretary from "./components/secretary";
// import ProtectedRoute from "./routes/protectedroutes";

// function App() {
//   return (
//     <Router>
//       <Routes>
//         {/* --- PUBLIC ROUTES --- */}
//         <Route path="/" element={<Signup />} />
//         <Route path="/signup" element={<Signup />} />
//         <Route path="/login" element={<Login />} />

//         {/* --- PROTECTED ROUTES (Based on Django Roles) --- */}
        
//         {/* Admin Only */}
//        <Route path="/admin" element={
//         <ProtectedRoute allowedRoles={["ADMIN"]}>
//           <Admin />
//         </ProtectedRoute>
//       } />

//       <Route path="/ceo" element={
//         <ProtectedRoute allowedRoles={["CEO"]}>
//           <CEO />
//         </ProtectedRoute>
//       } />

//       <Route path="/hr" element={
//         <ProtectedRoute allowedRoles={["HR"]}>
//           <HR />
//         </ProtectedRoute>
//       } />

//       <Route path="/accounts" element={
//         <ProtectedRoute allowedRoles={["ACCOUNTS"]}>
//           <Accounts />
//         </ProtectedRoute>
//       } />

//       <Route path="/secretary" element={
//         <ProtectedRoute allowedRoles={["SECRETARY"]}>
//           <Secretary />
//         </ProtectedRoute>
//       } />

//       <Route path="/dashboard" element={
//         <ProtectedRoute allowedRoles={["ADMIN","CEO","HR","ACCOUNTS","SECRETARY"]}>
//           <Dashboard />
//         </ProtectedRoute>
//       } />

//       <Route path="/main" element={
//         <ProtectedRoute allowedRoles={["ADMIN","CEO","HR","ACCOUNTS","SECRETARY"]}>
//           <Main />
//         </ProtectedRoute>
//       } />


//         {/* Catch-all: Redirect unknown pages to login */}
//         <Route path="*" element={<Navigate to="/login" />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;

import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Signup from "./components/Signup";
import Login from "./components/Login";
import Dashboard from "./components/dashboard";
import Main from "./components/main";

import Admin from "./components/admin";
import HR from "./components/hr";
import CEO from "./components/ceo";
import Secretary from "./components/secretary";
import ProtectedRoute from "./routes/protectedroutes";
import Accounts from "./components/accounts";
import DetailedBilling from "./components/detailedbilling"

function App() {
  return (
    <Router>
      <Routes>

        {/* ---------- PUBLIC ---------- */}
        <Route path="/" element={<Signup />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        {/* ---------- ADMIN ---------- */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <Admin />
          </ProtectedRoute>
        } />

        {/* ---------- MANAGEMENT ---------- */}
        <Route path="/ceo" element={
          <ProtectedRoute allowedRoles={["CEO"]}>
            <CEO />
          </ProtectedRoute>
        } />

        <Route path="/hr" element={
          <ProtectedRoute allowedRoles={["HR"]}>
            <HR />
          </ProtectedRoute>
        } />

        <Route path="/secretary" element={
          <ProtectedRoute allowedRoles={["SECRETARY"]}>
            <Secretary />
          </ProtectedRoute>
        } />

        {/* ---------- ACCOUNTS ---------- */}
        <Route path="/accounts" element={
          <ProtectedRoute allowedRoles={["ACCOUNTS_HEAD","ACCOUNTS_L2","ACCOUNTS_L1"]}>
            <Accounts />
          </ProtectedRoute>
        } />

        {/* ---------- COMMON ---------- */}
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={[
            "ADMIN","CEO","HR",
            "ACCOUNTS_HEAD","ACCOUNTS_L1","ACCOUNTS_L2",
            "SECRETARY"
          ]}>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/detailedBilling" element={
          <ProtectedRoute allowedRoles={[
            "ADMIN","CEO","HR",
            "ACCOUNTS_HEAD","ACCOUNTS_L1","ACCOUNTS_L2",
            "SECRETARY"
          ]}>
            <DetailedBilling />
          </ProtectedRoute>
        } />

        <Route path="/main" element={
          <ProtectedRoute allowedRoles={[
            "ADMIN","CEO","HR",
            "ACCOUNTS_HEAD","ACCOUNTS_L1","ACCOUNTS_L2",
            "SECRETARY"
          ]}>
            <Main />
          </ProtectedRoute>
        } />

        {/* ---------- FALLBACK ---------- */}
        <Route path="*" element={<Navigate to="/login" />} />

      </Routes>
    </Router>
  );
}

export default App;
