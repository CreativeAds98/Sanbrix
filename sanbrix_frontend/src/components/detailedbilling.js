import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import {
  Container,
  Card,
  Accordion,
  Table,
  Form,
  Row,
  Col,
  Button,
} from "react-bootstrap";

/* -------- MAIN BILLING STRUCTURE -------- */
const MAIN_BILLING = [
  { key: "civil", label: "Civil Works" },
  { key: "finishing", label: "Finishing Works" },
  { key: "infrastructure", label: "Infrastructure" },
  { key: "amenities", label: "Amenities" },
  { key: "operational", label: "Operational Cost" },
];

function DetailedBilling() {
  const [billingData, setBillingData] = useState({});

  const addRow = (mainKey) => {
    setBillingData({
      ...billingData,
      [mainKey]: [
        ...(billingData[mainKey] || []),
        {
          description: "",
          qty: "",
          unit: "",
          materialRate: "",
          labourRate: "",
          paidMaterial: "",
          paidLabour: "",
          remarks: "",
        },
      ],
    });
  };

  const updateRow = (mainKey, index, field, value) => {
    const rows = [...billingData[mainKey]];
    rows[index][field] = value;
    setBillingData({ ...billingData, [mainKey]: rows });
  };

  const calcTotals = (row) => {
    const qty = Number(row.qty || 0);
    const mRate = Number(row.materialRate || 0);
    const lRate = Number(row.labourRate || 0);
    const paidM = Number(row.paidMaterial || 0);
    const paidL = Number(row.paidLabour || 0);

    const materialAmount = qty * mRate;
    const labourAmount = qty * lRate;
    const total = materialAmount + labourAmount;
    const paidTotal = paidM + paidL;
    const balance = total - paidTotal;

    return { materialAmount, labourAmount, total, paidTotal, balance };
  };

  const getAccordionTotals = (mainKey) =>
    (billingData[mainKey] || []).reduce(
      (acc, row) => {
        const t = calcTotals(row);
        acc.total += t.total;
        acc.paid += t.paidTotal;
        acc.balance += t.balance;
        return acc;
      },
      { total: 0, paid: 0, balance: 0 }
    );
    const getPageTotals = () => {
  let totalAmount = 0;
  let totalPaid = 0;

  Object.keys(billingData).forEach(mainKey => {
    (billingData[mainKey] || []).forEach(row => {
      const t = calcTotals(row);
      totalAmount += t.total;
      totalPaid += t.paidTotal;
    });
  });

  return {
    totalAmount,
    totalPaid,
    balance: totalAmount - totalPaid,
  };
};


  return (
    <Container className="mt-4">
      <Card className="p-3">
        <h3>Detailed Billing – Material & Labour</h3>

        <Accordion alwaysOpen className="mt-3">
          {MAIN_BILLING.map((main, idx) => (
            <Accordion.Item eventKey={idx.toString()} key={main.key}>
              <Accordion.Header>
                <strong>{main.label}</strong>
              </Accordion.Header>

              <Accordion.Body>
                <Button
                  size="sm"
                  className="mb-3"
                  onClick={() => addRow(main.key)}
                >
                  + Add Item
                </Button>

                <Table bordered responsive>
                  <thead className="table-dark text-center">
                    <tr>
                      <th>S.No</th>
                      <th>Description</th>
                      <th>Quantity</th>
                      <th>Unit</th>
                      <th>Material Rate</th>
                      <th>Material Amt</th>
                      <th>Labour Rate</th>
                      <th>Labour Amt</th>
                      <th>Total Amount(Material+Labour)</th>
                      <th>Total AmountPaid till {new Date().toLocaleDateString()} (Material)</th>
                      <th>Total AmountPaid till {new Date().toLocaleDateString()} (Labour)</th>
                      <th>Total AmountPaid till {new Date().toLocaleDateString()}</th>
                      <th>Balance Amount to Pay</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(billingData[main.key] || []).map((row, i) => {
                      const t = calcTotals(row);
                      return (
                        <tr key={i} className="text-center">
                          <td>{i + 1}</td>

                          <td>
                            <Form.Control
                              as="textarea"
                              rows={2}
                              size="lg"
                              value={row.description}
                              onChange={(e) =>
                                updateRow(main.key, i, "description", e.target.value)
                              }
                            />
                          </td>

                          <td>
                            <Form.Control
                              type="number"
                              size="lg"
                              value={row.qty}
                              onChange={(e) =>
                                updateRow(main.key, i, "qty", e.target.value)
                              }
                            />
                          </td>

                          <td>
                            <Form.Control
                              as="textarea"
                              size="lg"
                              value={row.unit}
                              onChange={(e) =>
                                updateRow(main.key, i, "unit", e.target.value)
                              }
                            />
                          </td>

                          <td>
                            <Form.Control
                              type="number"
                              size="lg"
                              value={row.materialRate}
                              onChange={(e) =>
                                updateRow(main.key, i, "materialRate", e.target.value)
                              }
                            />
                          </td>

                          <td>₹{t.materialAmount}</td>

                          <td>
                            <Form.Control
                              type="number"
                              size="lg"
                              value={row.labourRate}
                              onChange={(e) =>
                                updateRow(main.key, i, "labourRate", e.target.value)
                              }
                            />
                          </td>

                          <td>₹{t.labourAmount}</td>

                          <td><strong>₹{t.total}</strong></td>

                          <td>
                            <Form.Control
                              type="number"
                              size="lg"
                              value={row.paidMaterial}
                              onChange={(e) =>
                                updateRow(main.key, i, "paidMaterial", e.target.value)
                              }
                            />
                          </td>

                          <td>
                            <Form.Control
                              type="number"
                              size="lg"
                              value={row.paidLabour}
                              onChange={(e) =>
                                updateRow(main.key, i, "paidLabour", e.target.value)
                              }
                            />
                          </td>

                          <td>₹{t.paidTotal}</td>

                          <td className={t.balance > 0 ? "text-danger" : "text-success"}>
                            ₹{t.balance}
                          </td>

                          <td>
                            <Form.Control
                              as="textarea"
                              rows={2}
                              size="lg"
                              value={row.remarks}
                              onChange={(e) =>
                                updateRow(main.key, i, "remarks", e.target.value)
                              }
                            />
                          </td>
                        </tr>
                      );
                    })}

                    {/* 🔹 ACCORDION TOTAL ROW */}
                    {(() => {
                      const totals = getAccordionTotals(main.key);
                      return (
                        <tr className="table-secondary fw-bold text-center">
                          <td colSpan={8}>TOTAL</td>
                          <td>₹{totals.total}</td>
                          <td colSpan={2}></td>
                          <td>₹{totals.paid}</td>
                          <td className="text-danger">₹{totals.balance}</td>
                          <td></td>
                        </tr>
                      );
                    })()}
                  </tbody>
                </Table>
              </Accordion.Body>
            </Accordion.Item>
          ))}
        </Accordion>
      </Card>
      {/* 🔷 PAGE LEVEL TOTAL SUMMARY */}
{(() => {
  const pageTotals = getPageTotals();
  return (
    <Card className="mt-4 p-3 border-dark">
      <Row className="text-center">
        <Col md={4}>
          <h5>Total Amount (Material + Labour)</h5>
          <h4 className="text-primary">
            ₹{pageTotals.totalAmount.toFixed(2)}
          </h4>
        </Col>

        <Col md={4}>
          <h5>Total Amount Paid Till Date</h5>
          <h4 className="text-success">
            ₹{pageTotals.totalPaid.toFixed(2)}
          </h4>
        </Col>

        <Col md={4}>
          <h5>Balance Amount to Pay</h5>
          <h4 className="text-danger">
            ₹{pageTotals.balance.toFixed(2)}
          </h4>
        </Col>
      </Row>
    </Card>
  );
})()}

    </Container>
  );
}

export default DetailedBilling;
