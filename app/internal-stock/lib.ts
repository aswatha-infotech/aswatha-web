import { createHmac, createPrivateKey, createSign, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getStockSummaryCategory, type StockSummaryCategory } from "./statuses";

export const STOCK_SESSION_COOKIE = "aswatha-internal-stock";
const STOCK_SESSION_MAX_AGE = 60 * 60 * 8;
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";

export type StockVehicle = {
  model: string;
  variant: string;
  colour: string;
  location: string;
  folderNo: string;
  executiveName: string;
  status: string;
  category: StockSummaryCategory;
};

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
};

type GoogleValuesResponse = {
  values?: unknown[][];
  error?: { code?: number };
};

function sessionSecret() {
  const secret = process.env.STOCK_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("STOCK_SESSION_SECRET must be set to at least 32 characters.");
  }
  return secret;
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function sessionSignature(expiresAt: string) {
  return createHmac("sha256", sessionSecret()).update(expiresAt).digest("base64url");
}

export async function hasStockSession() {
  const value = (await cookies()).get(STOCK_SESSION_COOKIE)?.value;
  if (!value) return false;

  const [expiresAt, signature, ...rest] = value.split(".");
  if (!expiresAt || !signature || rest.length > 0 || Number(expiresAt) <= Date.now()) {
    return false;
  }

  try {
    return safeEqual(signature, sessionSignature(expiresAt));
  } catch {
    return false;
  }
}

export async function createStockSession() {
  const expiresAt = String(Date.now() + STOCK_SESSION_MAX_AGE * 1000);
  (await cookies()).set(STOCK_SESSION_COOKIE, `${expiresAt}.${sessionSignature(expiresAt)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: STOCK_SESSION_MAX_AGE,
  });
}

export function isValidStockLogin(username: string, password: string) {
  const expectedUsername = process.env.STOCK_USERNAME;
  const expectedPassword = process.env.STOCK_PASSWORD;
  if (!expectedUsername || !expectedPassword) {
    throw new Error("Set STOCK_USERNAME and STOCK_PASSWORD in the server environment.");
  }
  sessionSecret();

  return safeEqual(username, expectedUsername) && safeEqual(password, expectedPassword);
}

export function getStockSheetConfigIssue() {
  const missing = [
    ["GOOGLE_SERVICE_ACCOUNT_EMAIL", process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL],
    ["GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY", process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY],
    ["STOCK_GOOGLE_SHEET_ID", process.env.STOCK_GOOGLE_SHEET_ID],
    ["STOCK_GOOGLE_SHEET_RANGE", process.env.STOCK_GOOGLE_SHEET_RANGE],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  return missing.length > 0 ? `Configure ${missing.join(", ")} to connect the stock sheet.` : null;
}

function encodeBase64Url(value: string) {
  return Buffer.from(value).toString("base64url");
}

async function getGoogleAccessToken() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const configuredPrivateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  if (!email || !configuredPrivateKey) {
    throw new Error("Google Sheets service account credentials are not configured.");
  }

  let privateKeyValue = configuredPrivateKey.trim();
  if (
    (privateKeyValue.startsWith('"') && privateKeyValue.endsWith('"')) ||
    (privateKeyValue.startsWith("'") && privateKeyValue.endsWith("'"))
  ) {
    privateKeyValue = privateKeyValue.slice(1, -1);
  }
  privateKeyValue = privateKeyValue.replace(/\\n/g, "\n").replace(/\r\n/g, "\n");

  let privateKey: ReturnType<typeof createPrivateKey>;
  try {
    privateKey = createPrivateKey(privateKeyValue);
  } catch {
    throw new Error(
      "GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY must contain only the complete private_key PEM value from the matching service-account JSON.",
    );
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  const unsignedToken = [
    encodeBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" })),
    encodeBase64Url(
      JSON.stringify({
        iss: email,
        scope: GOOGLE_SHEETS_SCOPE,
        aud: GOOGLE_TOKEN_URL,
        iat: issuedAt,
        exp: issuedAt + 3600,
      }),
    ),
  ].join(".");
  const signer = createSign("RSA-SHA256");
  signer.update(unsignedToken);
  const assertion = `${unsignedToken}.${signer.sign(privateKey).toString("base64url")}`;

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });
  const result = (await response.json()) as GoogleTokenResponse;
  if (!response.ok || !result.access_token) {
    throw new Error("Google authentication failed. Check the service account configuration.");
  }
  return result.access_token;
}

function cellValue(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
}

export async function getStockVehicles(): Promise<StockVehicle[]> {
  const accessToken = await getGoogleAccessToken();
  const spreadsheetId = process.env.STOCK_GOOGLE_SHEET_ID;
  const range = process.env.STOCK_GOOGLE_SHEET_RANGE;
  if (!spreadsheetId || !range) {
    throw new Error("Google Sheets spreadsheet ID and range are not configured.");
  }

  const url = new URL(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}`,
  );
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  const result = (await response.json()) as GoogleValuesResponse;
  if (!response.ok) {
    throw new Error(`Could not read the Google Sheet (HTTP ${result.error?.code ?? response.status}).`);
  }

  const [headerRow = [], ...rows] = result.values ?? [];
  const headers = headerRow.map((value) =>
    cellValue(value).toLowerCase().replace(/[^a-z0-9]/g, ""),
  );
  const indexes = {
    model: headers.indexOf("model"),
    variant: headers.indexOf("variant"),
    colour: headers.indexOf("colour"),
    location: headers.indexOf("location"),
    status: headers.indexOf("status"),
    folderNo: headers.indexOf("folderno"),
    executiveName: headers.indexOf("executivename"),
  };
  const requiredIndexes = {
    model: indexes.model,
    variant: indexes.variant,
    colour: indexes.colour,
    status: indexes.status,
  };
  const missingColumns = Object.entries(requiredIndexes)
    .filter(([, index]) => index < 0)
    .map(([name]) => name);
  if (missingColumns.length > 0) {
    throw new Error(`The sheet is missing required columns: ${missingColumns.join(", ")}.`);
  }

  return rows
    .map((row) => {
      const status = cellValue(row[indexes.status]);
      return {
        model: cellValue(row[indexes.model]),
        variant: cellValue(row[indexes.variant]),
        colour: cellValue(row[indexes.colour]),
        location: cellValue(row[indexes.location]),
        folderNo: cellValue(row[indexes.folderNo]),
        executiveName: cellValue(row[indexes.executiveName]),
        status,
        category: getStockSummaryCategory(status),
      };
    })
    .filter((vehicle) => vehicle.model || vehicle.variant || vehicle.colour || vehicle.status);
}
