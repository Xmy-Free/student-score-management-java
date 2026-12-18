/*
SQLyog Ultimate v8.32 
MySQL - 5.5.40 : Database - studentmanager
*********************************************************************
*/

/*
执行说明：
1. 建议使用 MySQL 8.0 客户端执行，字符集统一为 utf8；
2. 脚本会自动创建 studentmanager 库并写入演示数据；
3. 重复执行前请先删除旧库，避免主键冲突。
*/

/*!40101 SET NAMES utf8 */;

/*!40101 SET SQL_MODE=''*/;

/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
CREATE DATABASE /*!32312 IF NOT EXISTS*/`studentmanager` /*!40100 DEFAULT CHARACTER SET utf8 */;

USE `studentmanager`;

/*Table structure for table `s_admin` */

DROP TABLE IF EXISTS `s_admin`;

CREATE TABLE `s_admin` (
  `id` int(5) NOT NULL AUTO_INCREMENT,
  `username` varchar(32) NOT NULL,
  `password` varchar(32) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`,`username`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8;

/*Data for the table `s_admin` */

insert  into `s_admin`(`id`,`username`,`password`,`status`) values (1,'admin','123456',1),(2,'梁奕琦','123456',1);

/*Table structure for table `s_attendance` */

DROP TABLE IF EXISTS `s_attendance`;

CREATE TABLE `s_attendance` (
  `id` int(5) NOT NULL AUTO_INCREMENT,
  `course_id` int(5) NOT NULL,
  `student_id` int(5) NOT NULL,
  `type` varchar(11) NOT NULL,
  `date` varchar(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `attendance_course_foreign_key` (`course_id`),
  KEY `attendace_student_foreign_key` (`student_id`),
  CONSTRAINT `attendace_student_foreign_key` FOREIGN KEY (`student_id`) REFERENCES `s_student` (`id`),
  CONSTRAINT `attendance_course_foreign_key` FOREIGN KEY (`course_id`) REFERENCES `s_course` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8;

/*Data for the table `s_attendance` */

insert  into `s_attendance`(`id`,`course_id`,`student_id`,`type`,`date`) values (13,1,2,'上午','2018-09-04'),(14,1,4,'上午','2018-09-04'),(15,2,2,'上午','2019-07-02');

/*Table structure for table `s_college` */

DROP TABLE IF EXISTS `s_college`;

CREATE TABLE `s_college` (
  `id` int(5) NOT NULL AUTO_INCREMENT,
  `name` varchar(32) NOT NULL,
  `info` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_college_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8;

/*Data for the table `s_college` */

insert  into `s_college`(`id`,`name`,`info`) values (1,'软件学院','软件工程、软件测试与项目管理方向。'),(2,'计算机学院','计算机科学与技术、网络工程、人工智能与大数据方向。'),(3,'数学学院','数学与应用数学、统计学方向。');

/*Table structure for table `s_clazz` */

DROP TABLE IF EXISTS `s_clazz`;

CREATE TABLE `s_clazz` (
  `id` int(5) NOT NULL AUTO_INCREMENT,
  `name` varchar(32) NOT NULL,
  `info` varchar(128) DEFAULT NULL,
  `college_id` int(5) NOT NULL,
  `head_teacher_id` int(5) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_clazz_name` (`name`),
  UNIQUE KEY `uk_clazz_head_teacher` (`head_teacher_id`),
  KEY `clazz_college_foreign` (`college_id`),
  CONSTRAINT `clazz_college_foreign` FOREIGN KEY (`college_id`) REFERENCES `s_college` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8;

/*Data for the table `s_clazz` */

insert  into `s_clazz`(`id`,`name`,`info`,`college_id`) values (1,'软件一班','软件工程专业。',1),(3,'计算机科学与技术一班','计算机专业',2),(8,'数学一班','大学数学专业',3);

/*Table structure for table `s_course` */

DROP TABLE IF EXISTS `s_course`;

CREATE TABLE `s_course` (
  `id` int(5) NOT NULL AUTO_INCREMENT,
  `name` varchar(32) NOT NULL,
  `teacher_id` int(5) NOT NULL,
  `course_date` varchar(32) DEFAULT NULL,
  `selected_num` int(5) NOT NULL DEFAULT '0',
  `max_num` int(5) NOT NULL DEFAULT '50',
  `info` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_course_name` (`name`),
  KEY `course_teacher_foreign` (`teacher_id`),
  CONSTRAINT `course_teacher_foreign` FOREIGN KEY (`teacher_id`) REFERENCES `s_teacher` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8;

/*Data for the table `s_course` */

insert  into `s_course`(`id`,`name`,`teacher_id`,`course_date`,`selected_num`,`max_num`,`info`) values (1,'大学英语',9,'周三上午8点',49,50,'英语。'),(2,'大学数学',10,'周三上午10点',4,50,'数学。'),(3,'计算机基础',11,'周三上午',3,50,'计算机课程。');

/*Table structure for table `s_leave` */

DROP TABLE IF EXISTS `s_leave`;

CREATE TABLE `s_leave` (
  `id` int(5) NOT NULL AUTO_INCREMENT,
  `student_id` int(5) NOT NULL,
  `info` varchar(512) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '0',
  `remark` varchar(512) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `leave_student_foreign_key` (`student_id`),
  CONSTRAINT `leave_student_foreign_key` FOREIGN KEY (`student_id`) REFERENCES `s_student` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8;

/*Data for the table `s_leave` */

insert  into `s_leave`(`id`,`student_id`,`info`,`status`,`remark`) values (13,2,'世界这么大，想去看看',1,'同意，你很6');

/*Table structure for table `s_score` */

DROP TABLE IF EXISTS `s_score`;

CREATE TABLE `s_score` (
  `id` int(5) NOT NULL AUTO_INCREMENT,
  `student_id` int(5) NOT NULL,
  `course_id` int(5) NOT NULL,
  `score` double(5,2) NOT NULL,
  `remark` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `selected_course_student_fk` (`student_id`),
  KEY `selected_course_course_fk` (`course_id`),
  CONSTRAINT `s_score_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `s_course` (`id`),
  CONSTRAINT `s_score_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `s_student` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=69 DEFAULT CHARSET=utf8;

/*Data for the table `s_score` */

insert  into `s_score`(`id`,`student_id`,`course_id`,`score`,`remark`) values (67,4,2,78.00,'中等'),(68,9,1,50.00,'不及格');

/*Table structure for table `s_selected_course` */

DROP TABLE IF EXISTS `s_selected_course`;

CREATE TABLE `s_selected_course` (
  `id` int(5) NOT NULL AUTO_INCREMENT,
  `student_id` int(5) NOT NULL,
  `course_id` int(5) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `selected_course_student_fk` (`student_id`),
  KEY `selected_course_course_fk` (`course_id`),
  CONSTRAINT `selected_course_course_fk` FOREIGN KEY (`course_id`) REFERENCES `s_course` (`id`),
  CONSTRAINT `selected_course_student_fk` FOREIGN KEY (`student_id`) REFERENCES `s_student` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8;

/*Data for the table `s_selected_course` */

insert  into `s_selected_course`(`id`,`student_id`,`course_id`) values (18,2,1),(19,2,2),(20,2,3),(21,4,3),(22,4,2),(24,9,1);

/*Table structure for table `s_student` */

DROP TABLE IF EXISTS `s_student`;

CREATE TABLE `s_student` (
  `id` int(5) NOT NULL AUTO_INCREMENT,
  `sn` varchar(32) NOT NULL,
  `username` varchar(32) NOT NULL,
  `password` varchar(32) NOT NULL,
  `clazz_id` int(5) NOT NULL,
  `sex` varchar(5) NOT NULL DEFAULT '男',
  `mobile` varchar(12) DEFAULT NULL,
  `qq` varchar(18) DEFAULT NULL,
  `photo` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`,`sn`),
  UNIQUE KEY `uk_student_id` (`id`),
  KEY `student_clazz_id_foreign` (`clazz_id`),
  CONSTRAINT `student_clazz_id_foreign` FOREIGN KEY (`clazz_id`) REFERENCES `s_clazz` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8;

/*Data for the table `s_student` */

insert  into `s_student`(`id`,`sn`,`username`,`password`,`clazz_id`,`sex`,`mobile`,`qq`,`photo`) values (2,'S51528202992845','张三纷','123456',1,'女','13545454548','1332365656',NULL),(4,'S51528379586807','王麻子','111111',3,'男','13356565656','123456',NULL),(9,'S41528633634989','马冬梅','1',3,'男','13333332133','131313132323',NULL);

/*Table structure for table `s_teacher` */

DROP TABLE IF EXISTS `s_teacher`;

CREATE TABLE `s_teacher` (
  `id` int(5) NOT NULL AUTO_INCREMENT,
  `sn` varchar(32) NOT NULL,
  `username` varchar(32) NOT NULL,
  `password` varchar(32) NOT NULL,
  `college_id` int(5) NOT NULL,
  `sex` varchar(5) NOT NULL DEFAULT '男',
  `mobile` varchar(12) DEFAULT NULL,
  `qq` varchar(18) DEFAULT NULL,
  `title` varchar(16) DEFAULT NULL COMMENT '职称',
  `education` varchar(16) DEFAULT NULL COMMENT '学历',
  `photo` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`,`sn`),
  UNIQUE KEY `uk_teacher_id` (`id`),
  KEY `teacher_college_foreign` (`college_id`),
  CONSTRAINT `teacher_college_foreign` FOREIGN KEY (`college_id`) REFERENCES `s_college` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8;

/*Data for the table `s_teacher` */

insert  into `s_teacher`(`id`,`sn`,`username`,`password`,`college_id`,`sex`,`mobile`,`qq`,`title`,`education`,`photo`) values (9,'T11528608730648','张三','123456',3,'男','13918655656','1193284480','讲师','本科',NULL),(10,'T11528609224588','李四老师','123456',3,'男','13656565656','123456','副教授','硕士',NULL),(11,'T51528617262403','李老师','123456',2,'男','18989898989','1456655565','讲师','硕士',NULL),(18,'T11561727746515','夏青松','123456',1,'女','15174857845','1745854125','教授','博士',NULL);

-- 班级模块指向教师模块的外键（须在 s_teacher 建表与数据之后添加）
ALTER TABLE `s_clazz` ADD CONSTRAINT `fk_clazz_head_teacher` FOREIGN KEY (`head_teacher_id`) REFERENCES `s_teacher` (`id`) ON DELETE SET NULL;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- ============================================================
-- 演示数据扩充（可重复执行）
-- 说明：清空业务数据后重建 8 班级 / 12 教师 / 60 学生 / 12 课程，
--       并按学生轮转生成约 300 条选课与对应成绩，随后刷新选课人数。
-- 管理员账号 admin/123456 保留不动。
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;

DELETE FROM `s_score`;
DELETE FROM `s_selected_course`;
DELETE FROM `s_attendance`;
DELETE FROM `s_leave`;
DELETE FROM `s_course`;
DELETE FROM `s_teacher`;
DELETE FROM `s_student`;
DELETE FROM `s_clazz`;

SET FOREIGN_KEY_CHECKS = 1;

-- 管理员账号（保留 admin/123456）
INSERT INTO `s_admin`(`id`,`username`,`password`,`status`) VALUES (1,'admin','123456',1),(2,'梁奕琦','123456',1)
  ON DUPLICATE KEY UPDATE `password`='123456', `status`=1;

-- 班级（8 个，按学院分组后 ID 连续）
INSERT INTO `s_clazz`(`id`, `name`, `info`, `college_id`) VALUES
(1, '软件一班', '软件工程专业，注重软件设计与开发能力培养。', 1),
(2, '软件二班', '软件工程专业第二班，强化项目实战训练。', 1),
(3, '计算机科学与技术一班', '计算机科学与技术专业，兼顾理论与工程实践。', 2),
(4, '计算机科学与技术二班', '计算机科学与技术专业第二班，聚焦系统与算法。', 2),
(5, '网络工程一班', '网络工程专业，侧重网络架构与安全运维。', 2);
INSERT INTO `s_clazz`(`id`, `name`, `info`, `college_id`) VALUES
(6, '人工智能一班', '人工智能专业，学习机器学习与智能算法。', 2),
(7, '数据科学与大数据技术一班', '数据科学与大数据技术专业，专注数据分析与挖掘。', 2),
(8, '数学一班', '数学与应用数学专业，夯实数学理论基础。', 3);

-- 学院（3 个，只读基础数据）
INSERT INTO `s_college`(`id`, `name`, `info`) VALUES
(1, '软件学院', '软件工程、软件测试与项目管理方向。'),
(2, '计算机学院', '计算机科学与技术、网络工程、人工智能与大数据方向。'),
(3, '数学学院', '数学与应用数学、统计学方向。')
  ON DUPLICATE KEY UPDATE `info` = VALUES(`info`);

-- 教师（12 名，其中 id=9/10/11/18 为原有账号）
INSERT INTO `s_teacher`(`id`, `sn`, `username`, `password`, `college_id`, `sex`, `mobile`, `qq`, `title`, `education`, `photo`) VALUES
(9, 'T11528608730648', '张三', '123456', 3, '男', '13918655656', '1193284480', '讲师', '本科', NULL),
(10, 'T11528609224588', '李四老师', '123456', 3, '男', '13656565656', '123456', '副教授', '硕士', NULL),
(11, 'T51528617262403', '李老师', '123456', 2, '男', '18989898989', '1456655565', '讲师', '硕士', NULL),
(18, 'T11561727746515', '夏青松', '123456', 1, '女', '15174857845', '1745854125', '教授', '博士', NULL),
(19, 'T2024001', '陈建国', '123456', 1, '男', '13820000001', '62000001', '副教授', '硕士', NULL),
(20, 'T2024002', '刘晓梅', '123456', 3, '女', '13820000002', '62000002', '讲师', '本科', NULL);
INSERT INTO `s_teacher`(`id`, `sn`, `username`, `password`, `college_id`, `sex`, `mobile`, `qq`, `title`, `education`, `photo`) VALUES
(21, 'T2024003', '周志强', '123456', 2, '男', '13820000003', '62000003', '讲师', '硕士', NULL),
(22, 'T2024004', '吴丽娟', '123456', 1, '女', '13820000004', '62000004', '副教授', '博士', NULL),
(23, 'T2024005', '郑海峰', '123456', 2, '男', '13820000005', '62000005', '讲师', '本科', NULL),
(24, 'T2024006', '冯雪梅', '123456', 2, '女', '13820000006', '62000006', '讲师', '硕士', NULL),
(25, 'T2024007', '蒋文涛', '123456', 2, '男', '13820000007', '62000007', '副教授', '硕士', NULL),
(26, 'T2024008', '沈月华', '123456', 2, '女', '13820000008', '62000008', '助教', '本科', NULL);

-- 班主任（8 个班级各指定一名教师）
UPDATE `s_clazz` SET `head_teacher_id` = 18 WHERE `id` = 1;
UPDATE `s_clazz` SET `head_teacher_id` = 22 WHERE `id` = 2;
UPDATE `s_clazz` SET `head_teacher_id` = 11 WHERE `id` = 3;
UPDATE `s_clazz` SET `head_teacher_id` = 23 WHERE `id` = 4;
UPDATE `s_clazz` SET `head_teacher_id` = 24 WHERE `id` = 5;
UPDATE `s_clazz` SET `head_teacher_id` = 25 WHERE `id` = 6;
UPDATE `s_clazz` SET `head_teacher_id` = 26 WHERE `id` = 7;
UPDATE `s_clazz` SET `head_teacher_id` = 9  WHERE `id` = 8;

-- 学生（60 名，其中 id=2/4/9 为原有账号）
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(2, 'S51528202992845', '张三纷', '123456', 1, '女', '13545454548', '1332365656', NULL),
(4, 'S51528379586807', '王麻子', '111111', 3, '男', '13356565656', '123456', NULL),
(9, 'S41528633634989', '马冬梅', '1', 3, '男', '13333332133', '131313132323', NULL),
(10, 'SN20241001', '李思远', '123456', 1, '男', '13810000000', '20000000', NULL),
(11, 'SN20241002', '王雨桐', '123456', 1, '女', '13810000001', '20000137', NULL),
(12, 'SN20241003', '张浩然', '123456', 1, '男', '13810000002', '20000274', NULL);
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(13, 'SN20241004', '刘子涵', '123456', 1, '女', '13810000003', '20000411', NULL),
(14, 'SN20241005', '陈嘉怡', '123456', 1, '女', '13810000004', '20000548', NULL),
(15, 'SN20241006', '杨宇轩', '123456', 1, '男', '13810000005', '20000685', NULL),
(16, 'SN20241007', '赵欣怡', '123456', 1, '女', '13810000006', '20000822', NULL),
(17, 'SN20241008', '黄俊杰', '123456', 8, '男', '13810000007', '20000959', NULL),
(18, 'SN20241009', '周佳琪', '123456', 8, '女', '13810000008', '20001096', NULL);
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(19, 'SN20241010', '吴梓涵', '123456', 8, '女', '13810000009', '20001233', NULL),
(20, 'SN20241011', '徐一鸣', '123456', 8, '男', '13810000010', '20001370', NULL),
(21, 'SN20241012', '孙梦瑶', '123456', 8, '女', '13810000011', '20001507', NULL),
(22, 'SN20241013', '胡天宇', '123456', 8, '男', '13810000012', '20001644', NULL),
(23, 'SN20241014', '朱雅静', '123456', 8, '女', '13810000013', '20001781', NULL),
(24, 'SN20241015', '高志强', '123456', 3, '男', '13810000014', '20001918', NULL);
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(25, 'SN20241016', '林晓东', '123456', 3, '男', '13810000015', '20002055', NULL),
(26, 'SN20241017', '何思琪', '123456', 3, '女', '13810000016', '20002192', NULL),
(27, 'SN20241018', '郭宇航', '123456', 3, '男', '13810000017', '20002329', NULL),
(28, 'SN20241019', '罗静怡', '123456', 3, '女', '13810000018', '20002466', NULL),
(29, 'SN20241020', '郑凯文', '123456', 3, '男', '13810000019', '20002603', NULL),
(30, 'SN20241021', '梁诗涵', '123456', 2, '女', '13810000020', '20002740', NULL);
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(31, 'SN20241022', '谢明轩', '123456', 2, '男', '13810000021', '20002877', NULL),
(32, 'SN20241023', '唐婉婷', '123456', 2, '女', '13810000022', '20003014', NULL),
(33, 'SN20241024', '许文博', '123456', 2, '男', '13810000023', '20003151', NULL),
(34, 'SN20241025', '邓紫涵', '123456', 2, '女', '13810000024', '20003288', NULL),
(35, 'SN20241026', '冯家豪', '123456', 2, '男', '13810000025', '20003425', NULL),
(36, 'SN20241027', '曾梦琪', '123456', 2, '女', '13810000026', '20003562', NULL);
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(37, 'SN20241028', '彭子豪', '123456', 2, '男', '13810000027', '20003699', NULL),
(38, 'SN20241029', '蒋雨欣', '123456', 4, '女', '13810000028', '20003836', NULL),
(39, 'SN20241030', '韩泽宇', '123456', 4, '男', '13810000029', '20003973', NULL),
(40, 'SN20241031', '沈佳慧', '123456', 4, '女', '13810000030', '20004110', NULL),
(41, 'SN20241032', '卢俊熙', '123456', 4, '男', '13810000031', '20004247', NULL),
(42, 'SN20241033', '苏晨曦', '123456', 4, '女', '13810000032', '20004384', NULL);
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(43, 'SN20241034', '潘文杰', '123456', 4, '男', '13810000033', '20004521', NULL),
(44, 'SN20241035', '蔡雨萱', '123456', 4, '女', '13810000034', '20004658', NULL),
(45, 'SN20241036', '汪子轩', '123456', 5, '男', '13810000035', '20004795', NULL),
(46, 'SN20241037', '田若涵', '123456', 5, '女', '13810000036', '20004932', NULL),
(47, 'SN20241038', '董思彤', '123456', 5, '女', '13810000037', '20005069', NULL),
(48, 'SN20241039', '袁浩宇', '123456', 5, '男', '13810000038', '20005206', NULL);
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(49, 'SN20241040', '于佳宁', '123456', 5, '女', '13810000039', '20005343', NULL),
(50, 'SN20241041', '余嘉豪', '123456', 5, '男', '13810000040', '20005480', NULL),
(51, 'SN20241042', '叶雨菲', '123456', 5, '女', '13810000041', '20005617', NULL),
(52, 'SN20241043', '程志远', '123456', 6, '男', '13810000042', '20005754', NULL),
(53, 'SN20241044', '魏子怡', '123456', 6, '女', '13810000043', '20005891', NULL),
(54, 'SN20241045', '吕明辉', '123456', 6, '男', '13810000044', '20006028', NULL);
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(55, 'SN20241046', '丁诗雨', '123456', 6, '女', '13810000045', '20006165', NULL),
(56, 'SN20241047', '任昊天', '123456', 6, '男', '13810000046', '20006302', NULL),
(57, 'SN20241048', '姜雅琳', '123456', 6, '女', '13810000047', '20006439', NULL),
(58, 'SN20241049', '范晓宇', '123456', 6, '男', '13810000048', '20006576', NULL),
(59, 'SN20241050', '石梦洁', '123456', 7, '女', '13810000049', '20006713', NULL),
(60, 'SN20241051', '姚佳豪', '123456', 7, '男', '13810000050', '20006850', NULL);
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(61, 'SN20241052', '谭心怡', '123456', 7, '女', '13810000051', '20006987', NULL),
(62, 'SN20241053', '廖俊宇', '123456', 7, '男', '13810000052', '20007124', NULL),
(63, 'SN20241054', '邹雨涵', '123456', 7, '女', '13810000053', '20007261', NULL),
(64, 'SN20241055', '熊伟杰', '123456', 7, '男', '13810000054', '20007398', NULL),
(65, 'SN20241056', '金晓彤', '123456', 7, '女', '13810000055', '20007535', NULL),
(66, 'SN20241057', '陆子健', '123456', 7, '男', '13810000056', '20007672', NULL);

-- 课程（12 门，selected_num 先置 0，最后统一刷新）
INSERT INTO `s_course`(`id`, `name`, `teacher_id`, `course_date`, `selected_num`, `max_num`, `info`) VALUES
(1, '大学英语', 9, '周一上午8点', 0, 50, '大学英语综合课程，提升听说读写能力。'),
(2, '大学数学', 10, '周一上午10点', 0, 50, '高等数学基础课程，培养数学思维。'),
(3, '计算机基础', 11, '周一下午2点', 0, 50, '计算机入门课程，掌握基本操作与概念。'),
(4, '数据结构', 18, '周二上午8点', 0, 60, '掌握线性表、树、图等核心数据结构与算法。'),
(5, '操作系统', 19, '周二上午10点', 0, 55, '理解进程管理、内存管理与文件系统原理。'),
(6, '计算机网络', 20, '周二下午2点', 0, 55, '学习 TCP/IP 协议体系与网络通信原理。');
INSERT INTO `s_course`(`id`, `name`, `teacher_id`, `course_date`, `selected_num`, `max_num`, `info`) VALUES
(7, '数据库原理', 21, '周三上午8点', 0, 60, '掌握关系模型、SQL 与数据库设计方法。'),
(8, '软件工程', 22, '周三上午10点', 0, 50, '学习软件需求、设计、测试与项目管理。'),
(9, '人工智能导论', 23, '周三下午2点', 0, 50, '了解人工智能基本概念与典型应用。'),
(10, '大数据基础', 24, '周四上午8点', 0, 55, '掌握大数据处理流程与常用技术框架。'),
(11, 'Web前端开发', 25, '周四下午2点', 0, 60, '学习 HTML、CSS、JavaScript 前端开发技术。'),
(12, 'Python程序设计', 26, '周五上午8点', 0, 60, '掌握 Python 语法与常用数据处理库。');

-- 选课（每名学生 4~6 门，覆盖全部 12 门课程，共 300 条）
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(2, 1),
(2, 2),
(2, 3),
(2, 4),
(4, 2),
(4, 3),
(4, 4),
(4, 5),
(4, 6),
(9, 3),
(9, 4),
(9, 5),
(9, 6),
(9, 7),
(9, 8);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(10, 4),
(10, 5),
(10, 6),
(10, 7),
(11, 5),
(11, 6),
(11, 7),
(11, 8),
(11, 9),
(12, 6),
(12, 7),
(12, 8),
(12, 9),
(12, 10),
(12, 11);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(13, 7),
(13, 8),
(13, 9),
(13, 10),
(14, 8),
(14, 9),
(14, 10),
(14, 11),
(14, 12),
(15, 9),
(15, 10),
(15, 11),
(15, 12),
(15, 1),
(15, 2);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(16, 10),
(16, 11),
(16, 12),
(16, 1),
(17, 11),
(17, 12),
(17, 1),
(17, 2),
(17, 3),
(18, 12),
(18, 1),
(18, 2),
(18, 3),
(18, 4),
(18, 5);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(19, 1),
(19, 2),
(19, 3),
(19, 4),
(20, 2),
(20, 3),
(20, 4),
(20, 5),
(20, 6),
(21, 3),
(21, 4),
(21, 5),
(21, 6),
(21, 7),
(21, 8);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(22, 4),
(22, 5),
(22, 6),
(22, 7),
(23, 5),
(23, 6),
(23, 7),
(23, 8),
(23, 9),
(24, 6),
(24, 7),
(24, 8),
(24, 9),
(24, 10),
(24, 11);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(25, 7),
(25, 8),
(25, 9),
(25, 10),
(26, 8),
(26, 9),
(26, 10),
(26, 11),
(26, 12),
(27, 9),
(27, 10),
(27, 11),
(27, 12),
(27, 1),
(27, 2);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(28, 10),
(28, 11),
(28, 12),
(28, 1),
(29, 11),
(29, 12),
(29, 1),
(29, 2),
(29, 3),
(30, 12),
(30, 1),
(30, 2),
(30, 3),
(30, 4),
(30, 5);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(31, 1),
(31, 2),
(31, 3),
(31, 4),
(32, 2),
(32, 3),
(32, 4),
(32, 5),
(32, 6),
(33, 3),
(33, 4),
(33, 5),
(33, 6),
(33, 7),
(33, 8);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(34, 4),
(34, 5),
(34, 6),
(34, 7),
(35, 5),
(35, 6),
(35, 7),
(35, 8),
(35, 9),
(36, 6),
(36, 7),
(36, 8),
(36, 9),
(36, 10),
(36, 11);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(37, 7),
(37, 8),
(37, 9),
(37, 10),
(38, 8),
(38, 9),
(38, 10),
(38, 11),
(38, 12),
(39, 9),
(39, 10),
(39, 11),
(39, 12),
(39, 1),
(39, 2);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(40, 10),
(40, 11),
(40, 12),
(40, 1),
(41, 11),
(41, 12),
(41, 1),
(41, 2),
(41, 3),
(42, 12),
(42, 1),
(42, 2),
(42, 3),
(42, 4),
(42, 5);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(43, 1),
(43, 2),
(43, 3),
(43, 4),
(44, 2),
(44, 3),
(44, 4),
(44, 5),
(44, 6),
(45, 3),
(45, 4),
(45, 5),
(45, 6),
(45, 7),
(45, 8);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(46, 4),
(46, 5),
(46, 6),
(46, 7),
(47, 5),
(47, 6),
(47, 7),
(47, 8),
(47, 9),
(48, 6),
(48, 7),
(48, 8),
(48, 9),
(48, 10),
(48, 11);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(49, 7),
(49, 8),
(49, 9),
(49, 10),
(50, 8),
(50, 9),
(50, 10),
(50, 11),
(50, 12),
(51, 9),
(51, 10),
(51, 11),
(51, 12),
(51, 1),
(51, 2);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(52, 10),
(52, 11),
(52, 12),
(52, 1),
(53, 11),
(53, 12),
(53, 1),
(53, 2),
(53, 3),
(54, 12),
(54, 1),
(54, 2),
(54, 3),
(54, 4),
(54, 5);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(55, 1),
(55, 2),
(55, 3),
(55, 4),
(56, 2),
(56, 3),
(56, 4),
(56, 5),
(56, 6),
(57, 3),
(57, 4),
(57, 5),
(57, 6),
(57, 7),
(57, 8);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(58, 4),
(58, 5),
(58, 6),
(58, 7),
(59, 5),
(59, 6),
(59, 7),
(59, 8),
(59, 9),
(60, 6),
(60, 7),
(60, 8),
(60, 9),
(60, 10),
(60, 11);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(61, 7),
(61, 8),
(61, 9),
(61, 10),
(62, 8),
(62, 9),
(62, 10),
(62, 11),
(62, 12),
(63, 9),
(63, 10),
(63, 11),
(63, 12),
(63, 1),
(63, 2);
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(64, 10),
(64, 11),
(64, 12),
(64, 1),
(65, 11),
(65, 12),
(65, 1),
(65, 2),
(65, 3),
(66, 12),
(66, 1),
(66, 2),
(66, 3),
(66, 4),
(66, 5);

-- 成绩（每条选课对应一条成绩，共 300 条）
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(2, 1, '58.00', '不及格'),
(2, 2, '63.00', '及格'),
(2, 3, '68.00', '及格'),
(2, 4, '73.00', '中等'),
(4, 2, '78.00', '中等'),
(4, 3, '83.00', '良好'),
(4, 4, '88.00', '良好'),
(4, 5, '97.00', '优秀'),
(4, 6, '47.00', '不及格'),
(9, 3, '52.00', '不及格'),
(9, 4, '57.00', '不及格'),
(9, 5, '62.00', '及格'),
(9, 6, '67.00', '及格'),
(9, 7, '72.00', '中等'),
(9, 8, '81.00', '良好');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(10, 4, '86.00', '良好'),
(10, 5, '91.00', '优秀'),
(10, 6, '96.00', '优秀'),
(10, 7, '46.00', '不及格'),
(11, 5, '51.00', '不及格'),
(11, 6, '56.00', '不及格'),
(11, 7, '65.00', '及格'),
(11, 8, '70.00', '中等'),
(11, 9, '75.00', '中等'),
(12, 6, '80.00', '良好'),
(12, 7, '85.00', '良好'),
(12, 8, '90.00', '优秀'),
(12, 9, '95.00', '优秀'),
(12, 10, '49.00', '不及格'),
(12, 11, '54.00', '不及格');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(13, 7, '59.00', '不及格'),
(13, 8, '64.00', '及格'),
(13, 9, '69.00', '及格'),
(13, 10, '74.00', '中等'),
(14, 8, '79.00', '中等'),
(14, 9, '88.00', '良好'),
(14, 10, '93.00', '优秀'),
(14, 11, '98.00', '优秀'),
(14, 12, '48.00', '不及格'),
(15, 9, '53.00', '不及格'),
(15, 10, '58.00', '不及格'),
(15, 11, '63.00', '及格'),
(15, 12, '72.00', '中等'),
(15, 1, '77.00', '中等'),
(15, 2, '82.00', '良好');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(16, 10, '87.00', '良好'),
(16, 11, '92.00', '优秀'),
(16, 12, '97.00', '优秀'),
(16, 1, '47.00', '不及格'),
(17, 11, '56.00', '不及格'),
(17, 12, '61.00', '及格'),
(17, 1, '66.00', '及格'),
(17, 2, '71.00', '中等'),
(17, 3, '76.00', '中等'),
(18, 12, '81.00', '良好'),
(18, 1, '86.00', '良好'),
(18, 2, '95.00', '优秀'),
(18, 3, '45.00', '不及格'),
(18, 4, '50.00', '不及格'),
(18, 5, '55.00', '不及格');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(19, 1, '60.00', '及格'),
(19, 2, '65.00', '及格'),
(19, 3, '70.00', '中等'),
(19, 4, '79.00', '中等'),
(20, 2, '84.00', '良好'),
(20, 3, '89.00', '良好'),
(20, 4, '94.00', '优秀'),
(20, 5, '99.00', '优秀'),
(20, 6, '49.00', '不及格'),
(21, 3, '54.00', '不及格'),
(21, 4, '63.00', '及格'),
(21, 5, '68.00', '及格'),
(21, 6, '73.00', '中等'),
(21, 7, '78.00', '中等'),
(21, 8, '83.00', '良好');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(22, 4, '88.00', '良好'),
(22, 5, '93.00', '优秀'),
(22, 6, '47.00', '不及格'),
(22, 7, '52.00', '不及格'),
(23, 5, '57.00', '不及格'),
(23, 6, '62.00', '及格'),
(23, 7, '67.00', '及格'),
(23, 8, '72.00', '中等'),
(23, 9, '77.00', '中等'),
(24, 6, '86.00', '良好'),
(24, 7, '91.00', '优秀'),
(24, 8, '96.00', '优秀'),
(24, 9, '46.00', '不及格'),
(24, 10, '51.00', '不及格'),
(24, 11, '56.00', '不及格');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(25, 7, '61.00', '及格'),
(25, 8, '70.00', '中等'),
(25, 9, '75.00', '中等'),
(25, 10, '80.00', '良好'),
(26, 8, '85.00', '良好'),
(26, 9, '90.00', '优秀'),
(26, 10, '95.00', '优秀'),
(26, 11, '45.00', '不及格'),
(26, 12, '54.00', '不及格'),
(27, 9, '59.00', '不及格'),
(27, 10, '64.00', '及格'),
(27, 11, '69.00', '及格'),
(27, 12, '74.00', '中等'),
(27, 1, '79.00', '中等'),
(27, 2, '84.00', '良好');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(28, 10, '93.00', '优秀'),
(28, 11, '98.00', '优秀'),
(28, 12, '48.00', '不及格'),
(28, 1, '53.00', '不及格'),
(29, 11, '58.00', '不及格'),
(29, 12, '63.00', '及格'),
(29, 1, '68.00', '及格'),
(29, 2, '77.00', '中等'),
(29, 3, '82.00', '良好'),
(30, 12, '87.00', '良好'),
(30, 1, '92.00', '优秀'),
(30, 2, '97.00', '优秀'),
(30, 3, '47.00', '不及格'),
(30, 4, '52.00', '不及格'),
(30, 5, '61.00', '及格');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(31, 1, '66.00', '及格'),
(31, 2, '71.00', '中等'),
(31, 3, '76.00', '中等'),
(31, 4, '81.00', '良好'),
(32, 2, '86.00', '良好'),
(32, 3, '91.00', '优秀'),
(32, 4, '45.00', '不及格'),
(32, 5, '50.00', '不及格'),
(32, 6, '55.00', '不及格'),
(33, 3, '60.00', '及格'),
(33, 4, '65.00', '及格'),
(33, 5, '70.00', '中等'),
(33, 6, '75.00', '中等'),
(33, 7, '84.00', '良好'),
(33, 8, '89.00', '良好');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(34, 4, '94.00', '优秀'),
(34, 5, '99.00', '优秀'),
(34, 6, '49.00', '不及格'),
(34, 7, '54.00', '不及格'),
(35, 5, '59.00', '不及格'),
(35, 6, '68.00', '及格'),
(35, 7, '73.00', '中等'),
(35, 8, '78.00', '中等'),
(35, 9, '83.00', '良好'),
(36, 6, '88.00', '良好'),
(36, 7, '93.00', '优秀'),
(36, 8, '98.00', '优秀'),
(36, 9, '52.00', '不及格'),
(36, 10, '57.00', '不及格'),
(36, 11, '62.00', '及格');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(37, 7, '67.00', '及格'),
(37, 8, '72.00', '中等'),
(37, 9, '77.00', '中等'),
(37, 10, '82.00', '良好'),
(38, 8, '91.00', '优秀'),
(38, 9, '96.00', '优秀'),
(38, 10, '46.00', '不及格'),
(38, 11, '51.00', '不及格'),
(38, 12, '56.00', '不及格'),
(39, 9, '61.00', '及格'),
(39, 10, '66.00', '及格'),
(39, 11, '75.00', '中等'),
(39, 12, '80.00', '良好'),
(39, 1, '85.00', '良好'),
(39, 2, '90.00', '优秀');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(40, 10, '95.00', '优秀'),
(40, 11, '45.00', '不及格'),
(40, 12, '50.00', '不及格'),
(40, 1, '59.00', '不及格'),
(41, 11, '64.00', '及格'),
(41, 12, '69.00', '及格'),
(41, 1, '74.00', '中等'),
(41, 2, '79.00', '中等'),
(41, 3, '84.00', '良好'),
(42, 12, '89.00', '良好'),
(42, 1, '98.00', '优秀'),
(42, 2, '48.00', '不及格'),
(42, 3, '53.00', '不及格'),
(42, 4, '58.00', '不及格'),
(42, 5, '63.00', '及格');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(43, 1, '68.00', '及格'),
(43, 2, '73.00', '中等'),
(43, 3, '82.00', '良好'),
(43, 4, '87.00', '良好'),
(44, 2, '92.00', '优秀'),
(44, 3, '97.00', '优秀'),
(44, 4, '47.00', '不及格'),
(44, 5, '52.00', '不及格'),
(44, 6, '57.00', '不及格'),
(45, 3, '66.00', '及格'),
(45, 4, '71.00', '中等'),
(45, 5, '76.00', '中等'),
(45, 6, '81.00', '良好'),
(45, 7, '86.00', '良好'),
(45, 8, '91.00', '优秀');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(46, 4, '96.00', '优秀'),
(46, 5, '50.00', '不及格'),
(46, 6, '55.00', '不及格'),
(46, 7, '60.00', '及格'),
(47, 5, '65.00', '及格'),
(47, 6, '70.00', '中等'),
(47, 7, '75.00', '中等'),
(47, 8, '80.00', '良好'),
(47, 9, '89.00', '良好'),
(48, 6, '94.00', '优秀'),
(48, 7, '99.00', '优秀'),
(48, 8, '49.00', '不及格'),
(48, 9, '54.00', '不及格'),
(48, 10, '59.00', '不及格'),
(48, 11, '64.00', '及格');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(49, 7, '73.00', '中等'),
(49, 8, '78.00', '中等'),
(49, 9, '83.00', '良好'),
(49, 10, '88.00', '良好'),
(50, 8, '93.00', '优秀'),
(50, 9, '98.00', '优秀'),
(50, 10, '48.00', '不及格'),
(50, 11, '57.00', '不及格'),
(50, 12, '62.00', '及格'),
(51, 9, '67.00', '及格'),
(51, 10, '72.00', '中等'),
(51, 11, '77.00', '中等'),
(51, 12, '82.00', '良好'),
(51, 1, '87.00', '良好'),
(51, 2, '96.00', '优秀');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(52, 10, '46.00', '不及格'),
(52, 11, '51.00', '不及格'),
(52, 12, '56.00', '不及格'),
(52, 1, '61.00', '及格'),
(53, 11, '66.00', '及格'),
(53, 12, '71.00', '中等'),
(53, 1, '80.00', '良好'),
(53, 2, '85.00', '良好'),
(53, 3, '90.00', '优秀'),
(54, 12, '95.00', '优秀'),
(54, 1, '45.00', '不及格'),
(54, 2, '50.00', '不及格'),
(54, 3, '55.00', '不及格'),
(54, 4, '64.00', '及格'),
(54, 5, '69.00', '及格');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(55, 1, '74.00', '中等'),
(55, 2, '79.00', '中等'),
(55, 3, '84.00', '良好'),
(55, 4, '89.00', '良好'),
(56, 2, '94.00', '优秀'),
(56, 3, '48.00', '不及格'),
(56, 4, '53.00', '不及格'),
(56, 5, '58.00', '不及格'),
(56, 6, '63.00', '及格'),
(57, 3, '68.00', '及格'),
(57, 4, '73.00', '中等'),
(57, 5, '78.00', '中等'),
(57, 6, '87.00', '良好'),
(57, 7, '92.00', '优秀'),
(57, 8, '97.00', '优秀');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(58, 4, '47.00', '不及格'),
(58, 5, '52.00', '不及格'),
(58, 6, '57.00', '不及格'),
(58, 7, '62.00', '及格'),
(59, 5, '71.00', '中等'),
(59, 6, '76.00', '中等'),
(59, 7, '81.00', '良好'),
(59, 8, '86.00', '良好'),
(59, 9, '91.00', '优秀'),
(60, 6, '96.00', '优秀'),
(60, 7, '46.00', '不及格'),
(60, 8, '55.00', '不及格'),
(60, 9, '60.00', '及格'),
(60, 10, '65.00', '及格'),
(60, 11, '70.00', '中等');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(61, 7, '75.00', '中等'),
(61, 8, '80.00', '良好'),
(61, 9, '85.00', '良好'),
(61, 10, '94.00', '优秀'),
(62, 8, '99.00', '优秀'),
(62, 9, '49.00', '不及格'),
(62, 10, '54.00', '不及格'),
(62, 11, '59.00', '不及格'),
(62, 12, '64.00', '及格'),
(63, 9, '69.00', '及格'),
(63, 10, '78.00', '中等'),
(63, 11, '83.00', '良好'),
(63, 12, '88.00', '良好'),
(63, 1, '93.00', '优秀'),
(63, 2, '98.00', '优秀');
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(64, 10, '48.00', '不及格'),
(64, 11, '53.00', '不及格'),
(64, 12, '62.00', '及格'),
(64, 1, '67.00', '及格'),
(65, 11, '72.00', '中等'),
(65, 12, '77.00', '中等'),
(65, 1, '82.00', '良好'),
(65, 2, '87.00', '良好'),
(65, 3, '92.00', '优秀'),
(66, 12, '46.00', '不及格'),
(66, 1, '51.00', '不及格'),
(66, 2, '56.00', '不及格'),
(66, 3, '61.00', '及格'),
(66, 4, '66.00', '及格'),
(66, 5, '71.00', '中等');


-- ============================================================
-- 补充：小组成员学生账号（软件一班）与原有 id=78 账号
-- 5 名学生登录账号、密码均为 123456，另补充选课与成绩数据
-- ============================================================
INSERT INTO `s_student`(`id`, `sn`, `username`, `password`, `clazz_id`, `sex`, `mobile`, `qq`, `photo`) VALUES
(78, 'S11794320799364', 'S11794320799364', '123456', 1, '男', '', '', NULL),
(127, '2400320321', '梁奕琦', '123456', 1, '男', '18276659189', NULL, NULL),
(128, '2400320322', '林声鹏', '123456', 1, '男', '19328272049', NULL, NULL),
(129, '2400320323', '茹日燊', '123456', 1, '男', '19175288171', NULL, NULL),
(130, '2400320325', '王灏然', '123456', 1, '男', '15676330776', NULL, NULL),
(131, '2400320327', '吴嘉乐', '123456', 1, '男', '13873846855', NULL, NULL);

-- 5 名小组成员学生的选课记录（每人 5 门，共 25 条）
INSERT INTO `s_selected_course`(`student_id`, `course_id`) VALUES
(127, 1), (127, 4), (127, 7), (127, 9), (127, 12),
(128, 2), (128, 3), (128, 5), (128, 8), (128, 11),
(129, 1), (129, 4), (129, 6), (129, 10), (129, 12),
(130, 2), (130, 3), (130, 6), (130, 8), (130, 11),
(131, 5), (131, 7), (131, 9), (131, 10), (131, 12);

-- 5 名小组成员学生的成绩记录（每人 5 门，共 25 条）
INSERT INTO `s_score`(`student_id`, `course_id`, `score`, `remark`) VALUES
(127, 1, 88.00, '良好'), (127, 4, 92.00, '优秀'), (127, 7, 85.00, '良好'), (127, 9, 78.00, '中等'), (127, 12, 95.00, '优秀'),
(128, 2, 76.00, '中等'), (128, 3, 82.00, '良好'), (128, 5, 68.00, '及格'), (128, 8, 91.00, '优秀'), (128, 11, 74.00, '中等'),
(129, 1, 72.00, '中等'), (129, 4, 58.00, '不及格'), (129, 6, 80.00, '良好'), (129, 10, 86.00, '良好'), (129, 12, 90.00, '优秀'),
(130, 2, 65.00, '及格'), (130, 3, 91.00, '优秀'), (130, 6, 77.00, '中等'), (130, 8, 84.00, '良好'), (130, 11, 93.00, '优秀'),
(131, 5, 87.00, '良好'), (131, 7, 69.00, '及格'), (131, 9, 94.00, '优秀'), (131, 10, 73.00, '中等'), (131, 12, 82.00, '良好');

-- 刷新课程选课人数
UPDATE `s_course` c SET `selected_num` = (
  SELECT COUNT(*) FROM `s_selected_course` sc WHERE sc.`course_id` = c.`id`
);
