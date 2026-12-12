-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: flux_logistic
-- ------------------------------------------------------
-- Server version	8.0.46

CREATE DATABASE IF NOT EXISTS `flux_logistic`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
USE `flux_logistic`;

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `categoria`
--

DROP TABLE IF EXISTS `categoria`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categoria` (
  `id_categoria` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(80) NOT NULL,
  `descripcion` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id_categoria`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categoria`
--

LOCK TABLES `categoria` WRITE;
/*!40000 ALTER TABLE `categoria` DISABLE KEYS */;
INSERT INTO `categoria` VALUES (1,'Electronica','computadores celulares y accesorios'),(2,'Documentos','papeles y documentos importantes'),(3,'Alimentos','comida y productos perecederos'),(4,'Ropa','prendas de vestir y accesorios'),(5,'Industrial','piezas y equipos pesados'),(6,'Farmaceutico','medicamentos y productos de salud');
/*!40000 ALTER TABLE `categoria` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ciudad`
--

DROP TABLE IF EXISTS `ciudad`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ciudad` (
  `id_ciudad` int NOT NULL AUTO_INCREMENT,
  `nombre_ciudad` varchar(100) NOT NULL,
  `departamento` varchar(100) NOT NULL,
  PRIMARY KEY (`id_ciudad`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ciudad`
--

