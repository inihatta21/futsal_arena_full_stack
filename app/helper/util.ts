import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { midtrans } from "../lib/midtrans-client";

// helper tailwind class style
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// helper press text
export function pressText(text: string, size: number): string {
  return `${text.split(" ").slice(0, size).join(" ")}....`;
}

export function convertToRupiah(num: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(num);
}

export async function createTransction(params: any) {
  try {
    const transaction = await midtrans.createTransaction(params);
    return transaction; 
  } catch (error) {
    throw error;
  }
}
