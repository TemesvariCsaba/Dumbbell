-- Active: 1796992076535@@127.0.0.1@3306@db_dumbbell
USE db_dumbell;
DELIMITER $$

CREATE PROCEDURE tag_letrehozasa(
    IN p_vezeteknev VARCHAR(50),
    IN p_keresztnev VARCHAR(50),
    IN p_email VARCHAR(255),
    IN p_hash VARCHAR(255),
    IN p_telefonszam VARCHAR(20)
)
BEGIN
    INSERT INTO felhasznalo
        (vezeteknev, keresztnev, email, jelszo_hash, telefonszam, szerepkor)
    VALUES
        (p_vezeteknev, p_keresztnev, LOWER(TRIM(p_email)),
         p_hash, p_telefonszam, 'TAG');
    SELECT felhasznalo_id, vezeteknev, keresztnev, email, telefonszam, szerepkor
    FROM felhasznalo
    WHERE felhasznalo_id = LAST_INSERT_ID();
END$$

CREATE PROCEDURE felhasznalo_email_alapjan(IN p_email VARCHAR(255))
BEGIN
    SELECT felhasznalo_id, jelszo_hash, szerepkor, aktiv
    FROM felhasznalo
    WHERE email = LOWER(TRIM(p_email));
END$$

DELIMITER ;