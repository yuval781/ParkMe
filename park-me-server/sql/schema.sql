-- PARK ME database: two tables, one per entity.
-- Run by "npm run db:setup", or paste it into MySQL Workbench and run it.

CREATE DATABASE IF NOT EXISTS parkme CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE parkme;

-- parkings refers to spots, so it is dropped first.
DROP TABLE IF EXISTS parkings;
DROP TABLE IF EXISTS spots;

CREATE TABLE spots (
  id     VARCHAR(5)  NOT NULL PRIMARY KEY,         -- e.g. 'C-14'
  `row`  CHAR(1)     NOT NULL,                     -- 'A'..'J' (ROW is a reserved word, hence the backticks)
  number INT         NOT NULL,                     -- 1..20
  type   ENUM('regular', 'accessible', 'staff', 'ev') NOT NULL DEFAULT 'regular',
  status ENUM('free', 'occupied', 'reserved', 'reported') NOT NULL DEFAULT 'free'
);

CREATE TABLE parkings (
  id           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  spotId       VARCHAR(5)   NOT NULL,
  studentName  VARCHAR(100) NOT NULL,
  plate        VARCHAR(20)  NOT NULL,
  carType      VARCHAR(20)  NOT NULL,
  entryTime    DATETIME     NOT NULL,
  expectedExit DATETIME     NULL,
  exitTime     DATETIME     NULL,                  -- NULL while the car is still in the lot
  FOREIGN KEY (spotId) REFERENCES spots(id) ON DELETE CASCADE
);
