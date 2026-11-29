import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function alertSuccess(title: string, text: string) {
  return MySwal.fire({
    title: title,
    icon: "success",
    text: text,
  });
}

export function alertError(title: string, text: string) {
  return MySwal.fire({
    title: title,
    icon: "error",
    text: text,
  });
}

export function alertConfirm(title: string, text: string) {
  return MySwal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Hapus",
    cancelButtonText: "Batalkan",
    confirmButtonColor: "#a3ff12",
    cancelButtonColor: "#6b7280",
  });
}
