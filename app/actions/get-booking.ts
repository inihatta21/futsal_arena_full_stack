import { supabase } from "../supabase/supabase-client";
import { CreateBookingType, CreatePembayaranType } from "../types/data-type";
import { isBookingStartInFuture } from "../helper/booking-time";

export async function getBookingUser(id: number) {
  // select data
  const { data, error } = await supabase()
    .from("booking")
    .select(
      `
      id,
      tanggal,
      waktu,
      jam,
      users (
        first_name,
        last_name,
        profile
      ),
      lapangan_data:lapangan (
        nama_lapangan
      ),
      pembayaran (
        total_bayar
      )
    `,
    )
    .eq("user", id);

  if (error) {
    throw new Error(error.message);
  }

  const operationalIds = [...new Set(data.map((booking) => booking.jam))];
  if (operationalIds.length === 0) {
    return data.map((booking) => ({ ...booking, jam_data: null }));
  }

  const { data: operationalSlots, error: operationalError } = await supabase()
    .from("operasional")
    .select("id, waktu")
    .in("id", operationalIds);

  if (operationalError) {
    throw new Error(operationalError.message);
  }

  const operationalById = new Map(
    operationalSlots.map((slot) => [slot.id, { waktu: slot.waktu }]),
  );

  return data.map((booking) => ({
    ...booking,
    jam_data: operationalById.get(booking.jam) ?? null,
  }));
}

export type OperationalStatus = "enabled" | "disabled";

export type OperasionalRecord = {
  id: number;
  waktu: string;
  status: OperationalStatus;
  lapangan: number;
  lapangan_data: { nama_lapangan: string } | { nama_lapangan: string }[] | null;
};

export type OperasionalInput = {
  waktu: string;
  status: OperationalStatus;
  lapangan: number;
};

export type OperasionalUpdateInput = Partial<OperasionalInput>;

export async function getOperasional(): Promise<OperasionalRecord[]> {
  const { data, error } = await supabase()
    .from("operasional")
    .select("id, waktu, status, lapangan, lapangan_data:lapangan(nama_lapangan)")
    .order("lapangan", { ascending: true })
    .order("waktu", { ascending: true });
  if (error) {
    throw new Error(error.message);
  }

  return data;
}

function validateOperasional(input: OperasionalInput) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.waktu)) {
    return { error: "Waktu operasional harus berupa jam mulai yang valid." } as const;
  }
  if (!Number.isSafeInteger(input.lapangan) || input.lapangan <= 0) {
    return { error: "Pilih lapangan yang valid." } as const;
  }
  if (input.status !== "enabled" && input.status !== "disabled") {
    return { error: "Pilih status operasional yang valid." } as const;
  }

  return {
    data: {
      waktu: input.waktu,
      status: input.status,
      lapangan: input.lapangan,
    },
  } as const;
}

function getTimeInMinutes(value: string) {
  const match = value.match(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d(?:\.\d+)?)?$/);
  if (!match) return null;

  return Number(match[1]) * 60 + Number(match[2]);
}

function operationalTimesOverlap(firstStart: number, secondStart: number) {
  const minutesPerDay = 24 * 60;
  const difference = (firstStart - secondStart + minutesPerDay) % minutesPerDay;

  return difference < 60 || difference > minutesPerDay - 60;
}

export async function createOperasional(input: OperasionalInput) {
  const validation = validateOperasional(input);
  if ("error" in validation) {
    return { status: false as const, error: validation.error };
  }

  const client = supabase();
  const { data: existing, error: lookupError } = await client
    .from("operasional")
    .select("waktu")
    .eq("lapangan", validation.data.lapangan);

  if (lookupError) {
    return { status: false as const, error: lookupError.message };
  }
  const newStart = getTimeInMinutes(validation.data.waktu);
  const hasOverlap = existing.some((item) => {
    const existingStart = getTimeInMinutes(item.waktu);
    return (
      newStart !== null &&
      existingStart !== null &&
      operationalTimesOverlap(newStart, existingStart)
    );
  });

  if (hasOverlap) {
    return {
      status: false as const,
      error: "Rentang waktu operasional ini sudah tersedia pada lapangan tersebut.",
    };
  }

  const { error } = await client
    .from("operasional")
    .insert(validation.data);
  if (error) {
    return { status: false as const, error: error.message };
  }

  return { status: true as const };
}

