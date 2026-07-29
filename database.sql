CREATE DATABASE IF NOT EXISTS attendance_db;
USE attendance_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  role ENUM('admin','teacher') NOT NULL DEFAULT 'teacher'
);

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  roll_no VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  class_name VARCHAR(50) NOT NULL,
  email VARCHAR(120)
);

CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  attendance_date DATE NOT NULL,
  status ENUM('Present','Absent','Late') NOT NULL DEFAULT 'Present',
  marked_by INT,
  UNIQUE KEY one_record_per_day (student_id, attendance_date),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (marked_by) REFERENCES users(id) ON DELETE SET NULL
);

INSERT INTO users (name,email,password,role) VALUES
('System Admin','admin@school.com','admin123','admin'),
('Ms. Priya','teacher@school.com','teacher123','teacher');

INSERT INTO students (roll_no,name,class_name,email) VALUES
('STU001','Aarav Sharma','10-A','aarav@example.com'),
('STU002','Diya Patel','10-A','diya@example.com'),
('STU003','Kabir Singh','10-A','kabir@example.com'),
('STU004','Ananya Rao','10-A','ananya@example.com'),
('STU005','Vivaan Gupta','10-A','vivaan@example.com');
