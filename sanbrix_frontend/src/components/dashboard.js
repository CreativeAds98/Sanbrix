import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Accordion,
} from "react-bootstrap";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { privateAPI } from "../api/api";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

/* -------- 13 BOQ Sections -------- */
const BOQ_SECTIONS = [
  { key: "earthwork", label: "Earth Work" },
  { key: "refilling", label: "Refilling Work" },
  { key: "antitermite", label: "Anti-Termite Treatment" },
  { key: "msand", label: "M Sand Filling" },
  { key: "pcc", label: "Plain Cement Concrete" },
  { key: "rcc", label: "Reinforcement Concrete" },
  { key: "pt", label: "PT Concrete" },
  { key: "formwork", label: "Form Work" },
  { key: "steel", label: "Steel" },
  { key: "waterproofing", label: "Waterproofing Work" },
  { key: "masonry", label: "Masonry Work" },
  { key: "plastering", label: "Plastering Work" },
  { key: "misc", label: "Miscellaneous" },
];

function Dashboard() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [activeProject, setActiveProject] = useState(null);

  const [projectName, setProjectName] = useState("");
  const [projectBudget, setProjectBudget] = useState("");

  const [activeSection, setActiveSection] = useState("earthwork");
  const [description, setDescription] = useState("");
  const [unit, setUnit] = useState("");
  const [quantity, setQuantity] = useState("");
  const [rate, setRate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [date, setDate] = useState("");

  /* ---------------- FETCH PROJECTS ---------------- */
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const res = await privateAPI.get("projects/");
    setProjects(res.data);
  };

  const selectProject = async (id) => {
    setActiveProjectId(id);
    const res = await privateAPI.get(`projects/${id}/`);
    setActiveProject(res.data);
  };

  /* ---------------- PROJECT ---------------- */

  const addProject = async () => {
    if (!projectName || projectBudget <= 0) return;

    await privateAPI.post("projects/", {
      name: projectName,
      budget: projectBudget,
    });

    setProjectName("");
    setProjectBudget("");
    fetchProjects();
  };

  const deleteProject = async (id) => {
    if (!window.confirm("Delete project and all BOQ items?")) return;

    await privateAPI.delete(`projects/${id}/`);
    setActiveProject(null);
    setActiveProjectId(null);
    fetchProjects();
  };

  /* ---------------- BOQ ITEMS ---------------- */

  const addItem = async (e) => {
    e.preventDefault();
    if (!description || quantity <= 0 || rate <= 0) return;

    try {
      await privateAPI.post("boq-items/", {
        project: activeProjectId,
        section: activeSection,
        description,
        unit,
        quantity: Number(quantity),
        rate: Number(rate),
        remarks,
        date: date || null,
      });

      selectProject(activeProjectId);

      setDescription("");
      setUnit("");
      setQuantity("");
      setRate("");
      setRemarks("");
      setDate("");
    } catch (err) {
      alert(err.response?.data);
    }
  };

  const deleteItem = async (sectionKey, itemId) => {
    await privateAPI.delete(`boq-items/${itemId}/`);
    selectProject(activeProjectId);
  };

  /* ---------------- TOTALS ---------------- */

  const totalExpenses =
    activeProject?.boq_items?.reduce(
      (sum, i) => sum + parseFloat(i.amount),
      0
    ) || 0;

  const getSectionItems = (key) =>
    activeProject?.boq_items?.filter((i) => i.section === key) || [];

  const getSectionSubtotal = (items) =>
    items.reduce((sum, i) => sum + parseFloat(i.amount), 0);

  const getWeeklySectionChart = (items) => {
    const weeklyMap = {};

    items.forEach((i) => {
      if (!i.date) return;
      const week = i.date.slice(0, 7);
      weeklyMap[week] =
        (weeklyMap[week] || 0) + parseFloat(i.amount);
    });

    return {
      labels: Object.keys(weeklyMap),
      datasets: [
        {
          label: "Weekly Expense ₹",
          data: Object.values(weeklyMap),
          backgroundColor: "#0d6efd",
        },
      ],
    };
  };

  /* ---------------- EXCEL EXPORT ---------------- */

  const exportBOQExcel = () => {
    if (!activeProject) return;

    const data = [];
    let grandTotal = 0;

    BOQ_SECTIONS.forEach((section) => {
      const items = getSectionItems(section.key);

      data.push([section.label]);
      data.push(["Description", "Unit", "Qty", "Rate", "Amount", "Remarks", "Date"]);

      let sectionTotal = 0;

      items.forEach((i) => {
        data.push([
          i.description,
          i.unit,
          i.quantity,
          i.rate,
          i.amount,
          i.remarks,
          i.date,
        ]);
        sectionTotal += parseFloat(i.amount);
      });

      data.push(["", "", "", "Section Total", sectionTotal]);
      data.push([]);
      grandTotal += sectionTotal;
    });

    data.push([
      "",
      "",
      "",
      "Project Grand Total",
      activeProject.budget,
      "",
      "",
      "Grand Total",
      grandTotal,
      "",
      "",
      "Balance",
      activeProject.budget - grandTotal,
    ]);

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "BOQ Report");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([buf]), `${activeProject.name}_BOQ.xlsx`);
  };

  /* ---------------- UI ---------------- */

  return (
    <Container className="mt-4">
      <Card className="p-3">
        <h3>Construction Budget Tracker</h3>

        {/* Project Add */}
        <Row className="mb-3">
          <Col md={4}>
            <Form.Control
              placeholder="Project Name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
          </Col>
          <Col md={4}>
            <Form.Control
              type="number"
              placeholder="Budget ₹"
              value={projectBudget}
              onChange={(e) => setProjectBudget(e.target.value)}
            />
          </Col>
          <Col md={4}>
            <Button className="w-100" onClick={addProject}>
              Add Project
            </Button>
          </Col>
        </Row>

        {/* Project Select */}
        <Row className="mb-3">
          <Col md={8}>
            <Form.Select
              value={activeProjectId || ""}
              onChange={(e) => selectProject(e.target.value)}
            >
              <option value="">Select Project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={4}>
            <Button
              variant="danger"
              className="w-100"
              disabled={!activeProjectId}
              onClick={() => deleteProject(activeProjectId)}
            >
              Delete Project
            </Button>
          </Col>
        </Row>

        {activeProject && (
          <>
            <Card className="p-2 mb-3 text-center">
              <Row>
                <Col><strong>Budget:</strong> ₹{activeProject.budget}</Col>
                <Col className="text-danger"><strong>Spent:</strong> ₹{totalExpenses}</Col>
                <Col className="text-success">
                  <strong>Balance:</strong> ₹{activeProject.budget - totalExpenses}
                </Col>
              </Row>
            </Card>

            <Button className="mb-3" onClick={() => navigate("/detailedbilling")}>
              Open Detailed Billing
            </Button>

            {/* BOQ FORM */}
            <Form onSubmit={addItem}>
              <Row className="g-2">
                <Col md={3}>
                  <Form.Select
                    value={activeSection}
                    onChange={(e) => setActiveSection(e.target.value)}
                  >
                    {BOQ_SECTIONS.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col md={3}>
                  <Form.Control
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </Col>
                <Col md={2}>
                  <Form.Control
                    placeholder="Unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                  />
                </Col>
                <Col md={2}>
                  <Form.Control
                    type="number"
                    placeholder="Qty"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </Col>
                <Col md={2}>
                  <Form.Control
                    type="number"
                    placeholder="Rate ₹"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                  />
                </Col>
                <Col md={9}>
                  <Form.Control
                    placeholder="Remarks"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </Col>
                <Col md={3}>
                  <Form.Control
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </Col>
              </Row>
              <Button className="w-100 mt-3" type="submit">
                Add BOQ Item
              </Button>
            </Form>

            {totalExpenses > activeProject.budget && (
              <Alert variant="danger" className="mt-3">
                ⚠️ Budget Overrun
              </Alert>
            )}

            {/* ACCORDION */}
            <Accordion alwaysOpen className="mt-4">
              {BOQ_SECTIONS.map((s, idx) => {
                const items = getSectionItems(s.key);

                return (
                  <Accordion.Item eventKey={idx.toString()} key={s.key}>
                    <Accordion.Header>{s.label}</Accordion.Header>
                    <Accordion.Body>
                      {items.length === 0 ? (
                        <p className="text-muted">No items added</p>
                      ) : (
                        <>
                          <Card className="p-2 mb-3 bg-light">
                            <Row>
                              <Col><strong>Section Subtotal:</strong></Col>
                              <Col className="text-end text-success">
                                ₹{getSectionSubtotal(items)}
                              </Col>
                            </Row>
                          </Card>

                          <Card className="p-2 mb-3">
                            <h6 className="text-center mb-2">
                              Weekly Expense Trend
                            </h6>
                            <Bar data={getWeeklySectionChart(items)} />
                          </Card>

                          {items.map((i) => (
                            <Card key={i.id} className="p-2 mb-2">
                              <Row>
                                <Col md={8}>
                                  <strong>{i.description}</strong><br />
                                  Qty:{i.quantity} {i.unit} × ₹{i.rate}
                                  <br />
                                  <small>{i.remarks}</small>
                                </Col>
                                <Col md={4} className="text-end">
                                  <strong>₹{i.amount}</strong><br />
                                  <Button
                                    size="sm"
                                    variant="outline-danger"
                                    onClick={() => deleteItem(s.key, i.id)}
                                  >
                                    Delete
                                  </Button>
                                </Col>
                              </Row>
                            </Card>
                          ))}
                        </>
                      )}
                    </Accordion.Body>
                  </Accordion.Item>
                );
              })}
            </Accordion>
          </>
        )}
      </Card>

      <Row className="mb-4 mt-3">
        <Col className="d-flex justify-content-start gap-2">
          <Button variant="success" onClick={exportBOQExcel}>
            Export BOQ Excel
          </Button>
        </Col>
      </Row>
    </Container>
  );
}

export default Dashboard;