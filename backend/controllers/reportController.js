const db = require('../config/db');

// Utility to convert array of JSON objects to CSV string
function jsonToCSV(jsonArray) {
  if (!jsonArray || jsonArray.length === 0) {
    return 'No data available';
  }

  // Extract column keys
  const headers = Object.keys(jsonArray[0]);
  const csvRows = [];

  // Add header row
  csvRows.push(headers.join(','));

  // Add data rows
  for (const row of jsonArray) {
    const values = headers.map(header => {
      const val = row[header];
      // Escape quotes and commas in strings
      if (val === null || val === undefined) {
        return '""';
      }
      const stringified = String(val);
      const escaped = stringified.replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}

// Main report compiler and downloader
const exportReport = async (req, res) => {
  const { type } = req.params;
  let queryStr = '';
  let filename = `report_${type}_${Date.now()}.csv`;

  try {
    switch (type.toLowerCase()) {
      case 'student':
        queryStr = `
          SELECT s.student_id_card AS 'Student ID', 
                 s.name AS 'Student Name', 
                 s.class_name AS 'Class', 
                 s.phone AS 'Phone Number', 
                 p.name AS 'Parent Name', 
                 p.phone AS 'Parent Phone', 
                 p.email AS 'Parent Email',
                 s.address AS 'Address', 
                 r.route_name AS 'Assigned Route', 
                 b.bus_number AS 'Assigned Bus', 
                 pt.name AS 'Pickup Stop'
          FROM students s
          LEFT JOIN parents p ON s.parent_id = p.id
          LEFT JOIN routes r ON s.route_id = r.id
          LEFT JOIN buses b ON s.bus_id = b.id
          LEFT JOIN pickup_points pt ON s.pickup_point_id = pt.id
          ORDER BY s.id ASC
        `;
        break;

      case 'route':
        queryStr = `
          SELECT r.route_name AS 'Route Name', 
                 r.route_number AS 'Route Number', 
                 r.start_location AS 'Start Location', 
                 r.end_location AS 'End Location', 
                 r.distance AS 'Distance (km)',
                 (SELECT COUNT(*) FROM students s WHERE s.route_id = r.id) AS 'Assigned Students',
                 (SELECT COUNT(*) FROM pickup_points p WHERE p.route_id = r.id) AS 'Pickup Stops'
          FROM routes r
          ORDER BY r.id ASC
        `;
        break;

      case 'driver':
        queryStr = `
          SELECT d.name AS 'Driver Name', 
                 d.driver_id_card AS 'Driver ID Card', 
                 d.phone AS 'Phone Number', 
                 d.license_number AS 'License Number', 
                 d.experience AS 'Experience (Years)', 
                 b.bus_number AS 'Assigned Bus', 
                 d.status AS 'Status'
          FROM drivers d
          LEFT JOIN buses b ON d.bus_id = b.id
          ORDER BY d.id ASC
        `;
        break;

      case 'fee':
        queryStr = `
          SELECT s.student_id_card AS 'Student ID',
                 s.name AS 'Student Name',
                 p.name AS 'Parent Name',
                 f.amount AS 'Amount Charged',
                 f.status AS 'Payment Status',
                 f.due_date AS 'Due Date',
                 f.paid_date AS 'Paid Date',
                 f.remarks AS 'Remarks'
          FROM fees f
          JOIN students s ON f.student_id = s.id
          JOIN parents p ON s.parent_id = p.id
          ORDER BY f.id DESC
        `;
        break;

      case 'bus':
        queryStr = `
          SELECT b.bus_number AS 'Bus Number', 
                 b.capacity AS 'Capacity Limit', 
                 r.route_name AS 'Assigned Route', 
                 d.name AS 'Assigned Driver',
                 b.status AS 'Status'
          FROM buses b
          LEFT JOIN routes r ON b.route_id = r.id
          LEFT JOIN drivers d ON d.bus_id = b.id
          ORDER BY b.id ASC
        `;
        break;

      default:
        return res.status(400).json({ message: 'Invalid report type. Supported types: student, route, driver, fee, bus.' });
    }

    const rows = await db.query(queryStr);
    const csvContent = jsonToCSV(rows);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    return res.status(200).send(csvContent);
  } catch (err) {
    console.error('Error generating CSV report: ', err);
    res.status(500).json({ message: 'Error exporting report.', error: err.message });
  }
};

module.exports = {
  exportReport
};
