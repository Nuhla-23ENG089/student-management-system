-- Run this file once to create the database and table
CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  VARCHAR(20)  NOT NULL UNIQUE,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(120) NOT NULL UNIQUE,
  phone       VARCHAR(20)  NOT NULL,
  course      VARCHAR(100) NOT NULL,
  year        TINYINT      NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Optional sample data
INSERT IGNORE INTO students (student_id, name, email, phone, course, year) VALUES
('23ENG001', 'Amaya Perera',     'amaya@example.com',  '0711111111', 'Computer Engineering',  2),
('23ENG002', 'Kavindu Silva',    'kavindu@example.com','0722222222', 'Electrical Engineering', 3),
('23ENG003', 'Dilini Fernando',  'dilini@example.com', '0733333333', 'Civil Engineering',      1);