LOCK TABLES `ciudad` WRITE;
/*!40000 ALTER TABLE `ciudad` DISABLE KEYS */;
INSERT INTO `ciudad` VALUES (1,'Cali','Valle del Cauca'),(2,'Bogota','Cundinamarca'),(3,'Medellin','Antioquia'),(4,'Buenaventura','Valle del Cauca'),(5,'Palmira','Valle del Cauca'),(6,'Buga','Valle del Cauca'),(7,'Tulua','Valle del Cauca'),(8,'Manizales','Caldas');
/*!40000 ALTER TABLE `ciudad` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `envio`
--

DROP TABLE IF EXISTS `envio`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `envio` (
  `id_envio` int NOT NULL AUTO_INCREMENT,
  `codigo_envio` varchar(20) NOT NULL,
  `fecha_envio` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_entrega_est` datetime DEFAULT NULL,
  `fecha_entrega_real` datetime DEFAULT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'pendiente',
  `observaciones` text,
  `id_cliente` int NOT NULL,
  `id_vehiculo` int DEFAULT NULL,
  `id_ruta` int DEFAULT NULL,
  `id_coordinador` int DEFAULT NULL,
  PRIMARY KEY (`id_envio`),
  UNIQUE KEY `codigo_envio` (`codigo_envio`),
  KEY `id_cliente` (`id_cliente`),
  KEY `id_vehiculo` (`id_vehiculo`),
  KEY `id_ruta` (`id_ruta`),
  KEY `id_coordinador` (`id_coordinador`),
  CONSTRAINT `envio_ibfk_1` FOREIGN KEY (`id_cliente`) REFERENCES `usuario` (`id_usuario`),
  CONSTRAINT `envio_ibfk_2` FOREIGN KEY (`id_vehiculo`) REFERENCES `vehiculo` (`id_vehiculo`),
  CONSTRAINT `envio_ibfk_3` FOREIGN KEY (`id_ruta`) REFERENCES `ruta` (`id_ruta`),
  CONSTRAINT `envio_ibfk_4` FOREIGN KEY (`id_coordinador`) REFERENCES `usuario` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `envio`
--

LOCK TABLES `envio` WRITE;
/*!40000 ALTER TABLE `envio` DISABLE KEYS */;
INSERT INTO `envio` VALUES (1,'FLX-20260001','2026-05-28 08:00:00','2026-05-28 16:00:00','2026-05-28 15:42:00','entregado','envio urgente logico sas',7,1,4,2),(2,'FLX-20260006','2026-05-27 14:00:00','2026-05-28 09:00:00','2026-05-28 08:55:00','entregado','ruta buenaventura',8,1,3,2),(3,'FLX-20260002','2026-05-29 09:30:00','2026-05-30 18:00:00',NULL,'en_transito','fragil manejar con cuidado',8,2,1,2),(4,'FLX-20260003','2026-05-30 07:00:00','2026-05-31 12:00:00',NULL,'en_transito','entrega en la manana',9,3,2,3),(5,'FLX-20260004','2026-05-31 10:00:00','2026-06-01 17:00:00',NULL,'pendiente',NULL,10,NULL,1,3),(6,'FLX-20260005','2026-05-31 11:30:00','2026-06-02 10:00:00',NULL,'pendiente','lote industrial numero 5',7,NULL,7,2);
/*!40000 ALTER TABLE `envio` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `paquete`
--

DROP TABLE IF EXISTS `paquete`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `paquete` (
  `id_paquete` int NOT NULL AUTO_INCREMENT,
  `descripcion` varchar(200) NOT NULL,
  `peso_kg` decimal(8,3) NOT NULL,
  `volumen_m3` decimal(8,4) DEFAULT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'preparacion',
  `id_envio` int NOT NULL,
  `id_sensor` int DEFAULT NULL,
  `id_categoria` int DEFAULT NULL,
  PRIMARY KEY (`id_paquete`),
  KEY `id_envio` (`id_envio`),
  KEY `id_sensor` (`id_sensor`),
  KEY `id_categoria` (`id_categoria`),
  CONSTRAINT `paquete_ibfk_1` FOREIGN KEY (`id_envio`) REFERENCES `envio` (`id_envio`),
  CONSTRAINT `paquete_ibfk_2` FOREIGN KEY (`id_sensor`) REFERENCES `sensor` (`id_sensor`),
  CONSTRAINT `paquete_ibfk_3` FOREIGN KEY (`id_categoria`) REFERENCES `categoria` (`id_categoria`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `paquete`
--

LOCK TABLES `paquete` WRITE;
/*!40000 ALTER TABLE `paquete` DISABLE KEYS */;
INSERT INTO `paquete` VALUES (1,'Laptop Dell XPS 15',2.500,NULL,'entregado',1,1,1),(2,'Monitor 27 pulgadas LG',7.200,NULL,'entregado',1,NULL,1),(3,'Tabla de surf',8.000,NULL,'entregado',2,7,NULL),(4,'Documentos contratos Q2 2026',0.300,NULL,'en_transito',3,3,2),(5,'Caja de ropa temporada',5.100,NULL,'en_transito',3,NULL,4),(6,'Repuestos industriales lote A',18.000,NULL,'en_transito',4,4,5),(7,'Repuestos industriales lote B',14.500,NULL,'en_transito',4,NULL,5),(8,'Caja medicamentos urgentes',3.200,NULL,'preparacion',5,NULL,6),(9,'Valvulas industriales x50',25.000,NULL,'preparacion',6,NULL,5);
/*!40000 ALTER TABLE `paquete` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rol`
--

DROP TABLE IF EXISTS `rol`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rol` (
  `id_rol` int NOT NULL AUTO_INCREMENT,
  `nombre_rol` varchar(50) NOT NULL,
  `descripcion` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id_rol`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rol`
--

LOCK TABLES `rol` WRITE;
/*!40000 ALTER TABLE `rol` DISABLE KEYS */;
INSERT INTO `rol` VALUES (1,'administrador','acceso total al sistema'),(2,'coordinador','gestiona envios rutas y vehiculos'),(3,'conductor','ve sus rutas y actualiza entregas'),(4,'cliente','crea envios y hace seguimiento');
/*!40000 ALTER TABLE `rol` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ruta`
--

DROP TABLE IF EXISTS `ruta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ruta` (
  `id_ruta` int NOT NULL AUTO_INCREMENT,
  `nombre_ruta` varchar(150) NOT NULL,
  `tipo` varchar(30) NOT NULL DEFAULT 'urbana',
  `distancia_km` decimal(8,2) DEFAULT NULL,
  `tiempo_estimado` int DEFAULT NULL,
  `id_ciudad_origen` int NOT NULL,
  `id_ciudad_destino` int NOT NULL,
  PRIMARY KEY (`id_ruta`),
  KEY `id_ciudad_origen` (`id_ciudad_origen`),
  KEY `id_ciudad_destino` (`id_ciudad_destino`),
  CONSTRAINT `ruta_ibfk_1` FOREIGN KEY (`id_ciudad_origen`) REFERENCES `ciudad` (`id_ciudad`),
  CONSTRAINT `ruta_ibfk_2` FOREIGN KEY (`id_ciudad_destino`) REFERENCES `ciudad` (`id_ciudad`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ruta`
--

LOCK TABLES `ruta` WRITE;
/*!40000 ALTER TABLE `ruta` DISABLE KEYS */;
INSERT INTO `ruta` VALUES (1,'Cali a Bogota','interurbana',465.00,480,1,2),(2,'Cali a Medellin','interurbana',425.00,450,1,3),(3,'Cali a Buenaventura','interurbana',95.00,120,1,4),(4,'Cali a Palmira','urbana',25.00,35,1,5),(5,'Palmira a Buga','interurbana',50.00,55,5,6),(6,'Buga a Tulua','interurbana',30.00,35,6,7),(7,'Cali a Manizales','interurbana',185.00,210,1,8),(8,'Bogota a Medellin','interurbana',415.00,440,2,3);
/*!40000 ALTER TABLE `ruta` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguimiento`
--

DROP TABLE IF EXISTS `seguimiento`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguimiento` (
  `id_seguimiento` int NOT NULL AUTO_INCREMENT,
  `fecha_hora` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `latitud` decimal(10,7) NOT NULL,
  `longitud` decimal(10,7) NOT NULL,
  `velocidad_kmh` decimal(6,2) DEFAULT NULL,
  `descripcion_evento` varchar(200) DEFAULT NULL,
  `tipo_evento` varchar(30) NOT NULL DEFAULT 'posicion',
  `id_envio` int NOT NULL,
  `id_vehiculo` int DEFAULT NULL,
  PRIMARY KEY (`id_seguimiento`),
  KEY `id_envio` (`id_envio`),
  KEY `id_vehiculo` (`id_vehiculo`),
  CONSTRAINT `seguimiento_ibfk_1` FOREIGN KEY (`id_envio`) REFERENCES `envio` (`id_envio`),
  CONSTRAINT `seguimiento_ibfk_2` FOREIGN KEY (`id_vehiculo`) REFERENCES `vehiculo` (`id_vehiculo`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguimiento`
--

LOCK TABLES `seguimiento` WRITE;
/*!40000 ALTER TABLE `seguimiento` DISABLE KEYS */;
INSERT INTO `seguimiento` VALUES (1,'2026-05-28 08:05:00',3.4516000,-76.5320000,0.00,'recogida en cali','recogida',1,1),(2,'2026-05-28 08:30:00',3.4900000,-76.4100000,55.00,'en ruta norte de cali','posicion',1,1),(3,'2026-05-28 08:52:00',3.5394000,-76.3030000,5.00,'llegando a palmira','posicion',1,1),(4,'2026-05-28 08:55:00',3.5394000,-76.3030000,0.00,'entrega exitosa en palmira','entrega',1,1),(5,'2026-05-27 14:05:00',3.4516000,-76.5320000,0.00,'recogida en cali','recogida',2,1),(6,'2026-05-27 15:10:00',3.7200000,-76.9100000,70.00,'en ruta a buenaventura','posicion',2,1),(7,'2026-05-27 15:55:00',3.8801000,-77.0311000,0.00,'entrega exitosa buenaventura','entrega',2,1),(8,'2026-05-29 09:35:00',3.4500000,-76.5300000,0.00,'recogida en cali','recogida',3,2),(9,'2026-05-29 10:15:00',3.8200000,-76.3500000,85.40,'pasando por palmira','posicion',3,2),(10,'2026-05-29 12:00:00',4.0900000,-75.8800000,78.20,'pasando por buga','posicion',3,2),(11,'2026-05-29 14:30:00',4.4100000,-75.2200000,90.10,'llegando a armenia','posicion',3,2),(12,'2026-05-29 16:00:00',4.5300000,-74.9100000,65.00,'alerta ia: trafico','alerta_ia',3,2),(13,'2026-05-30 07:05:00',3.4516000,-76.5320000,0.00,'recogida en cali','recogida',4,3),(14,'2026-05-30 09:00:00',3.8900000,-76.3000000,80.00,'pasando por palmira y buga','posicion',4,3),(15,'2026-05-30 11:30:00',4.2000000,-75.6500000,75.50,'cerca de manizales','posicion',4,3);
/*!40000 ALTER TABLE `seguimiento` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sensor`
--

DROP TABLE IF EXISTS `sensor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sensor` (
  `id_sensor` int NOT NULL AUTO_INCREMENT,
  `codigo_sensor` varchar(50) NOT NULL,
  `tipo` varchar(30) NOT NULL DEFAULT 'gps',
  `estado` varchar(20) NOT NULL DEFAULT 'activo',
  `id_vehiculo` int NOT NULL,
  `fecha_install` date DEFAULT NULL,
  PRIMARY KEY (`id_sensor`),
  UNIQUE KEY `codigo_sensor` (`codigo_sensor`),
  KEY `id_vehiculo` (`id_vehiculo`),
  CONSTRAINT `sensor_ibfk_1` FOREIGN KEY (`id_vehiculo`) REFERENCES `vehiculo` (`id_vehiculo`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sensor`
--

LOCK TABLES `sensor` WRITE;
/*!40000 ALTER TABLE `sensor` DISABLE KEYS */;
INSERT INTO `sensor` VALUES (1,'GPS-FLX001-A','gps','activo',1,'2023-01-15'),(2,'GPS-FLX001-B','temperatura','activo',1,'2023-01-15'),(3,'GPS-FLX002-A','gps','activo',2,'2022-08-10'),(4,'GPS-FLX003-A','gps','activo',3,'2023-06-20'),(5,'GPS-FLX003-B','acelerometro','activo',3,'2023-06-20'),(6,'GPS-FLX004-A','gps','falla',4,'2021-03-05'),(7,'GPS-FLX005-A','gps','activo',5,'2023-11-01');
/*!40000 ALTER TABLE `sensor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuario`
--

DROP TABLE IF EXISTS `usuario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuario` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL,
  `correo` varchar(150) NOT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `direccion` varchar(200) DEFAULT NULL,
  `contrasena_hash` varchar(255) NOT NULL,
  `id_rol` int NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `correo` (`correo`),
  KEY `id_rol` (`id_rol`),
  CONSTRAINT `usuario_ibfk_1` FOREIGN KEY (`id_rol`) REFERENCES `rol` (`id_rol`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuario`
--

LOCK TABLES `usuario` WRITE;
/*!40000 ALTER TABLE `usuario` DISABLE KEYS */;
INSERT INTO `usuario` VALUES (1,'Jhoan','Contreras Tello','jhoan@flux.co','3001112233',NULL,'hash_admin_1',1,1,'2026-12-10 19:49:42'),(2,'Laura','Ospina Rios','laura.ospina@flux.co','3102223344',NULL,'hash_coord_2',2,1,'2026-12-10 19:49:42'),(3,'Carlos','Mejia Vargas','carlos.mejia@flux.co','3153334455',NULL,'hash_coord_3',2,1,'2026-12-10 19:49:42'),(4,'Pedro','Ramirez Silva','pedro.ramirez@flux.co','3204445566',NULL,'hash_cond_4',3,1,'2026-12-10 19:49:42'),(5,'Andres','Torres Lozano','andres.torres@flux.co','3115556677',NULL,'hash_cond_5',3,1,'2026-12-10 19:49:42'),(6,'Sofia','Moreno Castro','sofia.moreno@flux.co','3006667788',NULL,'hash_cond_6',3,1,'2026-12-10 19:49:42'),(7,'LogiCo','SAS','logico@empresa.co','6024112233',NULL,'hash_cliente_7',4,1,'2026-12-10 19:49:42'),(8,'Maria','Gonzalez Pava','maria.gp@gmail.com','3174440011',NULL,'hash_cliente_8',4,1,'2026-12-10 19:49:42'),(9,'Juanita','Perez Valencia','juanita.perez@gmail.com','3023331122',NULL,'hash_cliente_9',4,1,'2026-12-10 19:49:42'),(10,'Fernando','Diaz Montoya','fdiaz@hotmail.com','3192223344',NULL,'hash_cliente_10',4,1,'2026-12-10 19:49:42');
/*!40000 ALTER TABLE `usuario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vehiculo`
--

DROP TABLE IF EXISTS `vehiculo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vehiculo` (
  `id_vehiculo` int NOT NULL AUTO_INCREMENT,
  `placa` varchar(10) NOT NULL,
  `marca` varchar(60) NOT NULL,
  `modelo` varchar(60) NOT NULL,
  `anio` year NOT NULL,
  `capacidad_kg` decimal(8,2) NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'disponible',
  `id_conductor` int DEFAULT NULL,
  PRIMARY KEY (`id_vehiculo`),
  UNIQUE KEY `placa` (`placa`),
  KEY `id_conductor` (`id_conductor`),
  CONSTRAINT `vehiculo_ibfk_1` FOREIGN KEY (`id_conductor`) REFERENCES `usuario` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vehiculo`
--

LOCK TABLES `vehiculo` WRITE;
/*!40000 ALTER TABLE `vehiculo` DISABLE KEYS */;
INSERT INTO `vehiculo` VALUES (1,'FLX001','Chevrolet','NHR',2022,2500.00,'disponible',4),(2,'FLX002','Hino','300 Series',2021,4000.00,'disponible',5),(3,'FLX003','JAC','N75',2023,3500.00,'disponible',6),(4,'FLX004','Foton','Aumark 5',2020,5000.00,'mantenimiento',NULL),(5,'FLX005','Chevrolet','N300',2023,1500.00,'disponible',NULL);
/*!40000 ALTER TABLE `vehiculo` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10 22:32:29
