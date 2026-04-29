-- ================================================
-- ResumeForge Database Schema
-- Run this in phpMyAdmin or MySQL CLI
-- ================================================

CREATE DATABASE IF NOT EXISTS resume_builder
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE resume_builder;

-- ------------------------------------------------
-- Users Table
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(120)  NOT NULL,
    email       VARCHAR(200)  NOT NULL UNIQUE,
    password    VARCHAR(255)  NOT NULL,           -- bcrypt hash
    avatar      VARCHAR(255)  DEFAULT NULL,       -- profile picture path
    created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------
-- Resumes Table
-- resume_data stores all resume content as JSON
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS resumes (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id       INT UNSIGNED NOT NULL,
    title         VARCHAR(200) NOT NULL DEFAULT 'My Resume',
    resume_data   LONGTEXT     NOT NULL,           -- JSON blob
    template_type VARCHAR(20)  NOT NULL DEFAULT 'modern',
    theme_color   VARCHAR(7)   DEFAULT '#2563eb',  -- hex color
    font_family   VARCHAR(60)  DEFAULT 'Inter',
    section_order TEXT         DEFAULT NULL,       -- JSON array of section keys
    created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
