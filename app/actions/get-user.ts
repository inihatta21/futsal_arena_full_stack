import { supabase } from "../supabase/supabase-client";
import { DataUserType } from "../types/data-type";
import { updateUserValidation } from "../validation/schema-validation";
import z, { ZodError } from "zod";

export async function getUser(id: string): Promise<DataUserType> {
  // get user
  const { data, error } = await supabase()
    .from("users")
    .select("first_name, last_name, profile, id")
    .eq("user", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Data pengguna tidak ditemukan.");
  }

  return {
    id: data.id,
    first_name: data.first_name,
    last_name: data.last_name,
    profile: data.profile,
  };
}

type DataUpdateType = z.infer<typeof updateUserValidation>;
const DELETED_ACCOUNT_NAME = "Akun dihapus";

export async function updateUser(id: string, dataUpdate: DataUpdateType) {
  try {
    const validationUser = updateUserValidation.parse(dataUpdate);

    const { data, error } = await supabase()
      .from("users")
      .update({
        first_name: validationUser.first_name,
        last_name: validationUser.last_name,
      })
      .eq("user", id)
      .select("user")
      .maybeSingle();

    if (error) {
      return {
        status: false,
        message: error.message,
      };
    }

    if (!data) {
      return {
        status: false,
        message: "Akun tidak ditemukan.",
      };
    }

    return { status: true };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        status: false,
        message: "Nama depan dan nama belakang harus diisi dengan benar.",
      };
    }

    throw error instanceof Error ? error : new Error(String(error));
  }
}

export async function updateAccount(id: number, dataUpdate: DataUpdateType) {
  try {
    const validationUser = updateUserValidation.parse(dataUpdate);

    const { data, error } = await supabase()
      .from("users")
      .update({
        first_name: validationUser.first_name,
        last_name: validationUser.last_name,
      })
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      return { status: false, message: error.message };
    }

    if (!data) {
      return { status: false, message: "Akun tidak ditemukan." };
    }

    return { status: true };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        status: false,
        message: "Nama depan dan nama belakang harus diisi dengan benar.",
      };
    }

    throw error instanceof Error ? error : new Error(String(error));
  }
}

export async function deleteUser(id: number) {
  const { data, error } = await supabase()
    .from("users")
    .update({
      first_name: DELETED_ACCOUNT_NAME,
      last_name: "",
      email: null,
      profile: null,
      user: null,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return {
      status: false,
      message: error.message,
    };
  }

  if (!data) {
    return {
      status: false,
      message: "Akun tidak ditemukan.",
    };
  }

  return { status: true };
}

export async function getAllUser() {
  const { data, error } = await supabase()
    .from("users")
    .select(`
      id,
      first_name,
      last_name,
      profile,
      email
    `)
    .neq("first_name", DELETED_ACCOUNT_NAME);

  if (error) {
    return {
      status: false,
      error: error.message,
    };
  } else {
    return {
      status: true,
      users: data,
    };
  }
}
