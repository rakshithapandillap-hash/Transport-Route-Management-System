const bcrypt = require('bcryptjs');
const db = require('./config/db');

async function runSeed() {
  console.log('Starting database seeding...');

  try {
    // Force DB initialization
    await db.query('SELECT 1');

    // 1. Clean existing records (avoid foreign key conflicts)
    console.log('Clearing existing data...');
    const isSqlite = db.isSqlite();
    
    if (!isSqlite) {
      await db.query('SET FOREIGN_KEY_CHECKS = 0');
    } else {
      await db.query('PRAGMA foreign_keys = OFF');
    }
    
    await db.query('DELETE FROM notifications');
    await db.query('DELETE FROM fees');
    await db.query('DELETE FROM bus_locations');
    await db.query('DELETE FROM students');
    await db.query('DELETE FROM pickup_points');
    await db.query('DELETE FROM drivers');
    await db.query('DELETE FROM buses');
    await db.query('DELETE FROM routes');
    await db.query('DELETE FROM parents');
    await db.query('DELETE FROM admins');

    if (!isSqlite) {
      await db.query('SET FOREIGN_KEY_CHECKS = 1');
    } else {
      await db.query('PRAGMA foreign_keys = ON');
    }

    console.log('Hashing passwords...');
    const hashedPasswordAdmin = bcrypt.hashSync('admin123', 10);
    const hashedPasswordParent = bcrypt.hashSync('parent123', 10);

    // 2. Insert Admins
    console.log('Inserting admins...');
    await db.query(
      'INSERT INTO admins (name, email, password) VALUES (?, ?, ?)',
      ['School Administrator', 'admin@school.com', hashedPasswordAdmin]
    );

    // 3. Insert Parents
    console.log('Inserting parents...');
    const parent1 = await db.query(
      'INSERT INTO parents (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)',
      ['Rajesh Kumar', 'parent@school.com', hashedPasswordParent, '9876543210', '123, Green Glen Layout, Hyderabad']
    );
    const parent1Id = parent1.insertId || 1;

    const parent2 = await db.query(
      'INSERT INTO parents (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)',
      ['Anita Sharma', 'anita@school.com', hashedPasswordParent, '9876543211', '45, Prestige Enclave, Hyderabad']
    );
    const parent2Id = parent2.insertId || 2;

    const parent3 = await db.query(
      'INSERT INTO parents (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)',
      ['Vikram Singh', 'vikram@school.com', hashedPasswordParent, '9876543212', '78, Oasis Apartments, Hyderabad']
    );
    const parent3Id = parent3.insertId || 3;

    // 4. Insert Routes
    console.log('Inserting routes...');
    const routeA = await db.query(
      'INSERT INTO routes (route_name, route_number, start_location, end_location, distance) VALUES (?, ?, ?, ?, ?)',
      ['North Route (Medchal)', 'R-01', 'Medchal', 'Sri Gouthami Educational Institutions', 15.5]
    );
    const routeAId = routeA.insertId || 1;

    const routeB = await db.query(
      'INSERT INTO routes (route_name, route_number, start_location, end_location, distance) VALUES (?, ?, ?, ?, ?)',
      ['East Route (Uppal)', 'R-02', 'Uppal', 'Sri Gouthami Educational Institutions', 18.2]
    );
    const routeBId = routeB.insertId || 2;

    const routeC = await db.query(
      'INSERT INTO routes (route_name, route_number, start_location, end_location, distance) VALUES (?, ?, ?, ?, ?)',
      ['South Route (Gachibowli)', 'R-03', 'Gachibowli', 'Sri Gouthami Educational Institutions', 12.0]
    );
    const routeCId = routeC.insertId || 3;

    const routeD = await db.query(
      'INSERT INTO routes (route_name, route_number, start_location, end_location, distance) VALUES (?, ?, ?, ?, ?)',
      ['West Route (Kukatpally)', 'R-04', 'Kukatpally', 'Sri Gouthami Educational Institutions', 10.0]
    );
    const routeDId = routeD.insertId || 4;

    const routeE = await db.query(
      'INSERT INTO routes (route_name, route_number, start_location, end_location, distance) VALUES (?, ?, ?, ?, ?)',
      ['North-East Route (Secunderabad)', 'R-05', 'Secunderabad', 'Sri Gouthami Educational Institutions', 14.0]
    );
    const routeEId = routeE.insertId || 5;


    // 5. Insert Buses
    console.log('Inserting buses...');
    const bus1 = await db.query(
      'INSERT INTO buses (bus_number, capacity, route_id, status) VALUES (?, ?, ?, ?)',
      ['KA01F1234', 40, routeAId, 'Active']
    );
    const bus1Id = bus1.insertId || 1;

    const bus2 = await db.query(
      'INSERT INTO buses (bus_number, capacity, route_id, status) VALUES (?, ?, ?, ?)',
      ['KA01F5678', 35, routeBId, 'Active']
    );
    const bus2Id = bus2.insertId || 2;

    const bus3 = await db.query(
      'INSERT INTO buses (bus_number, capacity, route_id, status) VALUES (?, ?, ?, ?)',
      ['KA01F9012', 45, routeCId, 'Maintenance']
    );
    const bus3Id = bus3.insertId || 3;

    // 6. Insert Drivers
    console.log('Inserting drivers...');
    const driver1 = await db.query(
      'INSERT INTO drivers (name, driver_id_card, phone, license_number, experience, bus_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ['Ramesh Gowda', 'DRV001', '9988776655', 'DL-0120204561', 8, bus1Id, 'Active']
    );
    const driver1Id = driver1.insertId || 1;

    const driver2 = await db.query(
      'INSERT INTO drivers (name, driver_id_card, phone, license_number, experience, bus_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ['Suresh Kumar', 'DRV002', '9988776656', 'DL-0120204562', 12, bus2Id, 'Active']
    );
    const driver2Id = driver2.insertId || 2;

    const driver3 = await db.query(
      'INSERT INTO drivers (name, driver_id_card, phone, license_number, experience, bus_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ['David D Souza', 'DRV003', '9988776657', 'DL-0120204563', 5, bus3Id, 'On Leave']
    );
    const driver3Id = driver3.insertId || 3;

    // 7. Insert Pickup Points (with coordinates along path to School: 12.9716, 77.5946)
    console.log('Inserting pickup points...');
    // Route A Stop Path
    const stopA1 = await db.query(
      'INSERT INTO pickup_points (name, landmark, route_id, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      ['Medchal Hub', 'Opposite Police Station', routeAId, 17.5142, 78.4884]
    );
    const stopA1Id = stopA1.insertId || 1;

    const stopA2 = await db.query(
      'INSERT INTO pickup_points (name, landmark, route_id, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      ['Suchitra Cross Roads', 'Near Shopping Center', routeAId, 17.4488, 78.4909]
    );
    const stopA2Id = stopA2.insertId || 2;

    const stopA3 = await db.query(
      'INSERT INTO pickup_points (name, landmark, route_id, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      ['Bowenpally Cross', 'Near Post Office', routeAId, 17.4318, 78.4845]
    );
    const stopA3Id = stopA3.insertId || 3;

    // Route B Stop Path
    const stopB1 = await db.query(
      'INSERT INTO pickup_points (name, landmark, route_id, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      ['Uppal Ring Road', 'Next to Metro Station', routeBId, 17.3832, 78.6421]
    );
    const stopB1Id = stopB1.insertId || 4;

    const stopB2 = await db.query(
      'INSERT INTO pickup_points (name, landmark, route_id, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      ['Tarnaka Metro', 'Below Bridge', routeBId, 17.4026, 78.5811]
    );
    const stopB2Id = stopB2.insertId || 5;

    const stopB3 = await db.query(
      'INSERT INTO pickup_points (name, landmark, route_id, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      ['Secunderabad Club', 'Opposite Main Gate', routeBId, 17.3853, 78.5333]
    );
    const stopB3Id = stopB3.insertId || 6;

    // Route C Stop Path
    const stopC1 = await db.query(
      'INSERT INTO pickup_points (name, landmark, route_id, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      ['Gachibowli Stadium', 'Near Main Gate', routeCId, 17.3239, 78.4778]
    );
    const stopC1Id = stopC1.insertId || 7;

    const stopC2 = await db.query(
      'INSERT INTO pickup_points (name, landmark, route_id, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      ['Mehdipatnam Cross', 'Near Complex Gate', routeCId, 17.3424, 78.4745]
    );
    const stopC2Id = stopC2.insertId || 8;

    // School Stop (Common endpoint)
    // School is at 17.3850, 78.4867

    // 8. Insert Students
    console.log('Inserting students...');
    const student1 = await db.query(
      'INSERT INTO students (student_id_card, name, class_name, phone, parent_id, address, route_id, bus_id, pickup_point_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['STD202601', 'Rakshitha Kumar', 'Class 10', '9876543210', parent1Id, '123, Green Glen Layout, Hyderabad', routeAId, bus1Id, stopA2Id]
    );
    const student1Id = student1.insertId || 1;

    const student2 = await db.query(
      'INSERT INTO students (student_id_card, name, class_name, phone, parent_id, address, route_id, bus_id, pickup_point_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['STD202602', 'Anjali Sharma', 'Class 12', '9876543211', parent2Id, '45, Prestige Enclave, Hyderabad', routeBId, bus2Id, stopB2Id]
    );
    const student2Id = student2.insertId || 2;

    const student3 = await db.query(
      'INSERT INTO students (student_id_card, name, class_name, phone, parent_id, address, route_id, bus_id, pickup_point_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['STD202603', 'Priya Sharma', 'Class 8', '9876543211', parent2Id, '45, Prestige Enclave, Hyderabad', routeBId, bus2Id, stopB3Id]
    );
    const student3Id = student3.insertId || 3;

    const student4 = await db.query(
      'INSERT INTO students (student_id_card, name, class_name, phone, parent_id, address, route_id, bus_id, pickup_point_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['STD202604', 'Karan Singh', 'Class 9', '9876543212', parent3Id, '78, Oasis Apartments, Hyderabad', routeCId, bus3Id, stopC1Id]
    );
    const student4Id = student4.insertId || 4;

    const student5 = await db.query(
      'INSERT INTO students (student_id_card, name, class_name, phone, parent_id, address, route_id, bus_id, pickup_point_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['STD202605', 'Varun Singh', 'Class 7', '9876543212', parent3Id, '78, Oasis Apartments, Hyderabad', routeDId, null, null]
    );
    const student5Id = student5.insertId || 5;


    // 9. Insert Bus Locations (initial seeds for simulation)
    console.log('Inserting bus locations...');
    await db.query(
      'INSERT INTO bus_locations (bus_id, latitude, longitude, speed) VALUES (?, ?, ?, ?)',
      [bus1Id, 17.5142, 78.4884, 25.0]
    );
    await db.query(
      'INSERT INTO bus_locations (bus_id, latitude, longitude, speed) VALUES (?, ?, ?, ?)',
      [bus2Id, 17.3832, 78.6421, 30.5]
    );
    await db.query(
      'INSERT INTO bus_locations (bus_id, latitude, longitude, speed) VALUES (?, ?, ?, ?)',
      [bus3Id, 17.3239, 78.4778, 0.0]
    );

    // 10. Insert Fees
    console.log('Inserting fees...');
    await db.query(
      'INSERT INTO fees (student_id, amount, status, due_date, paid_date, remarks) VALUES (?, ?, ?, ?, ?, ?)',
      [student1Id, 15000.0, 'Paid', '2026-06-01', '2026-05-28', 'Term 1 Transport Fee Paid']
    );
    await db.query(
      'INSERT INTO fees (student_id, amount, status, due_date, paid_date, remarks) VALUES (?, ?, ?, ?, ?, ?)',
      [student2Id, 18000.0, 'Pending', '2026-07-01', null, 'Term 2 Transport Fee Pending']
    );
    await db.query(
      'INSERT INTO fees (student_id, amount, status, due_date, paid_date, remarks) VALUES (?, ?, ?, ?, ?, ?)',
      [student3Id, 18000.0, 'Overdue', '2026-05-15', null, 'Term 1 Transport Fee Overdue']
    );
    await db.query(
      'INSERT INTO fees (student_id, amount, status, due_date, paid_date, remarks) VALUES (?, ?, ?, ?, ?, ?)',
      [student4Id, 12000.0, 'Paid', '2026-06-01', '2026-05-30', 'Term 1 Transport Fee Paid']
    );

    // 11. Insert Notifications
    console.log('Inserting notifications...');
    await db.query(
      'INSERT INTO notifications (type, message, target_role, target_id) VALUES (?, ?, ?, ?)',
      ['Delay', 'Route A (Bus KA01F1234) is running 15 minutes late due to heavy traffic at Bowenpally.', 'Parent', null]
    );
    await db.query(
      'INSERT INTO notifications (type, message, target_role, target_id) VALUES (?, ?, ?, ?)',
      ['Fee Due', 'Friendly reminder: Term 2 transport fee is due by 1st July 2026.', 'Parent', parent2Id]
    );
    await db.query(
      'INSERT INTO notifications (type, message, target_role, target_id) VALUES (?, ?, ?, ?)',
      ['Route Change', 'Route B pickup point Uppal Ring Road shifted temporarily 100m forward due to construction.', 'All', null]
    );
    await db.query(
      'INSERT INTO notifications (type, message, target_role, target_id) VALUES (?, ?, ?, ?)',
      ['General', 'New driver Ramesh Gowda assigned to Bus KA01F1234 on Route A.', 'Admin', null]
    );

    console.log('Seeding completed successfully!');
  } catch (err) {
    console.error('Seeding failed:', err.message);
    console.error(err);
  } finally {
    process.exit(0);
  }
}

runSeed();
