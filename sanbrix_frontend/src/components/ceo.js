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

function CEO() {
  /* ===================== STATE ===================== */
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("High");
  const [teamMember, setTeamMember] = useState("");
  const [teamTask, setTeamTask] = useState("");

  const [dailyTasks, setDailyTasks] = useState(() => {
    const saved = localStorage.getItem("ceoDailyTasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [teamAssignments, setTeamAssignments] = useState(() => {
    const saved = localStorage.getItem("ceoTeamAssignments");
    return saved ? JSON.parse(saved) : [];
  });

  /* ===================== STORAGE ===================== */
  useEffect(() => {
    localStorage.setItem("ceoDailyTasks", JSON.stringify(dailyTasks));
  }, [dailyTasks]);

  useEffect(() => {
    localStorage.setItem(
      "ceoTeamAssignments",
      JSON.stringify(teamAssignments)
    );
  }, [teamAssignments]);

  /* ===================== HANDLERS ===================== */
  const addDailyTask = () => {
    if (!task) return;

    setDailyTasks([
      {
        task,
        priority,
        date: new Date().toLocaleDateString(),
        status: "pending",
      },
      ...dailyTasks,
    ]);

    setTask("");
    setPriority("High");
  };

  const markTaskComplete = (index) => {
    const updated = [...dailyTasks];
    updated[index].status = "completed";
    setDailyTasks(updated);
  };

  const assignTeamTask = () => {
    if (!teamMember || !teamTask) return;

    setTeamAssignments([
      {
        member: teamMember,
        task: teamTask,
        date: new Date().toLocaleDateString(),
      },
      ...teamAssignments,
    ]);

    setTeamMember("");
    setTeamTask("");
  };

  /* ===================== UI HELPERS ===================== */
  const getPriorityBadge = (priority) => {
    if (priority === "High") return "danger";
    if (priority === "Medium") return "warning";
    return "success";
  };

  const pendingCount = dailyTasks.filter(
    (t) => t.status === "pending"
  ).length;

  /* ===================== UI ===================== */
  return (
    <Container className="mt-4 mb-5">
      <h3 className="text-center mb-3">CEO Dashboard</h3>

      {/* SUMMARY */}
      <Card className="mb-4 p-3 shadow-sm text-center border-primary">
        <Row>
          <Col>
            <strong>Today</strong>
            <div>{new Date().toLocaleDateString()}</div>
          </Col>
          <Col className="text-primary">
            <strong>Total Tasks</strong>
            <div>{dailyTasks.length}</div>
          </Col>
          <Col className="text-danger">
            <strong>Pending</strong>
            <div>{pendingCount}</div>
          </Col>
        </Row>
      </Card>

      {/* DAILY TASKS */}
      <Card className="mb-4 p-3 shadow-sm">
        <h5>📌 Daily Priority Tasks</h5>

        <Form>
          <Row>
            <Col md={6}>
              <Form.Control
                className="mb-2"
                placeholder="Enter today's priority task"
                value={task}
                onChange={(e) => setTask(e.target.value)}
              />
            </Col>
            <Col md={3}>
              <Form.Select
                className="mb-2"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </Form.Select>
            </Col>
            <Col md={3}>
              <Button className="w-100" variant="success" onClick={addDailyTask}>
                Add Task
              </Button>
            </Col>
          </Row>
        </Form>

        {dailyTasks.length > 0 && (
          <div className="mt-3">
            {dailyTasks.map((t, i) => (
              <Card
                key={i}
                className={`p-2 mb-2 ${
                  t.status === "completed" ? "bg-light opacity-75" : ""
                }`}
              >
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <strong>{t.task}</strong>
                    <Badge
                      bg={getPriorityBadge(t.priority)}
                      className="ms-2"
                    >
                      {t.priority}
                    </Badge>

                    {t.status === "completed" && (
                      <Badge bg="success" className="ms-2">
                        Completed
                      </Badge>
                    )}

                    <div className="text-muted small">{t.date}</div>
                  </div>

                  {t.status !== "completed" && (
                    <Button
                      size="sm"
                      variant="outline-success"
                      onClick={() => markTaskComplete(i)}
                    >
                      ✔ Done
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* ASSIGN TEAM */}
      <Card className="mb-4 p-3 shadow-sm">
        <h5>👥 Assign Team</h5>

        <Form>
          <Row className="align-items-end">
            <Col md={4}>
              <Form.Control
                placeholder="Team member name"
                value={teamMember}
                onChange={(e) => setTeamMember(e.target.value)}
              />
            </Col>
            <Col md={5}>
              <Form.Control
                placeholder="Task / Responsibility"
                value={teamTask}
                onChange={(e) => setTeamTask(e.target.value)}
              />
            </Col>
            <Col md={3}>
              <Button
                className="w-100"
                variant="primary"
                onClick={assignTeamTask}
              >
                Assign Task
              </Button>
            </Col>
          </Row>
        </Form>

        {teamAssignments.length > 0 && (
          <div className="mt-3">
            {teamAssignments.map((t, i) => (
              <Card key={i} className="p-2 mb-2 bg-light">
                <strong>{t.member}</strong> → {t.task}
                <div className="text-muted small">{t.date}</div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </Container>
  );
}

export default CEO;
