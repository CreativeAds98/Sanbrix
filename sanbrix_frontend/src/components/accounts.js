import React, { useEffect, useState, useMemo } from "react";
import {
  Container,
  Card,
  ProgressBar,
  Badge,
  Accordion,
  Form,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import {privateAPI} from "../api/api";

function Accounts() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    name: "",
    section: "",
    due_date: "",
  });

  /* ================= FETCH TASKS ================= */
  const fetchTasks = async () => {
    try {
        // Because baseURL has /api, this hits http://127.0.0.1:8000/tasks/
        const response = await privateAPI.get("/tasks/"); 
        console.log("API DATA:", response.data);
        setTasks(response.data);
    } catch (err) {
        console.error("Fetch error details:", err.response?.data);
    }
};

  useEffect(() => {
    fetchTasks();
  }, []);

  /* ================= GROUP TASKS BY SECTION ================= */
  const groupedTasks = useMemo(() => {
    return tasks.reduce((acc, t) => {
      const section =
        t.section ||
        (t.custom_name ? "Add-on Tasks" : "Uncategorized");

      if (!acc[section]) acc[section] = [];
      acc[section].push(t);
      return acc;
    }, {});
  }, [tasks]);

  /* ================= UPDATE TASK ================= */
  const updateTask = async (task, updates = {}) => {
    try {
      const res = await privateAPI.patch("/tasks/update/", {
        task_id: task.id,
        checked:
          updates.checked !== undefined
            ? updates.checked
            : task.checked,
        remarks:
          updates.remarks !== undefined
            ? updates.remarks
            : task.remarks || "",
      });

      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? res.data : t))
      );
    } catch (error) {
      console.error("❌ Error updating task:", error);
    }
  };

  /* ================= ADD ADD-ON TASK ================= */
  const addTask = async () => {
    if (!newTask.name || !newTask.due_date) {
      alert("Task name and due date are required");
      return;
    }

    try {
      const res = await privateAPI.post("/tasks/add/", {
        name: newTask.name,
        section: newTask.section || "Add-on Tasks",
        due_date: newTask.due_date,
      });

      setTasks((prev) => [...prev, res.data]);
      setNewTask({ name: "", section: "", due_date: "" });
    } catch (error) {
      console.error("❌ Error adding task:", error);
    }
  };

  /* ================= SUMMARY ================= */
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.checked).length;
  const pendingTasks = totalTasks - completedTasks;

  /* ================= STATUS BADGE ================= */
  const renderStatusBadge = (t) => {
    if (t.checked) {
      return <Badge bg="success" className="ms-2">Completed</Badge>;
    }
    if (t.is_actionable_today) {
      return <Badge bg="warning" className="ms-2">Today</Badge>;
    }
    return <Badge bg="secondary" className="ms-2">Pending</Badge>;
  };

  return (
    <div className="page-gradient">
      <Container className="mt-4 mb-5">
        <h3 className="text-center mb-3">Accounts Dashboard</h3>

        {/* ================= SUMMARY ================= */}
        <Card className="glass-card mb-4 p-3 text-center">
          <h5>Accounts Section Analysis</h5>
          <div className="row">
            <div className="col-md-4">
              <strong>Total: {totalTasks}</strong>
            </div>
            <div className="col-md-4 text-success">
              <strong>Completed: {completedTasks}</strong>
            </div>
            <div className="col-md-4 text-danger">
              <strong>Pending: {pendingTasks}</strong>
            </div>
          </div>
        </Card>

        {/* ================= TASK SECTIONS ================= */}
        <Accordion alwaysOpen>
          {Object.entries(groupedTasks).map(([section, items]) => {
            const completedCount = items.filter((t) => t.checked).length;
            const percent =
              items.length > 0
                ? Math.round((completedCount / items.length) * 100)
                : 0;

            return (
              <Accordion.Item eventKey={section} key={section}>
                <Accordion.Header>
                  {section}
                  <Badge className="ms-2">
                    {completedCount}/{items.length}
                  </Badge>
                </Accordion.Header>

                <Accordion.Body>
                  {/* ✅ PROGRESS BAR (ALWAYS VISIBLE) */}
                  <div className="mb-3">
                    <ProgressBar
                      now={percent}
                      max={100}
                      variant={
                        percent === 100
                          ? "success"
                          : percent > 0
                          ? "info"
                          : "secondary"
                      }
                      striped={percent > 0}
                      animated={percent > 0}
                      style={{ height: "20px" }}
                    />
                    <div className="text-end small mt-1">
                      {items.length > 0
                        ? `${completedCount} of ${items.length} completed (${percent}%)`
                        : "No tasks in this section"}
                    </div>
                  </div>

                  {/* ================= TASK LIST ================= */}
                  {items.map((t) => {
                    const isToday = Boolean(t.is_actionable_today);

                    return (
                      <div
                        key={t.id}
                        className="row align-items-center mb-2"
                      >
                        <div className="col-md-6">
                          <Form.Check
                            type="checkbox"
                            checked={t.checked}
                            onChange={() =>
                              updateTask(t, {
                                checked: !t.checked,
                              })
                            }
                            label={t.name || t.custom_name}
                          />
                          {renderStatusBadge(t)}
                        </div>

                        <div className="col-md-4">
                          <Form.Control
                            size="sm"
                            placeholder="Remarks"
                            value={t.remarks || ""}
                            disabled={!isToday}
                            onChange={(e) =>
                              setTasks((prev) =>
                                prev.map((x) =>
                                  x.id === t.id
                                    ? { ...x, remarks: e.target.value }
                                    : x
                                )
                              )
                            }
                            onBlur={(e) =>
                              updateTask(t, {
                                remarks: e.target.value,
                              })
                            }
                          />
                        </div>

                        <div className="col-md-2 text-muted small">
                          {t.due_date}
                        </div>
                      </div>
                    );
                  })}
                </Accordion.Body>
              </Accordion.Item>
            );
          })}
        </Accordion>

        {/* ================= ADD-ON TASK ================= */}
        <Card className="mt-4 p-3">
          <h5>Add-on Task</h5>
          <div className="row g-2">
            <div className="col-md-4">
              <Form.Control
                placeholder="Task name"
                value={newTask.name}
                onChange={(e) =>
                  setNewTask({ ...newTask, name: e.target.value })
                }
              />
            </div>

            <div className="col-md-4">
              <Form.Control
                type="date"
                value={newTask.due_date}
                onChange={(e) =>
                  setNewTask({ ...newTask, due_date: e.target.value })
                }
              />
            </div>

            <div className="col-md-4">
              <button
                className="btn btn-success w-100"
                onClick={addTask}
              >
                Add
              </button>
            </div>
          </div>
        </Card>
      </Container>
    </div>
  );
}

export default Accounts;
