import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  Button,
  Row,
  Col,
  Form,
  Alert,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

function HR() {
  const today = new Date();
  const todayKey = today.toISOString().split("T")[0];

  const [checkInTime, setCheckInTime] = useState("");
  const [checkOutTime, setCheckOutTime] = useState("");
  const [attendance, setAttendance] = useState(() => {
    const saved = localStorage.getItem("attendance");
    return saved ? JSON.parse(saved) : {};
  });

  const [leaveReason, setLeaveReason] = useState("");
  const [leaveDates, setLeaveDates] = useState([]);
  const [leaveSuccess, setLeaveSuccess] = useState(false);

  /* 🔒 Persist attendance */
  useEffect(() => {
    localStorage.setItem("attendance", JSON.stringify(attendance));
  }, [attendance]);

  /* 🕘 Check In */
  const handleCheckIn = () => {
    const now = new Date();
    const time = now.toLocaleTimeString();

    let status = "present";
    if (now.getHours() >= 10 && now.getMinutes() > 30) {
      status = "late";
    }

    setCheckInTime(time);
    setAttendance((prev) => ({
      ...prev,
      [todayKey]: { status, checkIn: time },
    }));
  };

  /* 🕔 Check Out */
  const handleCheckOut = () => {
    const now = new Date();
    const time = now.toLocaleTimeString();

    let status = attendance[todayKey]?.status || "present";
    if (now.getHours() < 17 || (now.getHours() === 17 && now.getMinutes() < 30)) {
      status = "half-day";
    }

    setCheckOutTime(time);
    setAttendance((prev) => ({
      ...prev,
      [todayKey]: {
        ...prev[todayKey],
        status,
        checkOut: time,
      },
    }));
  };

  /* 🏖️ Apply Leave */
  const submitLeave = (e) => {
    e.preventDefault();

    leaveDates.forEach((date) => {
      setAttendance((prev) => ({
        ...prev,
        [date]: { status: "leave" },
      }));
    });

    setLeaveSuccess(true);
    setLeaveDates([]);
    setLeaveReason("");
    setTimeout(() => setLeaveSuccess(false), 3000);
  };

  const exportAttendance = () => {
  let csv = "\uFEFFDate,Status,Check In,Check Out\n";

  Object.entries(attendance).forEach(([date, data]) => {
    csv += `"${date}","${data.status || ""}","${data.checkIn || ""}","${
      data.checkOut || ""
    }"\n`;
  });

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Attendance_Report.csv";
  link.click();
};


  /* 📅 Calendar logic */
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = new Date(year, month, 1).getDay();

  const renderCalendar = () => {
    const cells = [];

    for (let i = 0; i < startDay; i++) {
      cells.push(<div key={`e-${i}`} className="border p-2"></div>);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        d
      ).padStart(2, "0")}`;

      let bg = "";
      const status = attendance[dateKey]?.status;

      if (status === "present") bg = "bg-success text-white";
      if (status === "late") bg = "bg-info";
      if (status === "half-day") bg = "bg-warning text-white";
      if (status === "leave") bg = "bg-danger text-white";
      if (dateKey === todayKey) bg += " border border-dark";

      cells.push(
        <div key={dateKey} className={`border p-2 text-center ${bg}`}>
          {d}
        </div>
      );
    }
    return cells;
  };

  /* 📊 Summary */
  const summary = {
    present: 0,
    late: 0,
    "half-day": 0,
    leave: 0,
  };

  Object.values(attendance).forEach((a) => {
    if (summary[a.status] !== undefined) summary[a.status]++;
  });

  return (
    <Container className="mt-4">
      <h3 className="text-center mb-3">HR Dashboard</h3>

      {/* Attendance Summary */}
      <Card className="p-3 mb-3 shadow-sm">
        <Row className="text-center">
          <Col>Present: {summary.present}</Col>
          <Col>Late: {summary.late}</Col>
          <Col>Half-Day: {summary["half-day"]}</Col>
          <Col>Leave: {summary.leave}</Col>
        </Row>
      </Card>

      {/* Check In / Out */}
      <Card className="p-3 mb-3 shadow-sm">
        <Row>
          <Col>
            <Button
              variant="success"
              className="w-100"
              onClick={handleCheckIn}
              disabled={!!checkInTime}
            >
              Check In
            </Button>
          </Col>
          <Col>
            <Button
              variant="danger"
              className="w-100"
              onClick={handleCheckOut}
              disabled={!checkInTime || !!checkOutTime}
            >
              Check Out
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Attendance Calendar */}
      <Card className="p-3 mb-3 shadow-sm">
        <h5>Attendance Calendar</h5>
        <div
          className="d-grid"
          style={{ gridTemplateColumns: "repeat(7, 1fr)" }}
        >
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="fw-bold text-center border p-2">
              {d}
            </div>
          ))}
          {renderCalendar()}
        </div>
      </Card>

      {/* Apply Leave */}
      <Card className="p-3 mb-3 shadow-sm">
        <h5>Apply Leave</h5>
        {leaveSuccess && (
          <Alert variant="success">Leave applied successfully</Alert>
        )}
        <Form onSubmit={submitLeave}>
          <Form.Control
            type="date"
            className="mb-2"
            onChange={(e) => setLeaveDates([e.target.value])}
            required
          />
          <Form.Control
            as="textarea"
            rows={3}
            placeholder="Reason"
            value={leaveReason}
            onChange={(e) => setLeaveReason(e.target.value)}
            required
          />
          <Button type="submit" className="mt-2">
            Submit Leave
          </Button>
        </Form>
      </Card>

      {/* Export */}
      <div className="text-center mb-4">
        <Button variant="success" onClick={exportAttendance}>
          Export Attendance Report
        </Button>
      </div>
    </Container>
  );
}

export default HR;
