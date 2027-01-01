CREATE TABLE IF NOT EXISTS roles (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 nama varchar(50) unique not null
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS permissions (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 nama varchar(50) unique not null
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS role_permissions (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 role_id int unsigned not null,
 foreign key(role_id) references roles(id),
  permission_id int unsigned not null,
 foreign key(permission_id) references permissions(id),
 unique(role_id,permission_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS regions (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 nama varchar(90) unique not null
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 nama varchar(90) unique not null
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 nama varchar(90) not null,
 email varchar(190) unique not null,
 sandi varchar(100) not null,
 wilayah_id int unsigned ,
 foreign key(wilayah_id) references regions(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_roles (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 pengguna_id int unsigned not null,
 foreign key(pengguna_id) references users(id),
  role_id int unsigned not null,
 foreign key(role_id) references roles(id),
 unique(pengguna_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sessions (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 pengguna_id int unsigned not null,
 foreign key(pengguna_id) references users(id),
  token char(64) unique not null,
 akhir datetime not null,
 index(akhir)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reports (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 tiket varchar(24) unique not null,
 pengguna_id int unsigned not null,
 foreign key(pengguna_id) references users(id),
 kategori_id int unsigned not null,
 foreign key(kategori_id) references categories(id),
 wilayah_id int unsigned not null,
 foreign key(wilayah_id) references regions(id),
 judul varchar(120) not null,
 isi text not null,
 lokasi varchar(180) not null,
 lat double not null,
 lng double not null,
 urgensi enum('Rendah','Sedang','Tinggi') not null,
 status enum('Draft','Dikirim','Menunggu verifikasi','Terverifikasi','Diproses','Menunggu tindak lanjut','Selesai','Ditolak','Dibuka kembali') not null,
  duplikat_id int unsigned ,
 foreign key(duplikat_id) references reports(id),
 index(status,wilayah_id,waktu),
 check(lat between -90 and 90),
 check(lng between -180 and 180)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS report_images (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 laporan_id int unsigned not null,
 foreign key(laporan_id) references reports(id),
 objek varchar(120) unique not null,
 bukti boolean default 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS report_comments (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 laporan_id int unsigned not null,
 foreign key(laporan_id) references reports(id),
 pengguna_id int unsigned not null,
 foreign key(pengguna_id) references users(id),
 isi text not null,
 terbit boolean default 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS report_status_history (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 laporan_id int unsigned not null,
 foreign key(laporan_id) references reports(id),
 pengguna_id int unsigned not null,
 foreign key(pengguna_id) references users(id),
 status varchar(40) not null,
 catatan text not null
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS report_assignments (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 laporan_id int unsigned not null,
 foreign key(laporan_id) references reports(id),
 petugas_id int unsigned not null,
 foreign key(petugas_id) references users(id),
 unique(laporan_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bookmarks (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 laporan_id int unsigned not null,
 foreign key(laporan_id) references reports(id),
 pengguna_id int unsigned not null,
 foreign key(pengguna_id) references users(id),
 unique(laporan_id,pengguna_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 laporan_id int unsigned not null,
 foreign key(laporan_id) references reports(id),
 pengguna_id int unsigned not null,
 foreign key(pengguna_id) references users(id),
 isi varchar(250) not null
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS public_facilities (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 wilayah_id int unsigned not null,
 foreign key(wilayah_id) references regions(id),
 nama varchar(90) not null,
 lokasi varchar(180) not null,
 lat double not null,
 lng double not null,
 unique(wilayah_id,nama)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cctv_cameras (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 wilayah_id int unsigned not null,
 foreign key(wilayah_id) references regions(id),
 nama varchar(90) not null,
 lokasi varchar(180) not null,
 lat double not null,
 lng double not null,
 status enum('Online','Offline','Pemeliharaan') not null,
 catatan text,
 publik boolean default 0,
 simulasi boolean default 0,
 unique(wilayah_id,nama)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cctv_status_history (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 kamera_id int unsigned not null,
 foreign key(kamera_id) references cctv_cameras(id),
 status varchar(25) not null,
 catatan text
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS announcements (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 wilayah_id int unsigned not null,
 foreign key(wilayah_id) references regions(id),
 nama varchar(90) not null,
 isi text not null
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 pengguna_id int unsigned ,
 foreign key(pengguna_id) references users(id),
 aksi varchar(140) not null,
 index(waktu)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rate_limits (
 id int unsigned primary key auto_increment,
 waktu timestamp default current_timestamp,
 kunci char(64) unique not null,
 jumlah int default 1,
 index(waktu)
) ENGINE=InnoDB;
