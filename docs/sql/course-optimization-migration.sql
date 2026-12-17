-- 课程管理模块优化迁移脚本（存量库升级用；新库直接导入 sql.sql 即可）
--
-- 执行前请先检查是否存在重名课程；如有重复，需先人工改名/合并，否则唯一索引会创建失败：
--   SELECT name, COUNT(*) AS cnt, GROUP_CONCAT(id) AS ids
--   FROM s_course GROUP BY name HAVING COUNT(*) > 1;
--
-- 1) 课程名唯一约束（与 Service 层「课程名称已存在」校验互为兜底）
ALTER TABLE s_course ADD UNIQUE KEY uk_course_name (name);

-- 2) 按实际选课关系修正冗余已选人数（幂等）
UPDATE s_course c
SET selected_num = (SELECT COUNT(*) FROM s_selected_course sc WHERE sc.course_id = c.id);
