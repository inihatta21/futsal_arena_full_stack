export type RegisterUserType = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
};

export type LoginUserType = {
  email: string;
  password: string;
};

export type DataUserType = {
  id: number;
  first_name: string;
  last_name: string;
  profile: string | "";
};

export type DataBeritaType = {
  id: number;
  judul: string;
  informasi: string;
};

export type DataBookingType = {
  id: string;
  first_name: string;
  last_name: string;
  tanggal: string;
  jam: string;
  waktu: number;
  lapangan: string;
  total_bayar: number;
};

export type GetDataBookingType = {
  id: number;
  first_name: string;
  last_name: string;
  tanggal: string;
  jam: string;
  waktu: number;
  lapangan: string;
  profile: string;
  total_bayar: string;
};

export type UpdateUserType = {
  email?: string;
  first_name: string;
  last_name: string;
};

export type CreateBookingType = {
  tanggal: string;
  jam: number;
  waktu: number;
  lapangan: number;
  id_pembayaran: number;
  user: number;
};

export type CreatePembayaranType = {
  total_bayar: number;
  metode_pembayaran: string;
  order_id: string;
  user: number;
};