export async function updateOperasional(
  id: number,
  input: OperasionalUpdateInput,
) {
  const updates: OperasionalUpdateInput = {};

  if (input.waktu !== undefined) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.waktu)) {
      return {
        status: false as const,
        error: "Waktu operasional harus berupa jam mulai yang valid.",
      };
    }
    updates.waktu = input.waktu;
  }

  if (input.status !== undefined) {
    if (input.status !== "enabled" && input.status !== "disabled") {
      return { status: false as const, error: "Pilih status operasional yang valid." };
    }
    updates.status = input.status;
  }

  if (input.lapangan !== undefined) {
    if (!Number.isSafeInteger(input.lapangan) || input.lapangan <= 0) {
      return { status: false as const, error: "Pilih lapangan yang valid." };
    }
    updates.lapangan = input.lapangan;
  }

  if (Object.keys(updates).length === 0) {
    return { status: false as const, error: "Tidak ada perubahan untuk disimpan." };
  }

  const { data, error } = await supabase()
    .from("operasional")
    .update(updates)
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { status: false as const, error: error.message };
  }
  if (!data) {
    return { status: false as const, error: "Data operasional tidak ditemukan." };
  }

  return { status: true as const };
}

async function validateOperationalSlot(id: number, lapangan: number) {
  const { data, error } = await supabase()
    .from("operasional")
    .select("status, lapangan")
    .eq("id", id)
    .maybeSingle();

  if (error) return error.message;
  if (!data) return "Jadwal operasional tidak ditemukan.";
  if (data.status !== "enabled") {
    return "Jadwal operasional ini sedang tidak tersedia.";
  }
  if (data.lapangan !== lapangan) {
    return "Jadwal operasional tidak sesuai dengan lapangan yang dipilih.";
  }

  return null;
}

export async function getLapangan() {
  const { data, error } = await supabase().from("lapangan").select("*");
  if (error) {
    throw new Error(error.message);
  }

  return data;
}

type LapanganInput = {
  nama_lapangan: string;
  harga: number;
};

function validateLapangan(input: LapanganInput) {
  const nama_lapangan = input.nama_lapangan.trim();
  if (!nama_lapangan) {
    return { error: "Nama lapangan wajib diisi." } as const;
  }
  if (!Number.isSafeInteger(input.harga) || input.harga <= 0) {
    return { error: "Harga harus berupa angka bulat yang lebih besar dari 0." } as const;
  }

  return { data: { nama_lapangan, harga: input.harga } } as const;
}

export async function createLapangan(input: LapanganInput) {
  const validation = validateLapangan(input);
  if ("error" in validation) {
    return { status: false as const, error: validation.error };
  }

  const { error } = await supabase()
    .from("lapangan")
    .insert(validation.data);
  if (error) {
    return { status: false as const, error: error.message };
  }

  return { status: true as const };
}

export async function updateLapangan(id: number, input: LapanganInput) {
  const validation = validateLapangan(input);
  if ("error" in validation) {
    return { status: false as const, error: validation.error };
  }

  const { data, error } = await supabase()
    .from("lapangan")
    .update(validation.data)
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { status: false as const, error: error.message };
  }
  if (!data) {
    return { status: false as const, error: "Data lapangan tidak ditemukan." };
  }

  return { status: true as const };
}

export async function deleteLapangan(id: number) {
  const { data, error } = await supabase()
    .from("lapangan")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { status: false as const, error: error.message };
  }
  if (!data) {
    return { status: false as const, error: "Data lapangan tidak ditemukan." };
  }

  return { status: true as const };
}

export async function getAllBookings() {
  const { data, error } = await supabase()
    .from("booking")
    .select(
      `
        id,
        tanggal,
        waktu,
        jam,
        lapangan,
        user,
        users ( first_name, last_name ),
        jam_data:operasional ( waktu ),
        lapangan_data:lapangan ( nama_lapangan )
      `,
    )
    .order("tanggal", { ascending: false });

  if (error) {
    return { status: false as const, error: error.message };
  }

  return { status: true as const, bookings: data };
}

