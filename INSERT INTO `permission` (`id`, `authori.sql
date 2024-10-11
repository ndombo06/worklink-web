INSERT INTO `permission` (`id`, `authority`, `description`)
 VALUES
 ('46', 'VIEW_AGENCY_REPORT', NULL),
 ('47', 'UPDATE_AGENCY_REPORT', NULL),
 ('48', 'VIEW_CLIENT_REPORT', NULL),
 ('49', 'UPDATE_CLIENT_REPORT', NULL),
 ('50', 'VIEW_WORKER_REPORT', NULL),
 ('51', 'UPDATE_WORKER_REPORT', NULL),
 ('52', 'VIEW_AGENCY_REPORT', NULL),
 ('53', 'UPDATE_CHARGE_RATE', NULL),
 ('54', 'VIEW_CHARGE_RATE', NULL),
 ('55', 'UPDATE_EXPENSE_RATE', NULL),
 ('56', 'VIEW_EXPENSE_RATE', NULL),

 ('57', 'VIEW_WORKLINK_BILLING', NULL),
 ('58', 'UPDATE_WORKLINK_BILLING', NULL),
 ('59', 'VIEW_VAT_RATE', NULL),
 ('60', 'UPDATE_VAT_RATE', NULL),

 ('61', 'UPDATE_SYSTEM_USERS', NULL),
 ('62', 'VIEW_SYSTEM_USERS', NULL),

 ('63', 'UPDATE_ROLE_PERMISSIONS', NULL),
 ('64', 'VIEW_ROLE_PERMISSIONS', NULL),

 ('65', 'UPDATE_TRAINING', NULL),
 ('66', 'VIEW_TRAINING', NULL),

 ('67', 'VIEW_CLIENT_USER', NULL),
 ('68', 'UPDATE_CLIENT_USER', NULL),
 ('69', 'VIEW_CLIENT_SERVICES', NULL),
 ('70', 'UPDATE_CLIENT_SERVICES', NULL),
 ('71', 'UPDATE_BROADCAST', NULL),
 ('72', 'VIEW_BROADCAST', NULL),
 ('73', 'UPDATE_SETTINGS', NULL),
 ('74', 'VIEW_SETTINGS', NULL)


 ;


INSERT INTO `permission_role` (`role_id`, `permission_id`) VALUES

('3', '46'),
('3', '47'),
('3', '48'),
('3', '49'),
('3', '50'),
('3', '51'),
('3', '52'),
('3', '53'),
('3', '54'),
('3', '55'),
('3', '56'),
('3', '73'),
('3', '57'),
('3', '58'),
('3', '59'),
('3', '60'),
('3', '73'),
('3', '61'),
('3', '62'),
('3', '73'),
('3', '63'),
('3', '64'),
('3', '73'),
('3', '65'),
('3', '66'),
('3', '73'),
('3', '67'),
('3', '68'),
('3', '69'),
('3', '70'),
('3', '71'),
('3', '72'),
('3', '73'),
('3', '74');




INSERT INTO `permission_role` (`role_id`, `permission_id`) VALUES

('1', '46'),
('1', '47'),
('1', '48'),
('1', '49'),
('1', '50'),
('1', '51'),
('1', '52'),
('1', '53'),
('1', '54'),
('1', '55'),
('1', '56'),
('1', '73'),
('1', '57'),
('1', '58'),
('1', '59'),
('1', '60'),
('1', '73'),
('1', '61'),
('1', '62'),
('1', '73'),
('1', '63'),
('1', '64'),
('1', '73'),
('1', '65'),
('1', '66'),
('1', '73'),
('1', '67'),
('1', '68'),
('1', '69'),
('1', '70'),
('1', '71'),
('1', '72'),
('1', '73'),
('1', '74');


INSERT INTO `permission_role` (`role_id`, `permission_id`) VALUES

('2', '46'),
('2', '47'),
('2', '48'),
('2', '49'),
('2', '50'),
('2', '51'),
('2', '52'),
('2', '53'),
('2', '54'),
('2', '55'),
('2', '56'),
('2', '73'),
('2', '57'),
('2', '58'),
('2', '59'),
('2', '60'),
('2', '73'),
('2', '61'),
('2', '62'),
('2', '73'),
('2', '63'),
('2', '64'),
('2', '73'),
('2', '65'),
('2', '66'),
('2', '73'),
('2', '67'),
('2', '68'),
('2', '69'),
('2', '70'),
('2', '71'),
('2', '72'),
('2', '73'),
('2', '74');




INSERT INTO `worklink_users`.`permission` (`id`, `authority`, `description`)
 VALUES
 ('75', 'VIEW_TRANSPORT', NULL),
 ('76', 'UPDATE_TRANSPORT', NULL)

 ;


INSERT INTO `permission` (`id`, `authority`, `description`)
 VALUES
 ('78', 'VIEW_PAYROL', NULL),
 ('79', 'UPDATE_PAYROL', NULL)
 ;

 INSERT INTO `permission` (`id`, `authority`, `description`)
 VALUES
 ('80', 'VIEW_TRANSPORT', NULL),
 ('81', 'UPDATE_TRANSPORT', NULL)
 ;

 INSERT INTO `permission_role` (`role_id`, `permission_id`) VALUES

('3', '80'),
('3', '81')
;


 INSERT INTO `permission_role` (`role_id`, `permission_id`) VALUES

('3', '78'),
('3', '79')
;


DELETE FROM `permission_role` WHERE role_id = 100 and permission_id =55;
DELETE FROM `permission_role` WHERE role_id = 100 and permission_id =56;
DELETE FROM `permission_role` WHERE role_id = 100 and permission_id =39;
DELETE FROM `permission_role` WHERE role_id = 100 and permission_id =40;


 INSERT INTO `permission_role` (`role_id`, `permission_id`) VALUES

('100', '73'),
('100', '74')
;
