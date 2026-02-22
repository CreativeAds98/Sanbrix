import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  ProgressBar,
  Badge,
  Accordion,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

/* ===================== SECTIONS ===================== */
const SECTIONS = {
  "Daily Tasks": {
    icon: "🗓️",
    desc: "Core operational checks to ensure smooth daily functioning.",
    items: [
      "Office opened and facilities checked",
      "Staff attendance verified",
      "Emails and notices reviewed",
      "Site coordination completed",
    ],
  },
  "Weekly Tasks": {
    icon: "📅",
    desc: "Basic infrastructure and utility verification.",
    items: [
      "Electricity and water supply checked",
      "Internet and systems working",
      "Cleaning and housekeeping done",
      "Security arrangements verified",
    ],
  },
  Monthly: {
    icon: "📆",
    desc: "Monitoring office supplies and materials.",
    items: [
      "Stationery stock checked",
      "Office equipment verified",
      "Material request noted",
      "Damaged items reported",
    ],
  },
  "Visitors Details": {
    icon: "🧾",
    desc: "Visitor management and compliance records.",
    items: [
      "Visitor entries recorded",
      "ID proof collected",
      "Visitor badges issued",
      "Exit time logged",
    ],
  },
  "Meeting / Discussion Room": {
    icon: "📊",
    desc: "Meeting readiness and documentation.",
    items: [
      "Meeting room booked",
      "Projector and equipment checked",
      "Meeting agenda prepared",
      "Minutes of meeting recorded",
    ],
  },
  "Star Tasks": {
    icon: "⭐",
    desc: "High-priority tasks that require special attention.",
    items: [
      "Emergency response protocols",
      "Critical system maintenance",
      "Priority project milestones",
      "Urgent client communications",
    ],
  },
};

function Admin() {
  const todayKey = new Date().toISOString().split("T")[0];

  /* ===================== STATE ===================== */
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("adminTasks");
    return saved ? JSON.parse(saved) : {};
  });

  /* ===================== DAILY RESET ===================== */
  useEffect(() => {
    const lastReset = localStorage.getItem("adminLastReset");
    if (lastReset !== todayKey) {
      localStorage.removeItem("adminTasks");
      localStorage.setItem("adminLastReset", todayKey);
      setTasks({});
    }
  }, [todayKey]);

  /* ===================== PERSIST ===================== */
  useEffect(() => {
    localStorage.setItem("adminTasks", JSON.stringify(tasks));
  }, [tasks]);

  /* ===================== TOGGLE TASK ===================== */
  const toggleTask = (task, isStarTask) => {
    setTasks((prev) => ({
      ...prev,
      [task]: prev[task]
        ? null
        : {
            completed: true,
            starred: isStarTask,
            time: new Date().toLocaleTimeString(),
            file: null,
          },
    }));
  };

  /* ===================== FILE HANDLERS ===================== */
  const handleFileUpload = (task, file) => {
    if (!file) return;

    setTasks((prev) => ({
      ...prev,
      [task]: {
        ...prev[task],
        file,
      },
    }));
  };

  const viewFile = (file) => {
    const url = URL.createObjectURL(file);
    window.open(url, "_blank");
  };

  const removeFile = (task) => {
    if (!window.confirm("Remove uploaded file for this task?")) return;

    setTasks((prev) => ({
      ...prev,
      [task]: { ...prev[task], file: null },
    }));
  };
    const exportCompletedTasksCSV = () => {
  let csv = "Section,Task,Completed At,Starred,Has File\n";

  Object.entries(SECTIONS).forEach(([sectionName, section]) => {
    section.items.forEach((task) => {
      if (tasks[task]?.completed) {
        csv += `"${sectionName}","${task}","${
          tasks[task].time || ""
        }","${tasks[task].starred ? "Yes" : "No"}","${
          tasks[task].file ? "Yes" : "No"
        }"\n`;
      }
    });
  });

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Admin_Task_Report.csv";
  link.click();
};

  /* ===================== RENDER SECTION ===================== */
  const renderSection = (title, section) => {
    const completed = section.items.filter(
      (i) => tasks[i]?.completed
    ).length;

    const percent = Math.round(
      (completed / section.items.length) * 100
    );
    const isStarSection = title === "Star Tasks";

    return (
      <Accordion.Item eventKey={title} className="mb-3">
        <Accordion.Header>
          <span className="me-2">{section.icon}</span>
          <strong>{title}</strong>
          <Badge bg={percent === 100 ? "success" : "warning"} className="ms-2">
            {completed}/{section.items.length}
          </Badge>
        </Accordion.Header>

        <Accordion.Body>
          <p className="text-muted small">{section.desc}</p>
          <ProgressBar className="mb-3">
                      <ProgressBar
                        now={percent}
                        label={`${percent}%`}
                        className="progress-bar-gradient"
                      />
                    </ProgressBar>

          {section.items.map((label) => (
            <div key={label} className="mb-3">
              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={!!tasks[label]}
                  onChange={() => toggleTask(label, isStarSection)}
                />
                <label className="form-check-label fw-semibold">
                  {label}
                  {tasks[label]?.time && (
                    <span className="text-muted ms-2">
                      ({tasks[label].time})
                    </span>
                  )}
                </label>
              </div>

              {tasks[label]?.completed && (
                <div className="d-flex flex-wrap gap-2 ms-4 mt-2">
                  <input
                    type="file"
                    className="form-control form-control-sm"
                    onChange={(e) =>
                      handleFileUpload(label, e.target.files[0])
                    }
                  />

                  {tasks[label]?.file && (
                    <>
                      <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => viewFile(tasks[label].file)}
                      >
                        View
                      </button>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => removeFile(label)}
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </Accordion.Body>
      </Accordion.Item>
    );
  };

  /* ===================== SUMMARY ===================== */
  const allTasks = Object.values(SECTIONS).flatMap((s) => s.items);
  const completedCount = allTasks.filter(
    (t) => tasks[t]?.completed
  ).length;
  const starredCount = Object.values(tasks).filter(
    (t) => t?.starred
  ).length;

  return (
    <div className="page-gradient">
      <Container className="mt-4 mb-5">
        <h3 className="text-center text-light mb-2">
          Admin Operations Dashboard
        </h3>

        <p className="text-center text-light mb-4">
          Daily administrative control panel
        </p>

        {/* SUMMARY */}
        <Card className="glass-card mb-4 p-3 text-center">
          <div className="row g-3">
            <div className="col-6 col-md-3">
              <strong>Total Tasks</strong>
              <div className="fs-4 fw-bold">{allTasks.length}</div>
            </div>
            <div className="col-6 col-md-3 text-success">
              <strong>Completed</strong>
              <div className="fs-4 fw-bold">{completedCount}</div>
            </div>
            <div className="col-6 col-md-3 text-danger">
              <strong>Pending</strong>
              <div className="fs-4 fw-bold">
                {allTasks.length - completedCount}
              </div>
            </div>
            <div className="col-6 col-md-3 text-warning">
              <strong>Star Tasks</strong>
              <div className="fs-4 fw-bold">{starredCount}</div>
            </div>
          </div>
        </Card>

        {/* ACCORDION */}
        <Accordion alwaysOpen>
          {Object.entries(SECTIONS).map(([title, section]) =>
            renderSection(title, section)
          )}
        </Accordion>
      </Container>
      
      <div className="text-center mt-4">
        <button className="btn btn-dark px-4" onClick={exportCompletedTasksCSV}>
          Export Audit Report
        </button>
      </div>

    </div>
  );
}

export default Admin;
