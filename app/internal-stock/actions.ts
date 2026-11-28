"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createStockSession,
  isValidStockLogin,
  STOCK_SESSION_COOKIE,
} from "./lib";

export type LoginState = { error?: string } | undefined;

export async function login(_previousState: LoginState, formData: FormData): Promise<LoginState> {
  const username = formData.get("username");
  const password = formData.get("password");
  if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
    return { error: "Enter your username and password." };
  }

  try {
    if (!isValidStockLogin(username, password)) {
      return { error: "The username or password is incorrect." };
    }
    await createStockSession();
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Internal stock login is not configured.",
    };
  }

  redirect("/internal-stock");
}

export async function logout() {
  (await cookies()).delete(STOCK_SESSION_COOKIE);
  redirect("/internal-stock");
}
