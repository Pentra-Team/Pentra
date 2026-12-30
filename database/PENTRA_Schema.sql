-- MySQL dump 10.13  Distrib 8.4.7, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: pentra
-- ------------------------------------------------------
-- Server version	8.4.7

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `audit_logs`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `actor_user_id` bigint unsigned DEFAULT NULL,
  `entity_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_id` bigint unsigned DEFAULT NULL,
  `action` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `old_values_json` json DEFAULT NULL,
  `new_values_json` json DEFAULT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci,
  `occurred_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_audit_entity_date` (`entity_name`,`entity_id`,`occurred_at`),
  KEY `fk_audit_actor` (`actor_user_id`),
  CONSTRAINT `fk_audit_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `center_images`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `center_images` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `center_id` bigint unsigned NOT NULL,
  `image_path` varchar(2048) COLLATE utf8mb4_unicode_ci NOT NULL,
  `caption` text COLLATE utf8mb4_unicode_ci,
  `display_order` int unsigned NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `fk_center_images_center_id` (`center_id`),
  CONSTRAINT `fk_center_images_center_id` FOREIGN KEY (`center_id`) REFERENCES `partner_centers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `center_specializations`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `center_specializations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `center_id` bigint unsigned NOT NULL,
  `specialization_id` bigint unsigned NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `center_id` (`center_id`,`specialization_id`),
  KEY `fk_center_specializations_specialization_id` (`specialization_id`),
  CONSTRAINT `fk_center_specializations_center_id` FOREIGN KEY (`center_id`) REFERENCES `partner_centers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_center_specializations_specialization_id` FOREIGN KEY (`specialization_id`) REFERENCES `specializations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `certificate_status_history`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `certificate_status_history` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `certificate_id` bigint unsigned NOT NULL,
  `previous_status` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `new_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `change_reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `related_grade_correction_id` bigint unsigned DEFAULT NULL,
  `changed_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_csh_certificate` (`certificate_id`),
  KEY `fk_csh_grade_correction` (`related_grade_correction_id`),
  CONSTRAINT `fk_csh_certificate` FOREIGN KEY (`certificate_id`) REFERENCES `certificates` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_csh_grade_correction` FOREIGN KEY (`related_grade_correction_id`) REFERENCES `grade_corrections` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `certificates`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `certificates` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `final_result_id` bigint unsigned NOT NULL,
  `verification_number` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `holder_name_snapshot` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `course_title_snapshot` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `trainer_name_snapshot` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `pdf_file_path` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `issued_at` datetime(6) NOT NULL,
  `validity_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'valid',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `final_result_id` (`final_result_id`),
  UNIQUE KEY `verification_number` (`verification_number`),
  CONSTRAINT `fk_certificates_final_result_id` FOREIGN KEY (`final_result_id`) REFERENCES `final_results` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_certificates_validity` CHECK ((`validity_status` in (_utf8mb4'valid',_utf8mb4'invalid')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `content_reports`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `content_reports` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reporter_id` bigint unsigned NOT NULL,
  `reported_user_id` bigint unsigned DEFAULT NULL,
  `reported_course_id` bigint unsigned DEFAULT NULL,
  `reported_review_id` bigint unsigned DEFAULT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `report_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `reviewed_by_admin_id` bigint unsigned DEFAULT NULL,
  `admin_action` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reviewed_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `idx_reports_status_date` (`report_status`,`created_at`),
  KEY `fk_reports_reporter` (`reporter_id`),
  KEY `fk_reports_reported_user` (`reported_user_id`),
  KEY `fk_reports_reported_course` (`reported_course_id`),
  KEY `fk_reports_reported_review` (`reported_review_id`),
  KEY `fk_reports_admin` (`reviewed_by_admin_id`),
  CONSTRAINT `fk_reports_admin` FOREIGN KEY (`reviewed_by_admin_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_reports_reported_course` FOREIGN KEY (`reported_course_id`) REFERENCES `courses` (`id`),
  CONSTRAINT `fk_reports_reported_review` FOREIGN KEY (`reported_review_id`) REFERENCES `course_reviews` (`id`),
  CONSTRAINT `fk_reports_reported_user` FOREIGN KEY (`reported_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_reports_reporter` FOREIGN KEY (`reporter_id`) REFERENCES `users` (`id`),
  CONSTRAINT `chk_report_single_target` CHECK (((((`reported_user_id` is not null) + (`reported_course_id` is not null)) + (`reported_review_id` is not null)) = 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `course_deletion_requests`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_deletion_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `course_id` bigint unsigned NOT NULL,
  `trainer_id` bigint unsigned NOT NULL,
  `deletion_reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reviewed_by_admin_id` bigint unsigned DEFAULT NULL,
  `review_reason` text COLLATE utf8mb4_unicode_ci,
  `requested_at` datetime(6) NOT NULL,
  `reviewed_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_deletion_requests_status_date` (`request_status`,`requested_at`),
  KEY `fk_deletion_requests_course_id` (`course_id`),
  KEY `fk_deletion_requests_trainer_id` (`trainer_id`),
  KEY `fk_deletion_requests_admin_id` (`reviewed_by_admin_id`),
  CONSTRAINT `fk_deletion_requests_admin_id` FOREIGN KEY (`reviewed_by_admin_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_deletion_requests_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_deletion_requests_trainer_id` FOREIGN KEY (`trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `course_modification_requests`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_modification_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `course_id` bigint unsigned NOT NULL,
  `trainer_id` bigint unsigned NOT NULL,
  `proposed_changes_json` json NOT NULL,
  `request_reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reviewed_by_admin_id` bigint unsigned DEFAULT NULL,
  `review_reason` text COLLATE utf8mb4_unicode_ci,
  `requested_at` datetime(6) NOT NULL,
  `reviewed_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_modification_requests_status_date` (`request_status`,`requested_at`),
  KEY `fk_modification_requests_course_id` (`course_id`),
  KEY `fk_modification_requests_trainer_id` (`trainer_id`),
  KEY `fk_modification_requests_admin_id` (`reviewed_by_admin_id`),
  CONSTRAINT `fk_modification_requests_admin_id` FOREIGN KEY (`reviewed_by_admin_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_modification_requests_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_modification_requests_trainer_id` FOREIGN KEY (`trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `course_reviews`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_reviews` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `enrollment_id` bigint unsigned NOT NULL,
  `learner_id` bigint unsigned NOT NULL,
  `course_id` bigint unsigned NOT NULL,
  `course_rating` tinyint unsigned DEFAULT NULL,
  `trainer_rating` tinyint unsigned DEFAULT NULL,
  `course_comment` text COLLATE utf8mb4_unicode_ci,
  `trainer_comment` text COLLATE utf8mb4_unicode_ci,
  `moderation_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'published',
  `moderated_by_admin_id` bigint unsigned DEFAULT NULL,
  `moderated_at` datetime(6) DEFAULT NULL,
  `published_at` datetime(6) NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `learner_id` (`learner_id`,`course_id`),
  KEY `idx_reviews_course_status` (`course_id`,`moderation_status`,`published_at`),
  KEY `fk_reviews_enrollment` (`enrollment_id`),
  KEY `fk_reviews_admin` (`moderated_by_admin_id`),
  CONSTRAINT `fk_reviews_admin` FOREIGN KEY (`moderated_by_admin_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_reviews_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_reviews_enrollment` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_reviews_learner` FOREIGN KEY (`learner_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_course_rating` CHECK ((`course_rating` between 1 and 5)),
  CONSTRAINT `chk_review_has_rating` CHECK (((`course_rating` is not null) or (`trainer_rating` is not null))),
  CONSTRAINT `chk_trainer_rating` CHECK ((`trainer_rating` between 1 and 5))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `course_withdrawal_requests`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_withdrawal_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `enrollment_id` bigint unsigned NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending_trainer',
  `trainer_decision` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `trainer_reviewed_by_id` bigint unsigned DEFAULT NULL,
  `trainer_reviewed_at` datetime(6) DEFAULT NULL,
  `admin_decision` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `admin_reviewed_by_id` bigint unsigned DEFAULT NULL,
  `admin_reviewed_at` datetime(6) DEFAULT NULL,
  `requested_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_withdrawal_status_date` (`request_status`,`requested_at`),
  KEY `idx_withdrawal_enrollment_status` (`enrollment_id`,`request_status`),
  KEY `fk_withdrawal_trainer_id` (`trainer_reviewed_by_id`),
  KEY `fk_withdrawal_admin_id` (`admin_reviewed_by_id`),
  CONSTRAINT `fk_withdrawal_admin_id` FOREIGN KEY (`admin_reviewed_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_withdrawal_enrollment_id` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments` (`id`),
  CONSTRAINT `fk_withdrawal_trainer_id` FOREIGN KEY (`trainer_reviewed_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `chk_withdrawal_admin_decision` CHECK ((`admin_decision` in (_utf8mb4'pending',_utf8mb4'approved',_utf8mb4'rejected'))),
  CONSTRAINT `chk_withdrawal_admin_review` CHECK (((`admin_decision` = _utf8mb4'pending') or ((`admin_reviewed_by_id` is not null) and (`admin_reviewed_at` is not null) and (`trainer_decision` = _utf8mb4'approved')))),
  CONSTRAINT `chk_withdrawal_final_approval` CHECK (((`request_status` <> _utf8mb4'approved') or ((`trainer_decision` = _utf8mb4'approved') and (`admin_decision` = _utf8mb4'approved')))),
  CONSTRAINT `chk_withdrawal_pending_admin` CHECK (((`request_status` <> _utf8mb4'pending_admin') or (`trainer_decision` = _utf8mb4'approved'))),
  CONSTRAINT `chk_withdrawal_request_status` CHECK ((`request_status` in (_utf8mb4'pending_trainer',_utf8mb4'pending_admin',_utf8mb4'approved',_utf8mb4'rejected',_utf8mb4'cancelled'))),
  CONSTRAINT `chk_withdrawal_trainer_decision` CHECK ((`trainer_decision` in (_utf8mb4'pending',_utf8mb4'approved',_utf8mb4'rejected'))),
  CONSTRAINT `chk_withdrawal_trainer_review` CHECK (((`trainer_decision` = _utf8mb4'pending') or ((`trainer_reviewed_by_id` is not null) and (`trainer_reviewed_at` is not null))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `courses`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `courses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `trainer_id` bigint unsigned NOT NULL,
  `specialization_id` bigint unsigned NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` decimal(12,2) NOT NULL,
  `currency` char(3) COLLATE utf8mb4_unicode_ci NOT NULL,
  `duration_hours` decimal(8,2) DEFAULT NULL,
  `delivery_mode` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `passing_threshold` decimal(5,2) DEFAULT NULL,
  `publication_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `published_at` datetime(6) DEFAULT NULL,
  `archived_at` datetime(6) DEFAULT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `idx_courses_specialization_status` (`specialization_id`,`publication_status`),
  KEY `idx_courses_trainer_status` (`trainer_id`,`publication_status`),
  CONSTRAINT `fk_courses_specialization_id` FOREIGN KEY (`specialization_id`) REFERENCES `specializations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_courses_trainer_id` FOREIGN KEY (`trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_courses_duration` CHECK ((`duration_hours` > 0)),
  CONSTRAINT `chk_courses_passing_threshold` CHECK ((`passing_threshold` between 0 and 100)),
  CONSTRAINT `chk_courses_price` CHECK ((`price` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `email_change_requests`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_change_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `new_email` varchar(254) COLLATE utf8mb4_unicode_ci NOT NULL,
  `verification_token_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `expires_at` datetime(6) NOT NULL,
  `verified_at` datetime(6) DEFAULT NULL,
  `request_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `verification_token_hash` (`verification_token_hash`),
  KEY `fk_email_change_user` (`user_id`),
  CONSTRAINT `fk_email_change_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_email_change_expiration` CHECK ((`expires_at` > `created_at`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `enrollments`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `enrollments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `learner_id` bigint unsigned NOT NULL,
  `course_id` bigint unsigned NOT NULL,
  `payment_id` bigint unsigned NOT NULL,
  `enrollment_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `active_enrollment_guard` tinyint unsigned GENERATED ALWAYS AS ((case when (`enrollment_status` <> _utf8mb4'withdrawn') then 1 else NULL end)) STORED,
  `enrolled_at` datetime(6) NOT NULL,
  `withdrawn_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `payment_id` (`payment_id`),
  UNIQUE KEY `uq_enrollments_learner_record` (`learner_id`,`id`),
  UNIQUE KEY `learner_id` (`learner_id`,`course_id`,`active_enrollment_guard`),
  KEY `idx_enrollments_learner_status` (`learner_id`,`enrollment_status`),
  KEY `idx_enrollments_course_status` (`course_id`,`enrollment_status`),
  CONSTRAINT `fk_enrollments_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_enrollments_learner_id` FOREIGN KEY (`learner_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_enrollments_payment_id` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_enrollments_status` CHECK ((`enrollment_status` in (_utf8mb4'active',_utf8mb4'completed',_utf8mb4'withdrawn'))),
  CONSTRAINT `chk_enrollments_withdrawal` CHECK ((((`enrollment_status` = _utf8mb4'withdrawn') and (`withdrawn_at` is not null)) or ((`enrollment_status` <> _utf8mb4'withdrawn') and (`withdrawn_at` is null))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `final_results`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `final_results` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `enrollment_id` bigint unsigned NOT NULL,
  `final_grade` decimal(5,2) NOT NULL,
  `passing_threshold_at_finalization` decimal(5,2) DEFAULT NULL,
  `result_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `trainer_finalized_by_id` bigint unsigned DEFAULT NULL,
  `trainer_finalized_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `enrollment_id` (`enrollment_id`),
  KEY `fk_final_results_trainer_id` (`trainer_finalized_by_id`),
  CONSTRAINT `fk_final_results_enrollment_id` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments` (`id`),
  CONSTRAINT `fk_final_results_trainer_id` FOREIGN KEY (`trainer_finalized_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `chk_final_results_approval` CHECK (((`result_status` <> _utf8mb4'approved') or ((`trainer_finalized_by_id` is not null) and (`trainer_finalized_at` is not null) and (`passing_threshold_at_finalization` is not null)))),
  CONSTRAINT `chk_final_results_grade` CHECK ((`final_grade` between 0 and 100)),
  CONSTRAINT `chk_final_results_threshold` CHECK ((`passing_threshold_at_finalization` between 0 and 100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `grade_corrections`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `grade_corrections` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `final_result_id` bigint unsigned NOT NULL,
  `previous_grade` decimal(5,2) NOT NULL,
  `new_grade` decimal(5,2) NOT NULL,
  `correction_reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `corrected_by_trainer_id` bigint unsigned NOT NULL,
  `corrected_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_grade_corrections_result_id` (`final_result_id`),
  KEY `fk_grade_corrections_trainer_id` (`corrected_by_trainer_id`),
  CONSTRAINT `fk_grade_corrections_result_id` FOREIGN KEY (`final_result_id`) REFERENCES `final_results` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_grade_corrections_trainer_id` FOREIGN KEY (`corrected_by_trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_grade_corrections_new` CHECK ((`new_grade` between 0 and 100)),
  CONSTRAINT `chk_grade_corrections_previous` CHECK ((`previous_grade` between 0 and 100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `in_person_attendance`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `in_person_attendance` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `session_id` bigint unsigned NOT NULL,
  `enrollment_id` bigint unsigned NOT NULL,
  `is_present` tinyint unsigned NOT NULL,
  `recorded_by_trainer_id` bigint unsigned NOT NULL,
  `recorded_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `session_id` (`session_id`,`enrollment_id`),
  KEY `fk_attendance_enrollment_id` (`enrollment_id`),
  KEY `fk_attendance_trainer_id` (`recorded_by_trainer_id`),
  CONSTRAINT `fk_attendance_enrollment_id` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_attendance_session_id` FOREIGN KEY (`session_id`) REFERENCES `training_sessions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_attendance_trainer_id` FOREIGN KEY (`recorded_by_trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_attendance_is_present` CHECK ((`is_present` in (0,1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `learner_account_closure_requests`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `learner_account_closure_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `learner_id` bigint unsigned NOT NULL,
  `closure_reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `reviewed_by_admin_id` bigint unsigned DEFAULT NULL,
  `review_reason` text COLLATE utf8mb4_unicode_ci,
  `requested_at` datetime(6) NOT NULL,
  `reviewed_at` datetime(6) DEFAULT NULL,
  `closed_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_closure_status_date` (`request_status`,`requested_at`),
  KEY `fk_closure_learner` (`learner_id`),
  KEY `fk_closure_admin` (`reviewed_by_admin_id`),
  CONSTRAINT `fk_closure_admin` FOREIGN KEY (`reviewed_by_admin_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_closure_learner` FOREIGN KEY (`learner_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `learning_roadmaps`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `learning_roadmaps` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `attempt_id` bigint unsigned NOT NULL,
  `learner_id` bigint unsigned NOT NULL,
  `specialization_id` bigint unsigned NOT NULL,
  `generated_at` datetime(6) NOT NULL,
  `roadmap_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `attempt_id` (`attempt_id`),
  KEY `fk_learning_roadmaps_learner_id` (`learner_id`),
  KEY `fk_learning_roadmaps_specialization_id` (`specialization_id`),
  CONSTRAINT `fk_learning_roadmaps_attempt_id` FOREIGN KEY (`attempt_id`) REFERENCES `placement_attempts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_learning_roadmaps_learner_id` FOREIGN KEY (`learner_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_learning_roadmaps_specialization_id` FOREIGN KEY (`specialization_id`) REFERENCES `specializations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `lecture_completions`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lecture_completions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `enrollment_id` bigint unsigned NOT NULL,
  `lecture_id` bigint unsigned NOT NULL,
  `completed_at` datetime(6) NOT NULL,
  `completion_source` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `enrollment_id` (`enrollment_id`,`lecture_id`),
  KEY `fk_lecture_completions_lecture_id` (`lecture_id`),
  CONSTRAINT `fk_lecture_completions_enrollment_id` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_lecture_completions_lecture_id` FOREIGN KEY (`lecture_id`) REFERENCES `lectures` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_lecture_completions_source` CHECK ((`completion_source` in (_utf8mb4'manual',_utf8mb4'trainer')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `lecture_materials`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lecture_materials` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `lecture_id` bigint unsigned NOT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_path` varchar(2048) COLLATE utf8mb4_unicode_ci NOT NULL,
  `material_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `fk_lecture_materials_lecture_id` (`lecture_id`),
  CONSTRAINT `fk_lecture_materials_lecture_id` FOREIGN KEY (`lecture_id`) REFERENCES `lectures` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `lectures`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lectures` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `course_id` bigint unsigned NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `lecture_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `position` int unsigned NOT NULL,
  `is_required` tinyint unsigned NOT NULL DEFAULT '1',
  `publication_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `scheduled_publish_at` datetime(6) DEFAULT NULL,
  `published_at` datetime(6) DEFAULT NULL,
  `recorded_video_path` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `idx_lectures_course_position` (`course_id`,`position`),
  KEY `idx_lectures_status_schedule` (`publication_status`,`scheduled_publish_at`),
  CONSTRAINT `fk_lectures_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_lectures_is_required` CHECK ((`is_required` in (0,1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `notification_deliveries`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification_deliveries` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `notification_id` bigint unsigned NOT NULL,
  `channel` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `delivery_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `attempt_count` int unsigned NOT NULL DEFAULT '0',
  `last_error` text COLLATE utf8mb4_unicode_ci,
  `delivered_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `notification_id` (`notification_id`,`channel`),
  KEY `idx_deliveries_status_channel` (`delivery_status`,`channel`),
  CONSTRAINT `fk_deliveries_notification` FOREIGN KEY (`notification_id`) REFERENCES `notifications` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_delivery_channel` CHECK ((`channel` in (_utf8mb4'in_app',_utf8mb4'email')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `notification_preferences`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification_preferences` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `event_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_enabled` tinyint unsigned NOT NULL DEFAULT '1',
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`,`event_type`),
  CONSTRAINT `fk_preferences_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_preferences_email` CHECK ((`email_enabled` in (0,1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `notifications`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `recipient_user_id` bigint unsigned NOT NULL,
  `event_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_essential` tinyint unsigned NOT NULL DEFAULT '0',
  `read_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `idx_notifications_recipient` (`recipient_user_id`,`read_at`,`created_at`),
  CONSTRAINT `fk_notifications_recipient` FOREIGN KEY (`recipient_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_notification_essential` CHECK ((`is_essential` in (0,1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `partner_centers`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `partner_centers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logo_path` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facilities` text COLLATE utf8mb4_unicode_ci,
  `advantages` text COLLATE utf8mb4_unicode_ci,
  `training_services` text COLLATE utf8mb4_unicode_ci,
  `contact_phone` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contact_email` varchar(254) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `partnership_percentage` decimal(5,2) DEFAULT NULL,
  `agreement_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `managed_by_admin_id` bigint unsigned DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `fk_partner_centers_admin_id` (`managed_by_admin_id`),
  CONSTRAINT `fk_partner_centers_admin_id` FOREIGN KEY (`managed_by_admin_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_partnership_percentage` CHECK ((`partnership_percentage` between 0 and 100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `password_reset_requests`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `reset_token_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `expires_at` datetime(6) NOT NULL,
  `used_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `reset_token_hash` (`reset_token_hash`),
  KEY `fk_password_reset_user` (`user_id`),
  CONSTRAINT `fk_password_reset_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_password_reset_expiration` CHECK ((`expires_at` > `created_at`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `payments`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `learner_id` bigint unsigned NOT NULL,
  `course_id` bigint unsigned NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `currency` char(3) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_method` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `transaction_reference` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `idempotency_key` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `paid_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `transaction_reference` (`transaction_reference`),
  UNIQUE KEY `idempotency_key` (`idempotency_key`),
  KEY `idx_payments_learner_course_status` (`learner_id`,`course_id`,`payment_status`),
  KEY `fk_payments_course_id` (`course_id`),
  CONSTRAINT `fk_payments_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_payments_learner_id` FOREIGN KEY (`learner_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_payments_amount` CHECK ((`amount` >= 0)),
  CONSTRAINT `chk_payments_paid_at` CHECK (((`payment_status` <> _utf8mb4'successful') or (`paid_at` is not null))),
  CONSTRAINT `chk_payments_status` CHECK ((`payment_status` in (_utf8mb4'pending',_utf8mb4'successful',_utf8mb4'failed',_utf8mb4'cancelled',_utf8mb4'refunded')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `placement_answers`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `placement_answers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `attempt_question_id` bigint unsigned NOT NULL,
  `selected_option_key` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `essay_answer` text COLLATE utf8mb4_unicode_ci,
  `awarded_score` decimal(10,2) DEFAULT NULL,
  `graded_by_trainer_id` bigint unsigned DEFAULT NULL,
  `graded_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `attempt_question_id` (`attempt_question_id`),
  KEY `idx_placement_answers_trainer_grading` (`graded_by_trainer_id`,`graded_at`),
  CONSTRAINT `fk_placement_answers_attempt_question_id` FOREIGN KEY (`attempt_question_id`) REFERENCES `placement_attempt_questions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_placement_answers_trainer_id` FOREIGN KEY (`graded_by_trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_placement_answers_score` CHECK ((`awarded_score` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `placement_attempt_questions`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `placement_attempt_questions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `attempt_id` bigint unsigned NOT NULL,
  `source_question_id` bigint unsigned NOT NULL,
  `author_trainer_id` bigint unsigned NOT NULL,
  `question_type_snapshot` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `question_text_snapshot` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `options_snapshot_json` json DEFAULT NULL,
  `correct_option_key_snapshot` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `max_score_snapshot` decimal(10,2) NOT NULL,
  `display_order` int unsigned NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `attempt_id` (`attempt_id`,`source_question_id`),
  UNIQUE KEY `attempt_id_2` (`attempt_id`,`display_order`),
  KEY `fk_attempt_questions_source_id` (`source_question_id`),
  KEY `fk_attempt_questions_trainer_id` (`author_trainer_id`),
  CONSTRAINT `fk_attempt_questions_attempt_id` FOREIGN KEY (`attempt_id`) REFERENCES `placement_attempts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_attempt_questions_source_id` FOREIGN KEY (`source_question_id`) REFERENCES `placement_questions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_attempt_questions_trainer_id` FOREIGN KEY (`author_trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_attempt_questions_score` CHECK ((`max_score_snapshot` > 0)),
  CONSTRAINT `chk_attempt_questions_type` CHECK ((`question_type_snapshot` in (_utf8mb4'mcq',_utf8mb4'essay')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `placement_attempts`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `placement_attempts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `test_id` bigint unsigned NOT NULL,
  `specialization_id` bigint unsigned NOT NULL,
  `learner_id` bigint unsigned NOT NULL,
  `enrollment_id` bigint unsigned NOT NULL,
  `started_at` datetime(6) NOT NULL,
  `expires_at` datetime(6) NOT NULL,
  `submitted_at` datetime(6) DEFAULT NULL,
  `submission_mode` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `attempt_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'in_progress',
  `total_score` decimal(10,2) DEFAULT NULL,
  `finalized_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `learner_id` (`learner_id`,`specialization_id`),
  KEY `idx_placement_attempts_status_expiry` (`attempt_status`,`expires_at`),
  KEY `fk_placement_attempts_test_id` (`test_id`),
  KEY `fk_placement_attempts_specialization_id` (`specialization_id`),
  KEY `fk_placement_attempts_enrollment_id` (`enrollment_id`),
  CONSTRAINT `fk_placement_attempts_enrollment_id` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_placement_attempts_learner_id` FOREIGN KEY (`learner_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_placement_attempts_specialization_id` FOREIGN KEY (`specialization_id`) REFERENCES `specializations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_placement_attempts_test_id` FOREIGN KEY (`test_id`) REFERENCES `placement_tests` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_placement_attempts_expiry` CHECK ((`expires_at` > `started_at`)),
  CONSTRAINT `chk_placement_attempts_finalization` CHECK (((`finalized_at` is null) or ((`submitted_at` is not null) and (`finalized_at` >= `submitted_at`)))),
  CONSTRAINT `chk_placement_attempts_score` CHECK ((`total_score` >= 0)),
  CONSTRAINT `chk_placement_attempts_submission_consistency` CHECK ((((`submitted_at` is null) and (`submission_mode` is null)) or ((`submitted_at` is not null) and (`submission_mode` is not null)))),
  CONSTRAINT `chk_placement_attempts_submission_mode` CHECK ((`submission_mode` in (_utf8mb4'manual',_utf8mb4'automatic'))),
  CONSTRAINT `chk_placement_attempts_submission_time` CHECK (((`submitted_at` is null) or (`submitted_at` >= `started_at`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `placement_questions`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `placement_questions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `specialization_id` bigint unsigned NOT NULL,
  `author_trainer_id` bigint unsigned NOT NULL,
  `question_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `question_text` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `max_score` decimal(10,2) NOT NULL,
  `question_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `idx_placement_questions_specialization_status` (`specialization_id`,`question_status`),
  KEY `fk_placement_questions_author_trainer_id` (`author_trainer_id`),
  CONSTRAINT `fk_placement_questions_author_trainer_id` FOREIGN KEY (`author_trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_placement_questions_specialization_id` FOREIGN KEY (`specialization_id`) REFERENCES `specializations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_placement_questions_score` CHECK ((`max_score` > 0)),
  CONSTRAINT `chk_placement_questions_type` CHECK ((`question_type` in (_utf8mb4'mcq',_utf8mb4'essay')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `placement_test_questions`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `placement_test_questions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `test_id` bigint unsigned NOT NULL,
  `question_id` bigint unsigned NOT NULL,
  `display_order` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `test_id` (`test_id`,`question_id`),
  UNIQUE KEY `test_id_2` (`test_id`,`display_order`),
  KEY `fk_placement_test_questions_question_id` (`question_id`),
  CONSTRAINT `fk_placement_test_questions_question_id` FOREIGN KEY (`question_id`) REFERENCES `placement_questions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_placement_test_questions_test_id` FOREIGN KEY (`test_id`) REFERENCES `placement_tests` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `placement_tests`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `placement_tests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `specialization_id` bigint unsigned NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `question_count` int unsigned NOT NULL,
  `duration_minutes` int unsigned NOT NULL,
  `test_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `specialization_id` (`specialization_id`),
  CONSTRAINT `fk_placement_tests_specialization_id` FOREIGN KEY (`specialization_id`) REFERENCES `specializations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_placement_tests_duration` CHECK ((`duration_minutes` > 0)),
  CONSTRAINT `chk_placement_tests_question_count` CHECK ((`question_count` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `question_options`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `question_options` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `question_id` bigint unsigned NOT NULL,
  `option_text` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_correct` tinyint unsigned NOT NULL DEFAULT '0',
  `display_order` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `question_id` (`question_id`,`display_order`),
  CONSTRAINT `fk_question_options_question_id` FOREIGN KEY (`question_id`) REFERENCES `placement_questions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_question_options_is_correct` CHECK ((`is_correct` in (0,1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `roadmap_step_progress`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roadmap_step_progress` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `roadmap_step_id` bigint unsigned NOT NULL,
  `step_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `completed_at` datetime(6) DEFAULT NULL,
  `skipped_at` datetime(6) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `roadmap_step_id` (`roadmap_step_id`),
  CONSTRAINT `fk_roadmap_step_progress_step_id` FOREIGN KEY (`roadmap_step_id`) REFERENCES `roadmap_steps` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `roadmap_steps`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roadmap_steps` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `roadmap_id` bigint unsigned NOT NULL,
  `linked_lecture_id` bigint unsigned DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource_link` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `position` int unsigned NOT NULL,
  `is_skippable` tinyint unsigned NOT NULL DEFAULT '0',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `roadmap_id` (`roadmap_id`,`position`),
  KEY `fk_roadmap_steps_lecture_id` (`linked_lecture_id`),
  CONSTRAINT `fk_roadmap_steps_lecture_id` FOREIGN KEY (`linked_lecture_id`) REFERENCES `lectures` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_roadmap_steps_roadmap_id` FOREIGN KEY (`roadmap_id`) REFERENCES `learning_roadmaps` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_roadmap_steps_is_skippable` CHECK ((`is_skippable` in (0,1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `specializations`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `specializations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `trainer_applications`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `trainer_applications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `trainer_id` bigint unsigned NOT NULL,
  `application_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `contract_confirmed_at` datetime(6) DEFAULT NULL,
  `submitted_at` datetime(6) NOT NULL,
  `reviewed_by_admin_id` bigint unsigned DEFAULT NULL,
  `review_reason` text COLLATE utf8mb4_unicode_ci,
  `reviewed_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_applications_status_date` (`application_status`,`submitted_at`),
  KEY `fk_trainer_applications_trainer_id` (`trainer_id`),
  KEY `fk_trainer_applications_admin_id` (`reviewed_by_admin_id`),
  CONSTRAINT `fk_trainer_applications_admin_id` FOREIGN KEY (`reviewed_by_admin_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_trainer_applications_trainer_id` FOREIGN KEY (`trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `trainer_departure_requests`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `trainer_departure_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `trainer_id` bigint unsigned NOT NULL,
  `departure_reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `reviewed_by_admin_id` bigint unsigned DEFAULT NULL,
  `review_reason` text COLLATE utf8mb4_unicode_ci,
  `requested_at` datetime(6) NOT NULL,
  `reviewed_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_departure_status_date` (`request_status`,`requested_at`),
  KEY `fk_departure_trainer` (`trainer_id`),
  KEY `fk_departure_admin` (`reviewed_by_admin_id`),
  CONSTRAINT `fk_departure_admin` FOREIGN KEY (`reviewed_by_admin_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_departure_trainer` FOREIGN KEY (`trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `trainer_profiles`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `trainer_profiles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `bio` text COLLATE utf8mb4_unicode_ci,
  `qualifications` text COLLATE utf8mb4_unicode_ci,
  `experience` text COLLATE utf8mb4_unicode_ci,
  `archived_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `fk_trainer_profiles_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `trainer_specializations`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `trainer_specializations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `trainer_id` bigint unsigned NOT NULL,
  `specialization_id` bigint unsigned NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `trainer_id` (`trainer_id`,`specialization_id`),
  KEY `fk_trainer_specializations_specialization_id` (`specialization_id`),
  CONSTRAINT `fk_trainer_specializations_specialization_id` FOREIGN KEY (`specialization_id`) REFERENCES `specializations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_trainer_specializations_trainer_id` FOREIGN KEY (`trainer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `training_sessions`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `training_sessions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `course_id` bigint unsigned NOT NULL,
  `lecture_id` bigint unsigned DEFAULT NULL,
  `session_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `meeting_link` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `location` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `starts_at` datetime(6) NOT NULL,
  `ends_at` datetime(6) NOT NULL,
  `session_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'scheduled',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `idx_training_sessions_course_date` (`course_id`,`starts_at`),
  KEY `fk_training_sessions_lecture_id` (`lecture_id`),
  CONSTRAINT `fk_training_sessions_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_training_sessions_lecture_id` FOREIGN KEY (`lecture_id`) REFERENCES `lectures` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_training_sessions_time` CHECK ((`ends_at` > `starts_at`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_sessions`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_devices` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `device_identifier_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `device_label` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slot_no` tinyint unsigned DEFAULT NULL,
  `verified_at` datetime(6) NOT NULL,
  `last_activity_at` datetime(6) NOT NULL,
  `revoked_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_devices_user_identifier` (`user_id`,`device_identifier_hash`),
  UNIQUE KEY `uq_devices_user_id` (`user_id`,`id`),
  UNIQUE KEY `uq_devices_user_slot` (`user_id`,`slot_no`),
  KEY `idx_devices_user_revoked` (`user_id`,`revoked_at`),
  CONSTRAINT `fk_devices_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_devices_dates` CHECK (((`last_activity_at` >= `verified_at`) and ((`revoked_at` is null) or (`revoked_at` >= `verified_at`)))),
  CONSTRAINT `chk_devices_slot_status` CHECK ((((`revoked_at` is null) and (`slot_no` is not null) and (`slot_no` in (1,2))) or ((`revoked_at` is not null) and (`slot_no` is null))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `user_sessions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `device_id` bigint unsigned DEFAULT NULL,
  `session_identifier_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `last_activity_at` datetime(6) NOT NULL,
  `revoked_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `session_identifier_hash` (`session_identifier_hash`),
  UNIQUE KEY `uq_sessions_user_id` (`user_id`,`id`),
  KEY `idx_sessions_user_device` (`user_id`,`device_id`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_sessions_user_device` FOREIGN KEY (`user_id`, `device_id`) REFERENCES `user_devices` (`user_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lecture_playback_sessions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `learner_id` bigint unsigned NOT NULL,
  `user_session_id` bigint unsigned NOT NULL,
  `enrollment_id` bigint unsigned NOT NULL,
  `lecture_id` bigint unsigned NOT NULL,
  `playback_identifier_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `started_at` datetime(6) NOT NULL,
  `last_heartbeat_at` datetime(6) NOT NULL,
  `expires_at` datetime(6) NOT NULL,
  `ended_at` datetime(6) DEFAULT NULL,
  `active_slot` tinyint unsigned GENERATED ALWAYS AS ((case when (`ended_at` is null) then 1 else NULL end)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_playback_identifier` (`playback_identifier_hash`),
  UNIQUE KEY `uq_playback_learner_active` (`learner_id`,`active_slot`),
  KEY `idx_playback_learner_session` (`learner_id`,`user_session_id`),
  KEY `idx_playback_learner_enrollment` (`learner_id`,`enrollment_id`),
  KEY `idx_playback_lecture` (`lecture_id`),
  KEY `idx_playback_expiration` (`ended_at`,`expires_at`),
  CONSTRAINT `fk_playback_learner` FOREIGN KEY (`learner_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_playback_learner_enrollment` FOREIGN KEY (`learner_id`, `enrollment_id`) REFERENCES `enrollments` (`learner_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_playback_learner_session` FOREIGN KEY (`learner_id`, `user_session_id`) REFERENCES `user_sessions` (`user_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_playback_lecture` FOREIGN KEY (`lecture_id`) REFERENCES `lectures` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_playback_dates` CHECK (((`last_heartbeat_at` >= `started_at`) and (`expires_at` > `last_heartbeat_at`) and ((`ended_at` is null) or (`ended_at` >= `started_at`))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `users`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(254) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gender` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_of_birth` date NOT NULL,
  `phone` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `profile_image_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `account_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `email_verified_at` datetime(6) DEFAULT NULL,
  `closed_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_users_role_status` (`role`,`account_status`),
  CONSTRAINT `chk_users_role` CHECK ((`role` in (_utf8mb4'learner',_utf8mb4'trainer',_utf8mb4'admin')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-25 23:29:03
