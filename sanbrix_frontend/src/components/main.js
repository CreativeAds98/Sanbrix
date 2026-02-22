import React, { useEffect, useState } from "react";
import { Navbar, Nav, Container, Alert } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import logo from "../assets/logo.png";
import {privateAPI} from "../api/api";
import "../styles/main.css";

function Main() {
  const [dateTime, setDateTime] = useState(new Date());
  const [overdueTasks, setOverdueTasks] = useState([]);

  /* ===================== CLOCK ===================== */
  useEffect(() => {
    const timer = setInterval(() => {
      setDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  /* ===================== FETCH OVERDUE TASKS ===================== */
useEffect(() => {
  const fetchOverdueTasks = async () => {
    try {
      const res = await privateAPI.get("/tasks/overdue/");
      setOverdueTasks(res.data);
    } catch (err) {
      console.error("Failed to fetch overdue tasks", err);
    }
  };

  fetchOverdueTasks();
}, []);


  return (
    <>
      {/* ===================== NAVBAR ===================== */}
      <Navbar
        sticky="top"
        variant="dark"
        expand="lg"
        style={{
          background:
            "linear-gradient(135deg, #3E2415 0%, #5D361F 35%, #E8D9A8 50%, #5D361F 65%, #E8D9A8 100%)",
          zIndex: 1000,
        }}
      >
        <Container>
          <Navbar.Toggle />
          <Navbar.Collapse>
            <Nav className="fw-bold">
              <Nav.Link href="/admin">Admin</Nav.Link>
              <Nav.Link href="/dashboard">CostAccounting</Nav.Link>
              <Nav.Link href="/accounts">Accounts</Nav.Link>
              <Nav.Link href="/hr">HR</Nav.Link>
              <Nav.Link href="/ceo">CEO</Nav.Link>
              <Nav.Link href="/secretary">Secretary</Nav.Link>
            </Nav>
          </Navbar.Collapse>

          <div className="ms-auto text-center text-white">
            <Navbar.Brand href="/" className="d-inline">
              <img
                src={logo}
                alt="Sanbrix Logo"
                style={{ height: "28px" }}
              />
            </Navbar.Brand>

            <div style={{ fontSize: "14px", fontWeight: "bold" }}>
              {dateTime.toLocaleTimeString()}
            </div>
            <div style={{ fontSize: "12px" }}>
              {dateTime.toLocaleDateString(undefined, {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </div>
          </div>
        </Container>
      </Navbar>

      {/* ===================== CONTENT ===================== */}
      <div className="page-content text-center pt-4">
        <h2 className="fw-bold">Task for the Day</h2>
        <p className="px-3">
          Review priorities, monitor deadlines, and ensure all
          accounting responsibilities are completed on time.
        </p>

        {/* ===================== OVERDUE ALERT ===================== */}
        {overdueTasks.length > 0 && (
          <Alert
            variant="danger"
            className="mx-auto mt-4"
            style={{ maxWidth: "700px" }}
          >
            <Alert.Heading>⚠️ Overdue Tasks</Alert.Heading>
            <ul>
              {overdueTasks.map((t, i) => (
                <li key={i}>
                  <strong>{t.task}</strong> – Due {t.due_date}
                </li>
              ))}
            </ul>
          </Alert>
        )}
      </div>

      {/* ===================== FOOTER ===================== */}
      <footer
        className="text-center p-3 text-white"
        style={{
          background:
            "linear-gradient(135deg, #3E2415 0%, #5D361F 25%, #E8D9A8 45%, #5D361F 60%, #E8D9A8 100%)",
        }}
      >
        © {new Date().getFullYear()} Sanbrix Properties Pvt. Ltd.
        All rights reserved.
      </footer>
    </>
  );
}

export default Main;
