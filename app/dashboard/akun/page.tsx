"use client";

import {
  deleteUser,
  updateAccount,
} from "@/app/actions/get-user";
import { getDashboardAccounts } from "@/app/actions/get-dashboard-accounts";
import {
  alertConfirm,
  alertError,
  alertSuccess,
} from "@/app/components/alert/alert";
import { CardDataAkun } from "@/app/components/cards/CardDataAkun";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import EditAkunPopPup from "@/app/components/popup/EditAkunPopPup";
import { cn } from "@/app/helper/util";
import { closePopupAfterTransition } from "@/app/components/popup/usePopupTransition";
import { useEffect, useState, type ChangeEvent } from "react";

type AccountData = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  profile?: string | null;
};

type AccountFormData = {
  first_name: string;
  last_name: string;
};

function DataAkun() {
  // data state
  const [users, setUsers] = useState<AccountData[] | undefined>();
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState<AccountData | null>(
    null,
  );
  const [formData, setFormData] = useState<AccountFormData>({
    first_name: "",
    last_name: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  function openEditPopup(account: AccountData) {
    setSelectedAccount(account);
    setFormData({
      first_name: account.first_name,
      last_name: account.last_name,
    });
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const accountId = selectedAccount?.id;
    if (isSaving) return;
    if (!accountId) {
      await alertError("Gagal memperbarui akun", "ID akun tidak ditemukan.");
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateAccount(accountId, formData);

      if (!result.status) {
        await alertError(
          "Gagal memperbarui akun",
          result.message ?? "Terjadi kesalahan.",
        );
        return;
      }

      setUsers((current) =>
        current?.map((item) =>
          item.id === accountId ? { ...item, ...formData } : item,
        ),
      );
      closePopupAfterTransition(() => setSelectedAccount(null));
      await alertSuccess("Berhasil", "Data akun berhasil diperbarui.");
    } catch (error) {
      await alertError(
        "Gagal memperbarui akun",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(account: AccountData) {
    const accountId = account.id;
    if (!accountId) {
      await alertError("Gagal menghapus akun", "ID akun tidak ditemukan.");
      return;
    }

    const confirmation = await alertConfirm(
      "Hapus akun?",
      `Akun ${account.first_name} ${account.last_name} akan dihapus.`,
    );

    if (!confirmation.isConfirmed) return;

    try {
      const result = await deleteUser(accountId);

      if (!result.status) {
        await alertError(
          "Gagal menghapus akun",
          result.message ?? "Terjadi kesalahan.",
        );
        return;
      }

      setUsers((current) =>
        current?.filter((item) => item.id !== accountId),
      );
      await alertSuccess("Berhasil", "Data akun berhasil dihapus.");
    } catch (error) {
      await alertError(
        "Gagal menghapus akun",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    }
  }

  useEffect(() => {
    let cancelled = false;

    getDashboardAccounts()
      .then((request) => {
        if (cancelled) return;

        if (request.status) {
          setUsers(request.users);
        } else {
          void alertError(
            "Gagal memuat akun",
            request.error ?? "Terjadi kesalahan.",
          );
          setUsers([]);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setUsers([]);
          void alertError(
            "Gagal memuat akun",
            error instanceof Error ? error.message : "Terjadi kesalahan.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingUsers(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={cn("flex flex-col gap-[25px]")}>
      {/* Title */}
      <div>
        <Heading text="Data Semua Pengguna" style={["text-(--color-lime)"]} />
        <Text style={["text-white"]} text="Semua data pengguna saat ini." />
      </div>

      {/* data user */}
      {isLoadingUsers ? (
        <LoadingIndicator label="Memuat data akun..." />
      ) : users?.length === 0 ? (
        <Heading
          text="Belum ada permainan untuk hari ini"
          style={["text-(--color-gray)"]}
        />
      ) : (
        <div className={cn("flex flex-col gap-[15px]")}>
          {users?.map((data, index) => {
            return (
              <CardDataAkun
                key={data.id}
                nomer={index + 1}
                first_name={data.first_name}
                last_name={data.last_name}
                email={data.email}
                profile={!data.profile ? "/user.png" : data.profile}
                onEdit={() => openEditPopup(data)}
                onDelete={() => handleDelete(data)}
              />
            );
          })}
        </div>
      )}

      {selectedAccount && (
        <EditAkunPopPup
          submitEvent={handleSubmit}
          changeEvent={handleChange}
          values={formData}
          onClose={() => setSelectedAccount(null)}
          isSaving={isSaving}
        />
      )}
    </div>
  );
}

export default DataAkun;
