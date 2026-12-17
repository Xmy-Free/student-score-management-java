/* 本文件由 scripts/redesign/build-data.mjs 生成；seed 来自 sql.sql，成绩为确定性演示数据。 */
(function () {
  'use strict';
  var SEED = {
    "meta": {
      "term": "2026 春季学期",
      "generatedAt": "2026-12-17"
    },
    "admins": [
      {
        "id": 1,
        "username": "admin"
      },
      {
        "id": 2,
        "username": "梁奕琦"
      }
    ],
    "classes": [
      {
        "id": 1,
        "name": "软件一班",
        "info": "软件工程专业，注重软件设计与开发能力培养。"
      },
      {
        "id": 4,
        "name": "数学一班",
        "info": "数学与应用数学专业，夯实数学理论基础。"
      },
      {
        "id": 5,
        "name": "计算机科学与技术一班",
        "info": "计算机科学与技术专业，兼顾理论与工程实践。"
      },
      {
        "id": 6,
        "name": "软件二班",
        "info": "软件工程专业第二班，强化项目实战训练。"
      },
      {
        "id": 7,
        "name": "计算机科学与技术二班",
        "info": "计算机科学与技术专业第二班，聚焦系统与算法。"
      },
      {
        "id": 8,
        "name": "网络工程一班",
        "info": "网络工程专业，侧重网络架构与安全运维。"
      },
      {
        "id": 9,
        "name": "人工智能一班",
        "info": "人工智能专业，学习机器学习与智能算法。"
      },
      {
        "id": 10,
        "name": "数据科学与大数据技术一班",
        "info": "数据科学与大数据技术专业，专注数据分析与挖掘。"
      }
    ],
    "teachers": [
      {
        "id": 9,
        "sn": "T11528608730648",
        "username": "张三",
        "password": "111",
        "clazzId": 4,
        "sex": "男",
        "mobile": "13918655656",
        "qq": "1193284480",
        "photo": null
      },
      {
        "id": 10,
        "sn": "T11528609224588",
        "username": "李四老师",
        "password": "111",
        "clazzId": 4,
        "sex": "男",
        "mobile": "13656565656",
        "qq": "123456",
        "photo": null
      },
      {
        "id": 11,
        "sn": "T51528617262403",
        "username": "李老师",
        "password": "123456",
        "clazzId": 5,
        "sex": "男",
        "mobile": "18989898989",
        "qq": "1456655565",
        "photo": null
      },
      {
        "id": 18,
        "sn": "T11561727746515",
        "username": "夏青松",
        "password": "123456",
        "clazzId": 1,
        "sex": "女",
        "mobile": "15174857845",
        "qq": "1745854125",
        "photo": null
      },
      {
        "id": 19,
        "sn": "T2024001",
        "username": "陈建国",
        "password": "123456",
        "clazzId": 1,
        "sex": "男",
        "mobile": "13820000001",
        "qq": "62000001",
        "photo": null
      },
      {
        "id": 20,
        "sn": "T2024002",
        "username": "刘晓梅",
        "password": "123456",
        "clazzId": 4,
        "sex": "女",
        "mobile": "13820000002",
        "qq": "62000002",
        "photo": null
      },
      {
        "id": 21,
        "sn": "T2024003",
        "username": "周志强",
        "password": "123456",
        "clazzId": 5,
        "sex": "男",
        "mobile": "13820000003",
        "qq": "62000003",
        "photo": null
      },
      {
        "id": 22,
        "sn": "T2024004",
        "username": "吴丽娟",
        "password": "123456",
        "clazzId": 6,
        "sex": "女",
        "mobile": "13820000004",
        "qq": "62000004",
        "photo": null
      },
      {
        "id": 23,
        "sn": "T2024005",
        "username": "郑海峰",
        "password": "123456",
        "clazzId": 7,
        "sex": "男",
        "mobile": "13820000005",
        "qq": "62000005",
        "photo": null
      },
      {
        "id": 24,
        "sn": "T2024006",
        "username": "冯雪梅",
        "password": "123456",
        "clazzId": 8,
        "sex": "女",
        "mobile": "13820000006",
        "qq": "62000006",
        "photo": null
      },
      {
        "id": 25,
        "sn": "T2024007",
        "username": "蒋文涛",
        "password": "123456",
        "clazzId": 9,
        "sex": "男",
        "mobile": "13820000007",
        "qq": "62000007",
        "photo": null
      },
      {
        "id": 26,
        "sn": "T2024008",
        "username": "沈月华",
        "password": "123456",
        "clazzId": 10,
        "sex": "女",
        "mobile": "13820000008",
        "qq": "62000008",
        "photo": null
      }
    ],
    "students": [
      {
        "id": 2,
        "sn": "S51528202992845",
        "username": "张三纷",
        "password": "123456",
        "clazzId": 1,
        "sex": "女",
        "mobile": "13545454548",
        "qq": "1332365656",
        "photo": null
      },
      {
        "id": 4,
        "sn": "S51528379586807",
        "username": "王麻子",
        "password": "111111",
        "clazzId": 5,
        "sex": "男",
        "mobile": "13356565656",
        "qq": "123456",
        "photo": null
      },
      {
        "id": 9,
        "sn": "S41528633634989",
        "username": "马冬梅",
        "password": "1",
        "clazzId": 5,
        "sex": "男",
        "mobile": "13333332133",
        "qq": "131313132323",
        "photo": null
      },
      {
        "id": 10,
        "sn": "SN20241001",
        "username": "李思远",
        "password": "123456",
        "clazzId": 1,
        "sex": "男",
        "mobile": "13810000000",
        "qq": "20000000",
        "photo": null
      },
      {
        "id": 11,
        "sn": "SN20241002",
        "username": "王雨桐",
        "password": "123456",
        "clazzId": 1,
        "sex": "女",
        "mobile": "13810000001",
        "qq": "20000137",
        "photo": null
      },
      {
        "id": 12,
        "sn": "SN20241003",
        "username": "张浩然",
        "password": "123456",
        "clazzId": 1,
        "sex": "男",
        "mobile": "13810000002",
        "qq": "20000274",
        "photo": null
      },
      {
        "id": 13,
        "sn": "SN20241004",
        "username": "刘子涵",
        "password": "123456",
        "clazzId": 1,
        "sex": "女",
        "mobile": "13810000003",
        "qq": "20000411",
        "photo": null
      },
      {
        "id": 14,
        "sn": "SN20241005",
        "username": "陈嘉怡",
        "password": "123456",
        "clazzId": 1,
        "sex": "女",
        "mobile": "13810000004",
        "qq": "20000548",
        "photo": null
      },
      {
        "id": 15,
        "sn": "SN20241006",
        "username": "杨宇轩",
        "password": "123456",
        "clazzId": 1,
        "sex": "男",
        "mobile": "13810000005",
        "qq": "20000685",
        "photo": null
      },
      {
        "id": 16,
        "sn": "SN20241007",
        "username": "赵欣怡",
        "password": "123456",
        "clazzId": 1,
        "sex": "女",
        "mobile": "13810000006",
        "qq": "20000822",
        "photo": null
      },
      {
        "id": 17,
        "sn": "SN20241008",
        "username": "黄俊杰",
        "password": "123456",
        "clazzId": 4,
        "sex": "男",
        "mobile": "13810000007",
        "qq": "20000959",
        "photo": null
      },
      {
        "id": 18,
        "sn": "SN20241009",
        "username": "周佳琪",
        "password": "123456",
        "clazzId": 4,
        "sex": "女",
        "mobile": "13810000008",
        "qq": "20001096",
        "photo": null
      },
      {
        "id": 19,
        "sn": "SN20241010",
        "username": "吴梓涵",
        "password": "123456",
        "clazzId": 4,
        "sex": "女",
        "mobile": "13810000009",
        "qq": "20001233",
        "photo": null
      },
      {
        "id": 20,
        "sn": "SN20241011",
        "username": "徐一鸣",
        "password": "123456",
        "clazzId": 4,
        "sex": "男",
        "mobile": "13810000010",
        "qq": "20001370",
        "photo": null
      },
      {
        "id": 21,
        "sn": "SN20241012",
        "username": "孙梦瑶",
        "password": "123456",
        "clazzId": 4,
        "sex": "女",
        "mobile": "13810000011",
        "qq": "20001507",
        "photo": null
      },
      {
        "id": 22,
        "sn": "SN20241013",
        "username": "胡天宇",
        "password": "123456",
        "clazzId": 4,
        "sex": "男",
        "mobile": "13810000012",
        "qq": "20001644",
        "photo": null
      },
      {
        "id": 23,
        "sn": "SN20241014",
        "username": "朱雅静",
        "password": "123456",
        "clazzId": 4,
        "sex": "女",
        "mobile": "13810000013",
        "qq": "20001781",
        "photo": null
      },
      {
        "id": 24,
        "sn": "SN20241015",
        "username": "高志强",
        "password": "123456",
        "clazzId": 5,
        "sex": "男",
        "mobile": "13810000014",
        "qq": "20001918",
        "photo": null
      },
      {
        "id": 25,
        "sn": "SN20241016",
        "username": "林晓东",
        "password": "123456",
        "clazzId": 5,
        "sex": "男",
        "mobile": "13810000015",
        "qq": "20002055",
        "photo": null
      },
      {
        "id": 26,
        "sn": "SN20241017",
        "username": "何思琪",
        "password": "123456",
        "clazzId": 5,
        "sex": "女",
        "mobile": "13810000016",
        "qq": "20002192",
        "photo": null
      },
      {
        "id": 27,
        "sn": "SN20241018",
        "username": "郭宇航",
        "password": "123456",
        "clazzId": 5,
        "sex": "男",
        "mobile": "13810000017",
        "qq": "20002329",
        "photo": null
      },
      {
        "id": 28,
        "sn": "SN20241019",
        "username": "罗静怡",
        "password": "123456",
        "clazzId": 5,
        "sex": "女",
        "mobile": "13810000018",
        "qq": "20002466",
        "photo": null
      },
      {
        "id": 29,
        "sn": "SN20241020",
        "username": "郑凯文",
        "password": "123456",
        "clazzId": 5,
        "sex": "男",
        "mobile": "13810000019",
        "qq": "20002603",
        "photo": null
      },
      {
        "id": 30,
        "sn": "SN20241021",
        "username": "梁诗涵",
        "password": "123456",
        "clazzId": 6,
        "sex": "女",
        "mobile": "13810000020",
        "qq": "20002740",
        "photo": null
      },
      {
        "id": 31,
        "sn": "SN20241022",
        "username": "谢明轩",
        "password": "123456",
        "clazzId": 6,
        "sex": "男",
        "mobile": "13810000021",
        "qq": "20002877",
        "photo": null
      },
      {
        "id": 32,
        "sn": "SN20241023",
        "username": "唐婉婷",
        "password": "123456",
        "clazzId": 6,
        "sex": "女",
        "mobile": "13810000022",
        "qq": "20003014",
        "photo": null
      },
      {
        "id": 33,
        "sn": "SN20241024",
        "username": "许文博",
        "password": "123456",
        "clazzId": 6,
        "sex": "男",
        "mobile": "13810000023",
        "qq": "20003151",
        "photo": null
      },
      {
        "id": 34,
        "sn": "SN20241025",
        "username": "邓紫涵",
        "password": "123456",
        "clazzId": 6,
        "sex": "女",
        "mobile": "13810000024",
        "qq": "20003288",
        "photo": null
      },
      {
        "id": 35,
        "sn": "SN20241026",
        "username": "冯家豪",
        "password": "123456",
        "clazzId": 6,
        "sex": "男",
        "mobile": "13810000025",
        "qq": "20003425",
        "photo": null
      },
      {
        "id": 36,
        "sn": "SN20241027",
        "username": "曾梦琪",
        "password": "123456",
        "clazzId": 6,
        "sex": "女",
        "mobile": "13810000026",
        "qq": "20003562",
        "photo": null
      },
      {
        "id": 37,
        "sn": "SN20241028",
        "username": "彭子豪",
        "password": "123456",
        "clazzId": 6,
        "sex": "男",
        "mobile": "13810000027",
        "qq": "20003699",
        "photo": null
      },
      {
        "id": 38,
        "sn": "SN20241029",
        "username": "蒋雨欣",
        "password": "123456",
        "clazzId": 7,
        "sex": "女",
        "mobile": "13810000028",
        "qq": "20003836",
        "photo": null
      },
      {
        "id": 39,
        "sn": "SN20241030",
        "username": "韩泽宇",
        "password": "123456",
        "clazzId": 7,
        "sex": "男",
        "mobile": "13810000029",
        "qq": "20003973",
        "photo": null
      },
      {
        "id": 40,
        "sn": "SN20241031",
        "username": "沈佳慧",
        "password": "123456",
        "clazzId": 7,
        "sex": "女",
        "mobile": "13810000030",
        "qq": "20004110",
        "photo": null
      },
      {
        "id": 41,
        "sn": "SN20241032",
        "username": "卢俊熙",
        "password": "123456",
        "clazzId": 7,
        "sex": "男",
        "mobile": "13810000031",
        "qq": "20004247",
        "photo": null
      },
      {
        "id": 42,
        "sn": "SN20241033",
        "username": "苏晨曦",
        "password": "123456",
        "clazzId": 7,
        "sex": "女",
        "mobile": "13810000032",
        "qq": "20004384",
        "photo": null
      },
      {
        "id": 43,
        "sn": "SN20241034",
        "username": "潘文杰",
        "password": "123456",
        "clazzId": 7,
        "sex": "男",
        "mobile": "13810000033",
        "qq": "20004521",
        "photo": null
      },
      {
        "id": 44,
        "sn": "SN20241035",
        "username": "蔡雨萱",
        "password": "123456",
        "clazzId": 7,
        "sex": "女",
        "mobile": "13810000034",
        "qq": "20004658",
        "photo": null
      },
      {
        "id": 45,
        "sn": "SN20241036",
        "username": "汪子轩",
        "password": "123456",
        "clazzId": 8,
        "sex": "男",
        "mobile": "13810000035",
        "qq": "20004795",
        "photo": null
      },
      {
        "id": 46,
        "sn": "SN20241037",
        "username": "田若涵",
        "password": "123456",
        "clazzId": 8,
        "sex": "女",
        "mobile": "13810000036",
        "qq": "20004932",
        "photo": null
      },
      {
        "id": 47,
        "sn": "SN20241038",
        "username": "董思彤",
        "password": "123456",
        "clazzId": 8,
        "sex": "女",
        "mobile": "13810000037",
        "qq": "20005069",
        "photo": null
      },
      {
        "id": 48,
        "sn": "SN20241039",
        "username": "袁浩宇",
        "password": "123456",
        "clazzId": 8,
        "sex": "男",
        "mobile": "13810000038",
        "qq": "20005206",
        "photo": null
      },
      {
        "id": 49,
        "sn": "SN20241040",
        "username": "于佳宁",
        "password": "123456",
        "clazzId": 8,
        "sex": "女",
        "mobile": "13810000039",
        "qq": "20005343",
        "photo": null
      },
      {
        "id": 50,
        "sn": "SN20241041",
        "username": "余嘉豪",
        "password": "123456",
        "clazzId": 8,
        "sex": "男",
        "mobile": "13810000040",
        "qq": "20005480",
        "photo": null
      },
      {
        "id": 51,
        "sn": "SN20241042",
        "username": "叶雨菲",
        "password": "123456",
        "clazzId": 8,
        "sex": "女",
        "mobile": "13810000041",
        "qq": "20005617",
        "photo": null
      },
      {
        "id": 52,
        "sn": "SN20241043",
        "username": "程志远",
        "password": "123456",
        "clazzId": 9,
        "sex": "男",
        "mobile": "13810000042",
        "qq": "20005754",
        "photo": null
      },
      {
        "id": 53,
        "sn": "SN20241044",
        "username": "魏子怡",
        "password": "123456",
        "clazzId": 9,
        "sex": "女",
        "mobile": "13810000043",
        "qq": "20005891",
        "photo": null
      },
      {
        "id": 54,
        "sn": "SN20241045",
        "username": "吕明辉",
        "password": "123456",
        "clazzId": 9,
        "sex": "男",
        "mobile": "13810000044",
        "qq": "20006028",
        "photo": null
      },
      {
        "id": 55,
        "sn": "SN20241046",
        "username": "丁诗雨",
        "password": "123456",
        "clazzId": 9,
        "sex": "女",
        "mobile": "13810000045",
        "qq": "20006165",
        "photo": null
      },
      {
        "id": 56,
        "sn": "SN20241047",
        "username": "任昊天",
        "password": "123456",
        "clazzId": 9,
        "sex": "男",
        "mobile": "13810000046",
        "qq": "20006302",
        "photo": null
      },
      {
        "id": 57,
        "sn": "SN20241048",
        "username": "姜雅琳",
        "password": "123456",
        "clazzId": 9,
        "sex": "女",
        "mobile": "13810000047",
        "qq": "20006439",
        "photo": null
      },
      {
        "id": 58,
        "sn": "SN20241049",
        "username": "范晓宇",
        "password": "123456",
        "clazzId": 9,
        "sex": "男",
        "mobile": "13810000048",
        "qq": "20006576",
        "photo": null
      },
      {
        "id": 59,
        "sn": "SN20241050",
        "username": "石梦洁",
        "password": "123456",
        "clazzId": 10,
        "sex": "女",
        "mobile": "13810000049",
        "qq": "20006713",
        "photo": null
      },
      {
        "id": 60,
        "sn": "SN20241051",
        "username": "姚佳豪",
        "password": "123456",
        "clazzId": 10,
        "sex": "男",
        "mobile": "13810000050",
        "qq": "20006850",
        "photo": null
      },
      {
        "id": 61,
        "sn": "SN20241052",
        "username": "谭心怡",
        "password": "123456",
        "clazzId": 10,
        "sex": "女",
        "mobile": "13810000051",
        "qq": "20006987",
        "photo": null
      },
      {
        "id": 62,
        "sn": "SN20241053",
        "username": "廖俊宇",
        "password": "123456",
        "clazzId": 10,
        "sex": "男",
        "mobile": "13810000052",
        "qq": "20007124",
        "photo": null
      },
      {
        "id": 63,
        "sn": "SN20241054",
        "username": "邹雨涵",
        "password": "123456",
        "clazzId": 10,
        "sex": "女",
        "mobile": "13810000053",
        "qq": "20007261",
        "photo": null
      },
      {
        "id": 64,
        "sn": "SN20241055",
        "username": "熊伟杰",
        "password": "123456",
        "clazzId": 10,
        "sex": "男",
        "mobile": "13810000054",
        "qq": "20007398",
        "photo": null
      },
      {
        "id": 65,
        "sn": "SN20241056",
        "username": "金晓彤",
        "password": "123456",
        "clazzId": 10,
        "sex": "女",
        "mobile": "13810000055",
        "qq": "20007535",
        "photo": null
      },
      {
        "id": 66,
        "sn": "SN20241057",
        "username": "陆子健",
        "password": "123456",
        "clazzId": 10,
        "sex": "男",
        "mobile": "13810000056",
        "qq": "20007672",
        "photo": null
      }
    ],
    "courses": [
      {
        "id": 1,
        "name": "大学英语",
        "teacherId": 9,
        "courseDate": "周一上午8点",
        "selectedNum": 25,
        "maxNum": 50,
        "info": "大学英语综合课程，提升听说读写能力。"
      },
      {
        "id": 2,
        "name": "大学数学",
        "teacherId": 10,
        "courseDate": "周一上午10点",
        "selectedNum": 25,
        "maxNum": 50,
        "info": "高等数学基础课程，培养数学思维。"
      },
      {
        "id": 3,
        "name": "计算机基础",
        "teacherId": 11,
        "courseDate": "周一下午2点",
        "selectedNum": 25,
        "maxNum": 50,
        "info": "计算机入门课程，掌握基本操作与概念。"
      },
      {
        "id": 4,
        "name": "数据结构",
        "teacherId": 18,
        "courseDate": "周二上午8点",
        "selectedNum": 25,
        "maxNum": 60,
        "info": "掌握线性表、树、图等核心数据结构与算法。"
      },
      {
        "id": 5,
        "name": "操作系统",
        "teacherId": 19,
        "courseDate": "周二上午10点",
        "selectedNum": 25,
        "maxNum": 55,
        "info": "理解进程管理、内存管理与文件系统原理。"
      },
      {
        "id": 6,
        "name": "计算机网络",
        "teacherId": 20,
        "courseDate": "周二下午2点",
        "selectedNum": 25,
        "maxNum": 55,
        "info": "学习 TCP/IP 协议体系与网络通信原理。"
      },
      {
        "id": 7,
        "name": "数据库原理",
        "teacherId": 21,
        "courseDate": "周三上午8点",
        "selectedNum": 25,
        "maxNum": 60,
        "info": "掌握关系模型、SQL 与数据库设计方法。"
      },
      {
        "id": 8,
        "name": "软件工程",
        "teacherId": 22,
        "courseDate": "周三上午10点",
        "selectedNum": 25,
        "maxNum": 50,
        "info": "学习软件需求、设计、测试与项目管理。"
      },
      {
        "id": 9,
        "name": "人工智能导论",
        "teacherId": 23,
        "courseDate": "周三下午2点",
        "selectedNum": 25,
        "maxNum": 50,
        "info": "了解人工智能基本概念与典型应用。"
      },
      {
        "id": 10,
        "name": "大数据基础",
        "teacherId": 24,
        "courseDate": "周四上午8点",
        "selectedNum": 25,
        "maxNum": 55,
        "info": "掌握大数据处理流程与常用技术框架。"
      },
      {
        "id": 11,
        "name": "Web前端开发",
        "teacherId": 25,
        "courseDate": "周四下午2点",
        "selectedNum": 25,
        "maxNum": 60,
        "info": "学习 HTML、CSS、JavaScript 前端开发技术。"
      },
      {
        "id": 12,
        "name": "Python程序设计",
        "teacherId": 26,
        "courseDate": "周五上午8点",
        "selectedNum": 25,
        "maxNum": 60,
        "info": "掌握 Python 语法与常用数据处理库。"
      }
    ],
    "scores": [
      {
        "id": 1,
        "studentId": 2,
        "courseId": 1,
        "score": 75,
        "remark": ""
      },
      {
        "id": 2,
        "studentId": 2,
        "courseId": 2,
        "score": 71,
        "remark": ""
      },
      {
        "id": 3,
        "studentId": 2,
        "courseId": 7,
        "score": 72,
        "remark": ""
      },
      {
        "id": 4,
        "studentId": 2,
        "courseId": 8,
        "score": 68,
        "remark": ""
      },
      {
        "id": 5,
        "studentId": 2,
        "courseId": 12,
        "score": 73,
        "remark": ""
      },
      {
        "id": 6,
        "studentId": 4,
        "courseId": 1,
        "score": 74,
        "remark": ""
      },
      {
        "id": 7,
        "studentId": 4,
        "courseId": 5,
        "score": 79,
        "remark": ""
      },
      {
        "id": 8,
        "studentId": 4,
        "courseId": 6,
        "score": 75,
        "remark": ""
      },
      {
        "id": 9,
        "studentId": 4,
        "courseId": 7,
        "score": 47,
        "remark": "需参加补考"
      },
      {
        "id": 10,
        "studentId": 4,
        "courseId": 12,
        "score": 72,
        "remark": ""
      },
      {
        "id": 11,
        "studentId": 9,
        "courseId": 5,
        "score": 78,
        "remark": ""
      },
      {
        "id": 12,
        "studentId": 9,
        "courseId": 6,
        "score": 74,
        "remark": ""
      },
      {
        "id": 13,
        "studentId": 9,
        "courseId": 10,
        "score": 79,
        "remark": ""
      },
      {
        "id": 14,
        "studentId": 9,
        "courseId": 11,
        "score": 75,
        "remark": ""
      },
      {
        "id": 15,
        "studentId": 9,
        "courseId": 12,
        "score": 92,
        "remark": ""
      },
      {
        "id": 16,
        "studentId": 10,
        "courseId": 3,
        "score": 85,
        "remark": ""
      },
      {
        "id": 17,
        "studentId": 10,
        "courseId": 4,
        "score": 81,
        "remark": ""
      },
      {
        "id": 18,
        "studentId": 10,
        "courseId": 5,
        "score": 98,
        "remark": ""
      },
      {
        "id": 19,
        "studentId": 10,
        "courseId": 10,
        "score": 99,
        "remark": ""
      },
      {
        "id": 20,
        "studentId": 10,
        "courseId": 11,
        "score": 95,
        "remark": ""
      },
      {
        "id": 21,
        "studentId": 11,
        "courseId": 3,
        "score": 66,
        "remark": ""
      },
      {
        "id": 22,
        "studentId": 11,
        "courseId": 4,
        "score": 62,
        "remark": ""
      },
      {
        "id": 23,
        "studentId": 11,
        "courseId": 8,
        "score": 67,
        "remark": ""
      },
      {
        "id": 24,
        "studentId": 11,
        "courseId": 9,
        "score": 63,
        "remark": ""
      },
      {
        "id": 25,
        "studentId": 11,
        "courseId": 10,
        "score": 59,
        "remark": "需参加补考"
      },
      {
        "id": 26,
        "studentId": 12,
        "courseId": 1,
        "score": 87,
        "remark": ""
      },
      {
        "id": 27,
        "studentId": 12,
        "courseId": 2,
        "score": 83,
        "remark": ""
      },
      {
        "id": 28,
        "studentId": 12,
        "courseId": 3,
        "score": 79,
        "remark": ""
      },
      {
        "id": 29,
        "studentId": 12,
        "courseId": 8,
        "score": 80,
        "remark": ""
      },
      {
        "id": 30,
        "studentId": 12,
        "courseId": 9,
        "score": 52,
        "remark": "需参加补考"
      },
      {
        "id": 31,
        "studentId": 13,
        "courseId": 1,
        "score": 86,
        "remark": ""
      },
      {
        "id": 32,
        "studentId": 13,
        "courseId": 2,
        "score": 82,
        "remark": ""
      },
      {
        "id": 33,
        "studentId": 13,
        "courseId": 6,
        "score": 87,
        "remark": ""
      },
      {
        "id": 34,
        "studentId": 13,
        "courseId": 7,
        "score": 83,
        "remark": ""
      },
      {
        "id": 35,
        "studentId": 13,
        "courseId": 8,
        "score": 79,
        "remark": ""
      },
      {
        "id": 36,
        "studentId": 14,
        "courseId": 1,
        "score": 85,
        "remark": ""
      },
      {
        "id": 37,
        "studentId": 14,
        "courseId": 6,
        "score": 86,
        "remark": ""
      },
      {
        "id": 38,
        "studentId": 14,
        "courseId": 7,
        "score": 82,
        "remark": ""
      },
      {
        "id": 39,
        "studentId": 14,
        "courseId": 11,
        "score": 87,
        "remark": ""
      },
      {
        "id": 40,
        "studentId": 14,
        "courseId": 12,
        "score": 83,
        "remark": "平时分已计入"
      },
      {
        "id": 41,
        "studentId": 15,
        "courseId": 4,
        "score": 44,
        "remark": "需参加补考"
      },
      {
        "id": 42,
        "studentId": 15,
        "courseId": 5,
        "score": 64,
        "remark": ""
      },
      {
        "id": 43,
        "studentId": 15,
        "courseId": 6,
        "score": 81,
        "remark": ""
      },
      {
        "id": 44,
        "studentId": 15,
        "courseId": 11,
        "score": 82,
        "remark": "平时分已计入"
      },
      {
        "id": 45,
        "studentId": 15,
        "courseId": 12,
        "score": 78,
        "remark": ""
      },
      {
        "id": 46,
        "studentId": 16,
        "courseId": 4,
        "score": 88,
        "remark": ""
      },
      {
        "id": 47,
        "studentId": 16,
        "courseId": 5,
        "score": 84,
        "remark": ""
      },
      {
        "id": 48,
        "studentId": 16,
        "courseId": 9,
        "score": 89,
        "remark": ""
      },
      {
        "id": 49,
        "studentId": 16,
        "courseId": 10,
        "score": 85,
        "remark": "平时分已计入"
      },
      {
        "id": 50,
        "studentId": 16,
        "courseId": 11,
        "score": 57,
        "remark": "需参加补考"
      },
      {
        "id": 51,
        "studentId": 17,
        "courseId": 2,
        "score": 95,
        "remark": ""
      },
      {
        "id": 52,
        "studentId": 17,
        "courseId": 3,
        "score": 91,
        "remark": ""
      },
      {
        "id": 53,
        "studentId": 17,
        "courseId": 4,
        "score": 87,
        "remark": ""
      },
      {
        "id": 54,
        "studentId": 17,
        "courseId": 9,
        "score": 88,
        "remark": "平时分已计入"
      },
      {
        "id": 55,
        "studentId": 17,
        "courseId": 10,
        "score": 84,
        "remark": ""
      },
      {
        "id": 56,
        "studentId": 18,
        "courseId": 2,
        "score": 69,
        "remark": ""
      },
      {
        "id": 57,
        "studentId": 18,
        "courseId": 3,
        "score": 65,
        "remark": ""
      },
      {
        "id": 58,
        "studentId": 18,
        "courseId": 7,
        "score": 70,
        "remark": ""
      },
      {
        "id": 59,
        "studentId": 18,
        "courseId": 8,
        "score": 66,
        "remark": "平时分已计入"
      },
      {
        "id": 60,
        "studentId": 18,
        "courseId": 9,
        "score": 62,
        "remark": "缓考补录"
      },
      {
        "id": 61,
        "studentId": 19,
        "courseId": 1,
        "score": 72,
        "remark": ""
      },
      {
        "id": 62,
        "studentId": 19,
        "courseId": 2,
        "score": 68,
        "remark": ""
      },
      {
        "id": 63,
        "studentId": 19,
        "courseId": 7,
        "score": 69,
        "remark": "平时分已计入"
      },
      {
        "id": 64,
        "studentId": 19,
        "courseId": 8,
        "score": 86,
        "remark": ""
      },
      {
        "id": 65,
        "studentId": 19,
        "courseId": 12,
        "score": 70,
        "remark": ""
      },
      {
        "id": 66,
        "studentId": 20,
        "courseId": 1,
        "score": 78,
        "remark": ""
      },
      {
        "id": 67,
        "studentId": 20,
        "courseId": 5,
        "score": 62,
        "remark": "缓考补录"
      },
      {
        "id": 68,
        "studentId": 20,
        "courseId": 6,
        "score": 79,
        "remark": "平时分已计入"
      },
      {
        "id": 69,
        "studentId": 20,
        "courseId": 7,
        "score": 75,
        "remark": ""
      },
      {
        "id": 70,
        "studentId": 20,
        "courseId": 12,
        "score": 76,
        "remark": ""
      },
      {
        "id": 71,
        "studentId": 21,
        "courseId": 5,
        "score": 96,
        "remark": "平时分已计入"
      },
      {
        "id": 72,
        "studentId": 21,
        "courseId": 6,
        "score": 92,
        "remark": ""
      },
      {
        "id": 73,
        "studentId": 21,
        "courseId": 10,
        "score": 97,
        "remark": ""
      },
      {
        "id": 74,
        "studentId": 21,
        "courseId": 11,
        "score": 93,
        "remark": ""
      },
      {
        "id": 75,
        "studentId": 21,
        "courseId": 12,
        "score": 89,
        "remark": ""
      },
      {
        "id": 76,
        "studentId": 22,
        "courseId": 3,
        "score": 78,
        "remark": ""
      },
      {
        "id": 77,
        "studentId": 22,
        "courseId": 4,
        "score": 74,
        "remark": "平时分已计入"
      },
      {
        "id": 78,
        "studentId": 22,
        "courseId": 5,
        "score": 70,
        "remark": ""
      },
      {
        "id": 79,
        "studentId": 22,
        "courseId": 10,
        "score": 71,
        "remark": ""
      },
      {
        "id": 80,
        "studentId": 22,
        "courseId": 11,
        "score": 67,
        "remark": ""
      },
      {
        "id": 81,
        "studentId": 23,
        "courseId": 3,
        "score": 77,
        "remark": "平时分已计入"
      },
      {
        "id": 82,
        "studentId": 23,
        "courseId": 4,
        "score": 73,
        "remark": ""
      },
      {
        "id": 83,
        "studentId": 23,
        "courseId": 8,
        "score": 54,
        "remark": "需参加补考"
      },
      {
        "id": 84,
        "studentId": 23,
        "courseId": 9,
        "score": 74,
        "remark": ""
      },
      {
        "id": 85,
        "studentId": 23,
        "courseId": 10,
        "score": 70,
        "remark": ""
      },
      {
        "id": 86,
        "studentId": 24,
        "courseId": 1,
        "score": 84,
        "remark": ""
      },
      {
        "id": 87,
        "studentId": 24,
        "courseId": 2,
        "score": 56,
        "remark": "需参加补考"
      },
      {
        "id": 88,
        "studentId": 24,
        "courseId": 3,
        "score": 97,
        "remark": ""
      },
      {
        "id": 89,
        "studentId": 24,
        "courseId": 8,
        "score": 77,
        "remark": ""
      },
      {
        "id": 90,
        "studentId": 24,
        "courseId": 9,
        "score": 94,
        "remark": ""
      },
      {
        "id": 91,
        "studentId": 25,
        "courseId": 1,
        "score": 79,
        "remark": "平时分已计入"
      },
      {
        "id": 92,
        "studentId": 25,
        "courseId": 2,
        "score": 75,
        "remark": ""
      },
      {
        "id": 93,
        "studentId": 25,
        "courseId": 6,
        "score": 59,
        "remark": "需参加补考"
      },
      {
        "id": 94,
        "studentId": 25,
        "courseId": 7,
        "score": 76,
        "remark": ""
      },
      {
        "id": 95,
        "studentId": 25,
        "courseId": 8,
        "score": 72,
        "remark": ""
      },
      {
        "id": 96,
        "studentId": 26,
        "courseId": 1,
        "score": 78,
        "remark": ""
      },
      {
        "id": 97,
        "studentId": 26,
        "courseId": 6,
        "score": 79,
        "remark": ""
      },
      {
        "id": 98,
        "studentId": 26,
        "courseId": 7,
        "score": 75,
        "remark": ""
      },
      {
        "id": 99,
        "studentId": 26,
        "courseId": 11,
        "score": 80,
        "remark": ""
      },
      {
        "id": 100,
        "studentId": 26,
        "courseId": 12,
        "score": 76,
        "remark": ""
      },
      {
        "id": 101,
        "studentId": 27,
        "courseId": 4,
        "score": 86,
        "remark": ""
      },
      {
        "id": 102,
        "studentId": 27,
        "courseId": 5,
        "score": 82,
        "remark": ""
      },
      {
        "id": 103,
        "studentId": 27,
        "courseId": 6,
        "score": 78,
        "remark": ""
      },
      {
        "id": 104,
        "studentId": 27,
        "courseId": 11,
        "score": 79,
        "remark": ""
      },
      {
        "id": 105,
        "studentId": 27,
        "courseId": 12,
        "score": 75,
        "remark": ""
      },
      {
        "id": 106,
        "studentId": 28,
        "courseId": 4,
        "score": 61,
        "remark": ""
      },
      {
        "id": 107,
        "studentId": 28,
        "courseId": 5,
        "score": 81,
        "remark": ""
      },
      {
        "id": 108,
        "studentId": 28,
        "courseId": 9,
        "score": 86,
        "remark": ""
      },
      {
        "id": 109,
        "studentId": 28,
        "courseId": 10,
        "score": 82,
        "remark": ""
      },
      {
        "id": 110,
        "studentId": 28,
        "courseId": 11,
        "score": 99,
        "remark": ""
      },
      {
        "id": 111,
        "studentId": 29,
        "courseId": 2,
        "score": 53,
        "remark": "需参加补考"
      },
      {
        "id": 112,
        "studentId": 29,
        "courseId": 3,
        "score": 49,
        "remark": "需参加补考"
      },
      {
        "id": 113,
        "studentId": 29,
        "courseId": 4,
        "score": 66,
        "remark": ""
      },
      {
        "id": 114,
        "studentId": 29,
        "courseId": 9,
        "score": 67,
        "remark": ""
      },
      {
        "id": 115,
        "studentId": 29,
        "courseId": 10,
        "score": 63,
        "remark": ""
      },
      {
        "id": 116,
        "studentId": 30,
        "courseId": 2,
        "score": 87,
        "remark": ""
      },
      {
        "id": 117,
        "studentId": 30,
        "courseId": 3,
        "score": 83,
        "remark": ""
      },
      {
        "id": 118,
        "studentId": 30,
        "courseId": 7,
        "score": 88,
        "remark": ""
      },
      {
        "id": 119,
        "studentId": 30,
        "courseId": 8,
        "score": 84,
        "remark": ""
      },
      {
        "id": 120,
        "studentId": 30,
        "courseId": 9,
        "score": 80,
        "remark": ""
      },
      {
        "id": 121,
        "studentId": 31,
        "courseId": 1,
        "score": 90,
        "remark": ""
      },
      {
        "id": 122,
        "studentId": 31,
        "courseId": 2,
        "score": 86,
        "remark": ""
      },
      {
        "id": 123,
        "studentId": 31,
        "courseId": 7,
        "score": 87,
        "remark": ""
      },
      {
        "id": 124,
        "studentId": 31,
        "courseId": 8,
        "score": 83,
        "remark": ""
      },
      {
        "id": 125,
        "studentId": 31,
        "courseId": 12,
        "score": 64,
        "remark": ""
      },
      {
        "id": 126,
        "studentId": 32,
        "courseId": 1,
        "score": 64,
        "remark": ""
      },
      {
        "id": 127,
        "studentId": 32,
        "courseId": 5,
        "score": 69,
        "remark": ""
      },
      {
        "id": 128,
        "studentId": 32,
        "courseId": 6,
        "score": 41,
        "remark": "需参加补考"
      },
      {
        "id": 129,
        "studentId": 32,
        "courseId": 7,
        "score": 61,
        "remark": ""
      },
      {
        "id": 130,
        "studentId": 32,
        "courseId": 12,
        "score": 62,
        "remark": "缓考补录"
      },
      {
        "id": 131,
        "studentId": 33,
        "courseId": 5,
        "score": 68,
        "remark": ""
      },
      {
        "id": 132,
        "studentId": 33,
        "courseId": 6,
        "score": 85,
        "remark": ""
      },
      {
        "id": 133,
        "studentId": 33,
        "courseId": 10,
        "score": 69,
        "remark": "缓考补录"
      },
      {
        "id": 134,
        "studentId": 33,
        "courseId": 11,
        "score": 65,
        "remark": ""
      },
      {
        "id": 135,
        "studentId": 33,
        "courseId": 12,
        "score": 82,
        "remark": "平时分已计入"
      },
      {
        "id": 136,
        "studentId": 34,
        "courseId": 3,
        "score": 75,
        "remark": ""
      },
      {
        "id": 137,
        "studentId": 34,
        "courseId": 4,
        "score": 92,
        "remark": ""
      },
      {
        "id": 138,
        "studentId": 34,
        "courseId": 5,
        "score": 88,
        "remark": ""
      },
      {
        "id": 139,
        "studentId": 34,
        "courseId": 10,
        "score": 89,
        "remark": ""
      },
      {
        "id": 140,
        "studentId": 34,
        "courseId": 11,
        "score": 85,
        "remark": "平时分已计入"
      },
      {
        "id": 141,
        "studentId": 35,
        "courseId": 3,
        "score": 95,
        "remark": ""
      },
      {
        "id": 142,
        "studentId": 35,
        "courseId": 4,
        "score": 91,
        "remark": ""
      },
      {
        "id": 143,
        "studentId": 35,
        "courseId": 8,
        "score": 96,
        "remark": ""
      },
      {
        "id": 144,
        "studentId": 35,
        "courseId": 9,
        "score": 92,
        "remark": ""
      },
      {
        "id": 145,
        "studentId": 35,
        "courseId": 10,
        "score": 88,
        "remark": "平时分已计入"
      },
      {
        "id": 146,
        "studentId": 36,
        "courseId": 1,
        "score": 77,
        "remark": ""
      },
      {
        "id": 147,
        "studentId": 36,
        "courseId": 2,
        "score": 73,
        "remark": ""
      },
      {
        "id": 148,
        "studentId": 36,
        "courseId": 3,
        "score": 69,
        "remark": ""
      },
      {
        "id": 149,
        "studentId": 36,
        "courseId": 8,
        "score": 46,
        "remark": "需参加补考"
      },
      {
        "id": 150,
        "studentId": 36,
        "courseId": 9,
        "score": 66,
        "remark": "平时分已计入"
      },
      {
        "id": 151,
        "studentId": 37,
        "courseId": 1,
        "score": 76,
        "remark": ""
      },
      {
        "id": 152,
        "studentId": 37,
        "courseId": 2,
        "score": 48,
        "remark": "需参加补考"
      },
      {
        "id": 153,
        "studentId": 37,
        "courseId": 6,
        "score": 77,
        "remark": ""
      },
      {
        "id": 154,
        "studentId": 37,
        "courseId": 7,
        "score": 73,
        "remark": ""
      },
      {
        "id": 155,
        "studentId": 37,
        "courseId": 8,
        "score": 69,
        "remark": "平时分已计入"
      },
      {
        "id": 156,
        "studentId": 38,
        "courseId": 1,
        "score": 61,
        "remark": ""
      },
      {
        "id": 157,
        "studentId": 38,
        "courseId": 6,
        "score": 62,
        "remark": ""
      },
      {
        "id": 158,
        "studentId": 38,
        "courseId": 7,
        "score": 79,
        "remark": "平时分已计入"
      },
      {
        "id": 159,
        "studentId": 38,
        "courseId": 11,
        "score": 63,
        "remark": ""
      },
      {
        "id": 160,
        "studentId": 38,
        "courseId": 12,
        "score": 80,
        "remark": ""
      },
      {
        "id": 161,
        "studentId": 39,
        "courseId": 4,
        "score": 83,
        "remark": ""
      },
      {
        "id": 162,
        "studentId": 39,
        "courseId": 5,
        "score": 99,
        "remark": ""
      },
      {
        "id": 163,
        "studentId": 39,
        "courseId": 6,
        "score": 96,
        "remark": "平时分已计入"
      },
      {
        "id": 164,
        "studentId": 39,
        "courseId": 11,
        "score": 97,
        "remark": ""
      },
      {
        "id": 165,
        "studentId": 39,
        "courseId": 12,
        "score": 93,
        "remark": ""
      },
      {
        "id": 166,
        "studentId": 40,
        "courseId": 4,
        "score": 78,
        "remark": ""
      },
      {
        "id": 167,
        "studentId": 40,
        "courseId": 5,
        "score": 74,
        "remark": "平时分已计入"
      },
      {
        "id": 168,
        "studentId": 40,
        "courseId": 9,
        "score": 79,
        "remark": ""
      },
      {
        "id": 169,
        "studentId": 40,
        "courseId": 10,
        "score": 51,
        "remark": "需参加补考"
      },
      {
        "id": 170,
        "studentId": 40,
        "courseId": 11,
        "score": 71,
        "remark": ""
      },
      {
        "id": 171,
        "studentId": 41,
        "courseId": 2,
        "score": 85,
        "remark": ""
      },
      {
        "id": 172,
        "studentId": 41,
        "courseId": 3,
        "score": 81,
        "remark": ""
      },
      {
        "id": 173,
        "studentId": 41,
        "courseId": 4,
        "score": 53,
        "remark": "需参加补考"
      },
      {
        "id": 174,
        "studentId": 41,
        "courseId": 9,
        "score": 78,
        "remark": ""
      },
      {
        "id": 175,
        "studentId": 41,
        "courseId": 10,
        "score": 74,
        "remark": ""
      },
      {
        "id": 176,
        "studentId": 42,
        "courseId": 2,
        "score": 84,
        "remark": ""
      },
      {
        "id": 177,
        "studentId": 42,
        "courseId": 3,
        "score": 80,
        "remark": "平时分已计入"
      },
      {
        "id": 178,
        "studentId": 42,
        "courseId": 7,
        "score": 85,
        "remark": ""
      },
      {
        "id": 179,
        "studentId": 42,
        "courseId": 8,
        "score": 81,
        "remark": ""
      },
      {
        "id": 180,
        "studentId": 42,
        "courseId": 9,
        "score": 98,
        "remark": ""
      },
      {
        "id": 181,
        "studentId": 43,
        "courseId": 1,
        "score": 62,
        "remark": ""
      },
      {
        "id": 182,
        "studentId": 43,
        "courseId": 2,
        "score": 79,
        "remark": "平时分已计入"
      },
      {
        "id": 183,
        "studentId": 43,
        "courseId": 7,
        "score": 80,
        "remark": ""
      },
      {
        "id": 184,
        "studentId": 43,
        "courseId": 8,
        "score": 76,
        "remark": ""
      },
      {
        "id": 185,
        "studentId": 43,
        "courseId": 12,
        "score": 60,
        "remark": ""
      },
      {
        "id": 186,
        "studentId": 44,
        "courseId": 1,
        "score": 82,
        "remark": "平时分已计入"
      },
      {
        "id": 187,
        "studentId": 44,
        "courseId": 5,
        "score": 87,
        "remark": ""
      },
      {
        "id": 188,
        "studentId": 44,
        "courseId": 6,
        "score": 83,
        "remark": ""
      },
      {
        "id": 189,
        "studentId": 44,
        "courseId": 7,
        "score": 79,
        "remark": ""
      },
      {
        "id": 190,
        "studentId": 44,
        "courseId": 12,
        "score": 56,
        "remark": "需参加补考"
      },
      {
        "id": 191,
        "studentId": 45,
        "courseId": 5,
        "score": 86,
        "remark": ""
      },
      {
        "id": 192,
        "studentId": 45,
        "courseId": 6,
        "score": 58,
        "remark": "需参加补考"
      },
      {
        "id": 193,
        "studentId": 45,
        "courseId": 10,
        "score": 87,
        "remark": ""
      },
      {
        "id": 194,
        "studentId": 45,
        "courseId": 11,
        "score": 83,
        "remark": ""
      },
      {
        "id": 195,
        "studentId": 45,
        "courseId": 12,
        "score": 79,
        "remark": ""
      },
      {
        "id": 196,
        "studentId": 46,
        "courseId": 3,
        "score": 93,
        "remark": ""
      },
      {
        "id": 197,
        "studentId": 46,
        "courseId": 4,
        "score": 89,
        "remark": ""
      },
      {
        "id": 198,
        "studentId": 46,
        "courseId": 5,
        "score": 85,
        "remark": ""
      },
      {
        "id": 199,
        "studentId": 46,
        "courseId": 10,
        "score": 86,
        "remark": ""
      },
      {
        "id": 200,
        "studentId": 46,
        "courseId": 11,
        "score": 82,
        "remark": ""
      },
      {
        "id": 201,
        "studentId": 47,
        "courseId": 3,
        "score": 53,
        "remark": "需参加补考"
      },
      {
        "id": 202,
        "studentId": 47,
        "courseId": 4,
        "score": 49,
        "remark": "需参加补考"
      },
      {
        "id": 203,
        "studentId": 47,
        "courseId": 8,
        "score": 54,
        "remark": "需参加补考"
      },
      {
        "id": 204,
        "studentId": 47,
        "courseId": 9,
        "score": 50,
        "remark": "需参加补考"
      },
      {
        "id": 205,
        "studentId": 47,
        "courseId": 10,
        "score": 67,
        "remark": ""
      },
      {
        "id": 206,
        "studentId": 48,
        "courseId": 1,
        "score": 50,
        "remark": "需参加补考"
      },
      {
        "id": 207,
        "studentId": 48,
        "courseId": 2,
        "score": 70,
        "remark": ""
      },
      {
        "id": 208,
        "studentId": 48,
        "courseId": 3,
        "score": 87,
        "remark": ""
      },
      {
        "id": 209,
        "studentId": 48,
        "courseId": 8,
        "score": 88,
        "remark": ""
      },
      {
        "id": 210,
        "studentId": 48,
        "courseId": 9,
        "score": 84,
        "remark": ""
      },
      {
        "id": 211,
        "studentId": 49,
        "courseId": 1,
        "score": 94,
        "remark": ""
      },
      {
        "id": 212,
        "studentId": 49,
        "courseId": 2,
        "score": 90,
        "remark": ""
      },
      {
        "id": 213,
        "studentId": 49,
        "courseId": 6,
        "score": 95,
        "remark": ""
      },
      {
        "id": 214,
        "studentId": 49,
        "courseId": 7,
        "score": 91,
        "remark": ""
      },
      {
        "id": 215,
        "studentId": 49,
        "courseId": 8,
        "score": 63,
        "remark": ""
      },
      {
        "id": 216,
        "studentId": 50,
        "courseId": 1,
        "score": 68,
        "remark": ""
      },
      {
        "id": 217,
        "studentId": 50,
        "courseId": 6,
        "score": 69,
        "remark": ""
      },
      {
        "id": 218,
        "studentId": 50,
        "courseId": 7,
        "score": 65,
        "remark": "缓考补录"
      },
      {
        "id": 219,
        "studentId": 50,
        "courseId": 11,
        "score": 70,
        "remark": ""
      },
      {
        "id": 220,
        "studentId": 50,
        "courseId": 12,
        "score": 66,
        "remark": ""
      },
      {
        "id": 221,
        "studentId": 51,
        "courseId": 4,
        "score": 76,
        "remark": ""
      },
      {
        "id": 222,
        "studentId": 51,
        "courseId": 5,
        "score": 72,
        "remark": "缓考补录"
      },
      {
        "id": 223,
        "studentId": 51,
        "courseId": 6,
        "score": 68,
        "remark": ""
      },
      {
        "id": 224,
        "studentId": 51,
        "courseId": 11,
        "score": 69,
        "remark": ""
      },
      {
        "id": 225,
        "studentId": 51,
        "courseId": 12,
        "score": 86,
        "remark": ""
      },
      {
        "id": 226,
        "studentId": 52,
        "courseId": 4,
        "score": 75,
        "remark": ""
      },
      {
        "id": 227,
        "studentId": 52,
        "courseId": 5,
        "score": 92,
        "remark": ""
      },
      {
        "id": 228,
        "studentId": 52,
        "courseId": 9,
        "score": 76,
        "remark": ""
      },
      {
        "id": 229,
        "studentId": 52,
        "courseId": 10,
        "score": 93,
        "remark": ""
      },
      {
        "id": 230,
        "studentId": 52,
        "courseId": 11,
        "score": 89,
        "remark": ""
      },
      {
        "id": 231,
        "studentId": 53,
        "courseId": 2,
        "score": 82,
        "remark": ""
      },
      {
        "id": 232,
        "studentId": 53,
        "courseId": 3,
        "score": 99,
        "remark": ""
      },
      {
        "id": 233,
        "studentId": 53,
        "courseId": 4,
        "score": 95,
        "remark": ""
      },
      {
        "id": 234,
        "studentId": 53,
        "courseId": 9,
        "score": 96,
        "remark": ""
      },
      {
        "id": 235,
        "studentId": 53,
        "courseId": 10,
        "score": 68,
        "remark": ""
      },
      {
        "id": 236,
        "studentId": 54,
        "courseId": 2,
        "score": 77,
        "remark": ""
      },
      {
        "id": 237,
        "studentId": 54,
        "courseId": 3,
        "score": 73,
        "remark": ""
      },
      {
        "id": 238,
        "studentId": 54,
        "courseId": 7,
        "score": 78,
        "remark": ""
      },
      {
        "id": 239,
        "studentId": 54,
        "courseId": 8,
        "score": 74,
        "remark": ""
      },
      {
        "id": 240,
        "studentId": 54,
        "courseId": 9,
        "score": 70,
        "remark": ""
      },
      {
        "id": 241,
        "studentId": 55,
        "courseId": 1,
        "score": 80,
        "remark": ""
      },
      {
        "id": 242,
        "studentId": 55,
        "courseId": 2,
        "score": 76,
        "remark": ""
      },
      {
        "id": 243,
        "studentId": 55,
        "courseId": 7,
        "score": 77,
        "remark": ""
      },
      {
        "id": 244,
        "studentId": 55,
        "courseId": 8,
        "score": 73,
        "remark": ""
      },
      {
        "id": 245,
        "studentId": 55,
        "courseId": 12,
        "score": 78,
        "remark": ""
      },
      {
        "id": 246,
        "studentId": 56,
        "courseId": 1,
        "score": 65,
        "remark": ""
      },
      {
        "id": 247,
        "studentId": 56,
        "courseId": 5,
        "score": 46,
        "remark": "需参加补考"
      },
      {
        "id": 248,
        "studentId": 56,
        "courseId": 6,
        "score": 66,
        "remark": ""
      },
      {
        "id": 249,
        "studentId": 56,
        "courseId": 7,
        "score": 62,
        "remark": ""
      },
      {
        "id": 250,
        "studentId": 56,
        "courseId": 12,
        "score": 63,
        "remark": ""
      },
      {
        "id": 251,
        "studentId": 57,
        "courseId": 5,
        "score": 58,
        "remark": "需参加补考"
      },
      {
        "id": 252,
        "studentId": 57,
        "courseId": 6,
        "score": 75,
        "remark": ""
      },
      {
        "id": 253,
        "studentId": 57,
        "courseId": 10,
        "score": 59,
        "remark": "需参加补考"
      },
      {
        "id": 254,
        "studentId": 57,
        "courseId": 11,
        "score": 76,
        "remark": ""
      },
      {
        "id": 255,
        "studentId": 57,
        "courseId": 12,
        "score": 48,
        "remark": "需参加补考"
      },
      {
        "id": 256,
        "studentId": 58,
        "courseId": 3,
        "score": 65,
        "remark": ""
      },
      {
        "id": 257,
        "studentId": 58,
        "courseId": 4,
        "score": 82,
        "remark": ""
      },
      {
        "id": 258,
        "studentId": 58,
        "courseId": 5,
        "score": 78,
        "remark": ""
      },
      {
        "id": 259,
        "studentId": 58,
        "courseId": 10,
        "score": 79,
        "remark": ""
      },
      {
        "id": 260,
        "studentId": 58,
        "courseId": 11,
        "score": 75,
        "remark": ""
      },
      {
        "id": 261,
        "studentId": 59,
        "courseId": 3,
        "score": 85,
        "remark": ""
      },
      {
        "id": 262,
        "studentId": 59,
        "courseId": 4,
        "score": 81,
        "remark": ""
      },
      {
        "id": 263,
        "studentId": 59,
        "courseId": 8,
        "score": 86,
        "remark": ""
      },
      {
        "id": 264,
        "studentId": 59,
        "courseId": 9,
        "score": 82,
        "remark": ""
      },
      {
        "id": 265,
        "studentId": 59,
        "courseId": 10,
        "score": 78,
        "remark": ""
      },
      {
        "id": 266,
        "studentId": 60,
        "courseId": 1,
        "score": 92,
        "remark": ""
      },
      {
        "id": 267,
        "studentId": 60,
        "courseId": 2,
        "score": 88,
        "remark": ""
      },
      {
        "id": 268,
        "studentId": 60,
        "courseId": 3,
        "score": 84,
        "remark": ""
      },
      {
        "id": 269,
        "studentId": 60,
        "courseId": 8,
        "score": 85,
        "remark": ""
      },
      {
        "id": 270,
        "studentId": 60,
        "courseId": 9,
        "score": 81,
        "remark": ""
      },
      {
        "id": 271,
        "studentId": 61,
        "courseId": 1,
        "score": 42,
        "remark": "需参加补考"
      },
      {
        "id": 272,
        "studentId": 61,
        "courseId": 2,
        "score": 62,
        "remark": ""
      },
      {
        "id": 273,
        "studentId": 61,
        "courseId": 6,
        "score": 67,
        "remark": ""
      },
      {
        "id": 274,
        "studentId": 61,
        "courseId": 7,
        "score": 63,
        "remark": ""
      },
      {
        "id": 275,
        "studentId": 61,
        "courseId": 8,
        "score": 80,
        "remark": ""
      },
      {
        "id": 276,
        "studentId": 62,
        "courseId": 1,
        "score": 86,
        "remark": ""
      },
      {
        "id": 277,
        "studentId": 62,
        "courseId": 6,
        "score": 87,
        "remark": ""
      },
      {
        "id": 278,
        "studentId": 62,
        "courseId": 7,
        "score": 83,
        "remark": ""
      },
      {
        "id": 279,
        "studentId": 62,
        "courseId": 11,
        "score": 88,
        "remark": ""
      },
      {
        "id": 280,
        "studentId": 62,
        "courseId": 12,
        "score": 84,
        "remark": ""
      },
      {
        "id": 281,
        "studentId": 63,
        "courseId": 4,
        "score": 94,
        "remark": ""
      },
      {
        "id": 282,
        "studentId": 63,
        "courseId": 5,
        "score": 90,
        "remark": ""
      },
      {
        "id": 283,
        "studentId": 63,
        "courseId": 6,
        "score": 86,
        "remark": ""
      },
      {
        "id": 284,
        "studentId": 63,
        "courseId": 11,
        "score": 87,
        "remark": ""
      },
      {
        "id": 285,
        "studentId": 63,
        "courseId": 12,
        "score": 83,
        "remark": "缓考补录"
      },
      {
        "id": 286,
        "studentId": 64,
        "courseId": 4,
        "score": 93,
        "remark": ""
      },
      {
        "id": 287,
        "studentId": 64,
        "courseId": 5,
        "score": 89,
        "remark": ""
      },
      {
        "id": 288,
        "studentId": 64,
        "courseId": 9,
        "score": 70,
        "remark": ""
      },
      {
        "id": 289,
        "studentId": 64,
        "courseId": 10,
        "score": 90,
        "remark": "缓考补录"
      },
      {
        "id": 290,
        "studentId": 64,
        "courseId": 11,
        "score": 86,
        "remark": ""
      },
      {
        "id": 291,
        "studentId": 65,
        "courseId": 2,
        "score": 61,
        "remark": ""
      },
      {
        "id": 292,
        "studentId": 65,
        "courseId": 3,
        "score": 38,
        "remark": "需参加补考"
      },
      {
        "id": 293,
        "studentId": 65,
        "courseId": 4,
        "score": 53,
        "remark": "需参加补考"
      },
      {
        "id": 294,
        "studentId": 65,
        "courseId": 9,
        "score": 54,
        "remark": "需参加补考"
      },
      {
        "id": 295,
        "studentId": 65,
        "courseId": 10,
        "score": 50,
        "remark": "需参加补考"
      },
      {
        "id": 296,
        "studentId": 66,
        "courseId": 2,
        "score": 74,
        "remark": ""
      },
      {
        "id": 297,
        "studentId": 66,
        "courseId": 3,
        "score": 91,
        "remark": ""
      },
      {
        "id": 298,
        "studentId": 66,
        "courseId": 7,
        "score": 75,
        "remark": ""
      },
      {
        "id": 299,
        "studentId": 66,
        "courseId": 8,
        "score": 71,
        "remark": ""
      },
      {
        "id": 300,
        "studentId": 66,
        "courseId": 9,
        "score": 88,
        "remark": ""
      }
    ]
  };
  var STORAGE_KEY = 'sm_ledger_demo_v1';

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.scores) && Array.isArray(parsed.classes)) {
          return parsed;
        }
      }
    } catch (error) { /* file:// 或无存储环境时退回内存 */ }
    return clone(SEED);
  }

  var db = load();

  function nextId(list) {
    return list.reduce(function (max, item) { return Math.max(max, Number(item.id) || 0); }, 0) + 1;
  }

  window.SMData = {
    meta: SEED.meta,
    get db() { return db; },
    nextId: nextId,
    save: function () {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (error) { /* 忽略 */ }
    },
    reset: function () {
      db = clone(SEED);
      this.save();
      return db;
    },
    className: function (clazzId) {
      var found = db.classes.find(function (c) { return c.id === Number(clazzId); });
      return found ? found.name : '未分班';
    },
    teacherName: function (teacherId) {
      var found = db.teachers.find(function (t) { return t.id === Number(teacherId); });
      return found ? found.username : '未指定';
    },
    studentName: function (studentId) {
      var found = db.students.find(function (s) { return s.id === Number(studentId); });
      return found ? found.username : '未知学生';
    },
    courseName: function (courseId) {
      var found = db.courses.find(function (c) { return c.id === Number(courseId); });
      return found ? found.name : '未知课程';
    }
  };
})();
