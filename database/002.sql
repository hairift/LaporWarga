CREATE TABLE IF NOT EXISTS events (
 id int unsigned primary key auto_increment,
 nama varchar(100) not null,
 lokasi varchar(120) not null,
 waktu datetime not null,
 pembuat int unsigned not null,
 foreign key(pembuat) references users(id),
 index(waktu)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS event_participants (
 agenda_id int unsigned not null,
 pengguna_id int unsigned not null,
 waktu timestamp default current_timestamp,
 primary key(agenda_id,pengguna_id),
 foreign key(agenda_id) references events(id),
 foreign key(pengguna_id) references users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS polls (
 id int unsigned primary key auto_increment,
 nama varchar(150) not null,
 opsi json not null,
 ditutup boolean not null default 0,
 waktu timestamp default current_timestamp,
 pembuat int unsigned not null,
 foreign key(pembuat) references users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS poll_votes (
 jajak_id int unsigned not null,
 pengguna_id int unsigned not null,
 pilihan tinyint unsigned not null,
 waktu timestamp default current_timestamp,
 primary key(jajak_id,pengguna_id),
 foreign key(jajak_id) references polls(id),
 foreign key(pengguna_id) references users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notification_reads (
 notifikasi_id int unsigned primary key,
 waktu timestamp default current_timestamp,
 foreign key(notifikasi_id) references notifications(id) on delete cascade
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS camera_samples (
 kamera_id int unsigned primary key,
 video enum('gerbang','taman') not null,
 foreign key(kamera_id) references cctv_cameras(id)
) ENGINE=InnoDB;
