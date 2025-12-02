USE alternajob;
 
CREATE TABLE users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    first_name    VARCHAR(60) NOT NULL,
    last_name     VARCHAR(60) NOT NULL,
    email         VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone         VARCHAR(20) NULL,
    role          ENUM('STUDENT','RECRUITER','ADMIN') NOT NULL,
    resume_url    VARCHAR(255) NULL
    company_id    INT NULL,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL
)
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
 
CREATE TABLE companies (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(150) NOT NULL,
    email    VARCHAR(180) NULL,
    phone    VARCHAR(20)  NULL,
    city     VARCHAR(100) NULL
)
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
 
CREATE TABLE ads (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  company_id   INT NOT NULL,
  title        VARCHAR(150) NOT NULL,
  description  TEXT NOT NULL,
  city         VARCHAR(100) NULL,
  salary       VARCHAR(50)  NULL,
  duration     VARCHAR(50)  NULL,
  FOREIGN KEY (company_id) REFERENCES companies(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
 
CREATE TABLE applications (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    ad_id      INT NOT NULL,
    message    TEXT NULL,
    status     ENUM('SENT','VIEWED','ACCEPTED','REJECTED') NOT NULL DEFAULT 'SENT',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (ad_id)   REFERENCES ads(id)
)
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;