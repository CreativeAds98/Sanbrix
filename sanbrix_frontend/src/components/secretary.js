import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  Form,
  Button,
  Row,
  Col,
  Badge,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

function Secretary() {
  /* ===================== STATE ===================== */
  const [scheduleText, setScheduleText] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [coordinationNote, setCoordinationNote] = useState("");

  const [schedules, setSchedules] = useState(() => {
    const saved = localStorage.getItem("secretarySchedules");
    return saved ? JSON.parse(saved) : [];
  });

  const [coordinationNotes, setCoordinationNotes] = useState(() => {
    const saved = localStorage.getItem("secretaryCoordination");
    return saved ? JSON.parse(saved) : [];
  });

  const clearCompletedSchedules = () => {
  if (!window.confirm("Clear all completed schedules?")) return;

  setSchedules((prev) =>
    prev.filter((s) => s.status !== "completed")
  );
};

const clearAllSchedules = () => {
  if (!window.confirm("Clear ALL schedules for today?")) return;

  setSchedules([]);
};

const clearCoordinationNotes = () => {
  if (!window.confirm("Clear all coordination notes?")) return;

  setCoordinationNotes([]);
};


  /* ===================== STORAGE ===================== */
  useEffect(() => {
    localStorage.setItem(
      "secretarySchedules",
      JSON.stringify(schedules)
    );
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem(
      "secretaryCoordination",
      JSON.stringify(coordinationNotes)
    );
  }, [coordinationNotes]);

  /* ===================== HANDLERS ===================== */
  const addSchedule = () => {
    if (!scheduleText || !scheduleTime) return;

    setSchedules([
      {
        text: scheduleText,
        time: scheduleTime,
        date: new Date().toLocaleDateString(),
        status: "upcoming",
      },
      ...schedules,
    ]);

    setScheduleText("");
    setScheduleTime("");
  };

  const markCompleted = (index) => {
    const updated = [...schedules];
    updated[index].status = "completed";
    setSchedules(updated);
  };

  const addCoordination = () => {
    if (!coordinationNote) return;

    setCoordinationNotes([
      {
        note: coordinationNote,
        date: new Date().toLocaleString(),
      },
      ...coordinationNotes,
    ]);

    setCoordinationNote("");
  };

  /* ===================== UI ===================== */
  return (
    <Container className="mt-4 mb-5">
      <h3 className="text-center mb-3">Secretary Dashboard</h3>

      {/* SUMMARY */}
      <Card className="mb-4 p-3 text-center shadow-sm">
        <Row>
          <Col>
            <strong>Today</strong>
            <div>{new Date().toLocaleDateString()}</div>
          </Col>
          <Col className="text-primary">
            <strong>Schedules</strong>
            <div>{schedules.length}</div>
          </Col>
          <Col className="text-success">
            <strong>Completed</strong>
            <div>
              {schedules.filter((s) => s.status === "completed").length}
            </div>
          </Col>
        </Row>
      </Card>

      {/* TODAY'S SCHEDULE */}
      <Card className="mb-4 p-3 shadow-sm">
        <h5>📅 Today’s Schedule</h5>
        <div>
          <Button
            size="sm"
            variant="outline-success"
            className="me-2"
            onClick={clearCompletedSchedules}
          >
            Clear Completed
          </Button>

          <Button
            size="sm"
            variant="outline-danger"
            onClick={clearAllSchedules}
          >
            Clear All
          </Button>
        </div>

        <Form>
          <Row className="align-items-end">
            <Col md={5}>
              <Form.Control
                placeholder="Meeting / Task"
                value={scheduleText}
                onChange={(e) => setScheduleText(e.target.value)}
              />
            </Col>

            <Col md={3}>
              <Form.Control
                type="time"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
              />
            </Col>

            <Col md={4}>
              <Button className="w-100" onClick={addSchedule}>
                Add Schedule
              </Button>
            </Col>
          </Row>
        </Form>

        {schedules.length > 0 && (
          <div className="mt-3">
            {schedules.map((s, i) => (
              <Card
                key={i}
                className={`p-2 mb-2 ${
                  s.status === "completed" ? "bg-light opacity-75" : ""
                }`}
              >
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <strong>{s.time}</strong> — {s.text}
                    {s.status === "completed" && (
                      <Badge bg="success" className="ms-2">
                        Done
                      </Badge>
                    )}
                  </div>

                  {s.status !== "completed" && (
                    <Button
                      size="sm"
                      variant="outline-success"
                      onClick={() => markCompleted(i)}
                    >
                      ✔ Complete
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* TEAM COORDINATION */}
      <Card className="mb-4 p-3 shadow-sm d-flex justify-contents-between align-items-start">
        <h5>👥 Team Coordination</h5>
        <Button onClick={clearCoordinationNotes} size="sm" variant="outline-danger">
          Clear Notes
        </Button>

        <Form>
          <Row className="align-items-end">
            <Col md={8}>
              <Form.Control
                placeholder="Coordination note / instruction"
                value={coordinationNote}
                onChange={(e) => setCoordinationNote(e.target.value)}
              />
            </Col>
            <Col md={4}>
              <Button className="w-100" onClick={addCoordination}>
                Add Note
              </Button>
            </Col>
          </Row>
        </Form>

        {coordinationNotes.length > 0 && (
          <div className="mt-3">
            {coordinationNotes.map((n, i) => (
              <Card key={i} className="p-2 mb-2 bg-light">
                {n.note}
                <div className="text-muted small">{n.date}</div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </Container>
  );
}

export default Secretary;
