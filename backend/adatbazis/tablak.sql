-- Active: 1796992076535@@127.0.0.1@3306@db_dumbbell
CREATE DATABASE IF NOT EXISTS db_dumbell CHARACTER SET utf8mb4;
USE db_dumbell;
SHOW TABLES;
CREATE TABLE felhasznalo(
    felhasznalo_id INT AUTO_INCREMENT PRIMARY KEY,
    vezeteknev VARCHAR(50) NOT NULL,
    keresztnev VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    jelszo_hash VARCHAR(255) NOT NULL,
    telefonszam VARCHAR(20),
    szerepkor VARCHAR(20) NOT NULL DEFAULT 'TAG',
    aktiv BOOLEAN NOT NULL DEFAULT TRUE,
    letrehozva DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    profilkep_url VARCHAR(255),

    CHECK (szerepkor IN ('TAG', 'RECEPCIOS', 'ADMIN'))
);

CREATE TABLE berlet_tipus(
    berlet_tipus_id INT AUTO_INCREMENT PRIMARY KEY,
    nev VARCHAR(50) NOT NULL UNIQUE,
    kategoria VARCHAR(50) NOT NULL,
    ar INT NOT NULL CHECK (ar >= 0),
    ervenyesseg_nap INT NOT NULL CHECK (ervenyesseg_nap > 0),
    alkalmak_szama INT CHECK (alkalmak_szama > 0),
    aktiv BOOLEAN NOT NULL DEFAULT TRUE,
    leiras TEXT
);

CREATE TABLE berlet (
    berlet_id INT AUTO_INCREMENT PRIMARY KEY,
    felhasznalo_id INT NOT NULL,
    berlet_tipus_id INT NOT NULL,
    kiadta_felhasznalo_id INT NOT NULL,
    kezdet DATE NOT NULL,
    lejarat DATE NOT NULL,
    rogzitett_ar INT NOT NULL CHECK (rogzitett_ar >= 0),
    letrehozva DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statusz VARCHAR(50) NOT NULL DEFAULT 'AKTIV',

    CHECK (lejarat >= kezdet),
    FOREIGN KEY (felhasznalo_id) REFERENCES felhasznalo(felhasznalo_id),
    FOREIGN KEY (berlet_tipus_id) REFERENCES berlet_tipus(berlet_tipus_id),
    FOREIGN KEY (kiadta_felhasznalo_id) REFERENCES felhasznalo(felhasznalo_id)
);

CREATE TABLE belepes (
    belepes_id INT AUTO_INCREMENT PRIMARY KEY,
    berlet_id INT NOT NULL,
    rogzitette_id INT NOT NULL,
    idopont DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    modszer VARCHAR(20) NOT NULL,

    FOREIGN KEY(berlet_id) REFERENCES berlet(berlet_id),
    FOREIGN KEY(rogzitette_id) REFERENCES felhasznalo(felhasznalo_id)
);

CREATE TABLE fizetes (
    fizetes_id INT AUTO_INCREMENT PRIMARY KEY,
    berlet_id INT NOT NULL UNIQUE,
    rogzitette_id INT NOT NULL,
    osszeg INT NOT NULL CHECK (osszeg >= 0),
    fizetesi_mod VARCHAR(20) NOT NULL,
    idopont DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (berlet_id) REFERENCES berlet(berlet_id),
    FOREIGN KEY (rogzitette_id) REFERENCES felhasznalo(felhasznalo_id)
);

CREATE TABLE csoportos_ora (
    ora_id INT AUTO_INCREMENT PRIMARY KEY,
    nev VARCHAR(50) NOT NULL,
    kezdes DATETIME NOT NULL,
    befejezes DATETIME NOT NULL,
    ferohely INT NOT NULL CHECK (ferohely > 0),
    letrehozo_id INT NOT NULL,

    CHECK (befejezes > kezdes),
    FOREIGN KEY (letrehozo_id) REFERENCES felhasznalo(felhasznalo_id)
);

CREATE TABLE ora_foglalas (
    foglalas_id INT AUTO_INCREMENT PRIMARY KEY,
    felhasznalo_id INT NOT NULL,
    ora_id INT NOT NULL,

    UNIQUE (felhasznalo_id, ora_id),
    FOREIGN KEY (felhasznalo_id) REFERENCES felhasznalo(felhasznalo_id),
    FOREIGN KEY (ora_id) REFERENCES csoportos_ora(ora_id)
);