export async function updateBooking(
  id: number,
  booking: {
    tanggal: string;
    jam: number;
    waktu: number;
    lapangan: number;
  },
) {
  const slotError = await validateOperationalSlot(
    booking.jam,
    booking.lapangan,
  );
  if (slotError) {
    return { status: false as const, error: slotError };
  }

  const client = supabase();
  const { data: conflictingBooking, error: conflictError } = await client
    .from("booking")
    .select("id")
    .eq("tanggal", booking.tanggal)
    .eq("jam", booking.jam)
    .eq("lapangan", booking.lapangan)
    .neq("id", id)
    .limit(1)
    .maybeSingle();

  if (conflictError) {
    return { status: false as const, error: conflictError.message };
  }

  if (conflictingBooking) {
    return {
      status: false as const,
      error: "Lapangan pada tanggal dan jam tersebut sudah memiliki booking.",
    };
  }

  const { data, error } = await client
    .from("booking")
    .update(booking)
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { status: false as const, error: error.message };
  }

  if (!data) {
    return { status: false as const, error: "Data booking tidak ditemukan." };
  }

  return { status: true as const };
}

export async function getBookingDateAndTime(
  tanggal: string,
  waktu: number,
  lapangan: number,
) {
  const slotError = await validateOperationalSlot(waktu, lapangan);
  if (slotError) {
    return { status: false as const, error: slotError };
  }

  const startTimeError = await validateBookingStartTime(tanggal, waktu);
  if (startTimeError) {
    return { status: false as const, error: startTimeError };
  }

  const { data, error } = await supabase()
    .from("booking")
    .select("id")
    .eq("tanggal", tanggal)
    .eq("jam", waktu)
    .eq("lapangan", lapangan)
    .limit(1)
    .maybeSingle();
  if (error) {
    return { status: false as const, error: error.message };
  }
  return { status: true as const, isBooked: data !== null };
}

async function validateBookingStartTime(tanggal: string, slotId: number) {
  const { data, error } = await supabase()
    .from("operasional")
    .select("waktu")
    .eq("id", slotId)
    .maybeSingle();

  if (error) return error.message;
  if (!data) return "Jadwal operasional tidak ditemukan.";
  if (!isBookingStartInFuture(tanggal, data.waktu)) {
    return "Tanggal atau waktu booking sudah lewat. Silakan pilih jadwal mendatang.";
  }

  return null;
}

export async function createBooking(dataRequest: CreateBookingType) {
  const { data: existingBooking } = await supabase()
    .from("booking")
    .select("id")
    .eq("id_pembayaran", dataRequest.id_pembayaran)
    .maybeSingle();

  if (existingBooking) {
    return {
      message: "Booking berhasil",
      status: true as const,
    };
  }

  const slotError = await validateOperationalSlot(
    dataRequest.jam,
    dataRequest.lapangan,
  );
  if (slotError) {
    return { error: slotError, status: false as const };
  }

  const { error } = await supabase().from("booking").insert(dataRequest);
  if (error) {
    return {
      error: error.message,
      status: false as const,
    };
  } else {
    return {
      message: "Booking berhasil",
      status: true as const,
    };
  }
}

export async function createPembayaran(dataRequest: CreatePembayaranType) {
  const { data: existing } = await supabase()
    .from("pembayaran")
    .select()
    .eq("order_id", dataRequest.order_id)
    .maybeSingle();

  if (existing) {
    return {
      message: "pembayaran success",
      data: existing,
      status: true,
    };
  }

  const { data, error } = await supabase()
    .from("pembayaran")
    .insert(dataRequest)
    .select()
    .single();
  if (error) {
    return {
      error: error,
      status: false,
    };
  } else {
    return {
      message: "pembayaran success",
      data: data,
      status: true,
    };
  }
}

export async function getBookingWithTanggal(tanggal: string) {
  const { data, error } = await supabase()
    .from("booking")
    .select(
      `
       id,
      tanggal,
      waktu,
      jam_data:operasional (
        waktu
      ),
      users (
        first_name,
        last_name,
        profile
      ),
      lapangan_data:lapangan (
        nama_lapangan
      ),
      pembayaran (
        total_bayar
      )`,
    )
    .eq("tanggal", tanggal);

  if (error) {
    return {
      error: error.message,
      status: false,
    };
  } else {
    return {
      status: true,
      booking: data,
    };
  }
}
