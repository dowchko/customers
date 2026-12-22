"use client";

import { useRef, useState, type ChangeEvent } from "react";
import ExcelJS from "exceljs";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Alert, Button, Snackbar, Stack, Typography } from "@mui/material";
import TableViewRounded from "@mui/icons-material/TableViewRounded";
import { getValidAccessToken } from "@/lib/auth/validate";
import { useCreateCustomers } from "@/lib/swr/customers";
import type { Create } from "@/lib/type/customers";

const HEADERS = ["X1", "CDMA", "EVDO", "LTE", "WCDMA", "CREATEDAT"] as const;
const MAX_ROWS = 280_000;
const MAX_FILE_BYTES = 4.5 * 1024 * 1024;

type Props = {
  onSuccess: () => void;
};

type Notice = {
  message: string;
  severity: "success" | "error";
};

function readDate(cell: ExcelJS.Cell) {
  const value = cell.value;
  const date =
    value instanceof Date ? value.toISOString().slice(0, 10) : cell.text.trim();
  const parsed = new Date(`${date}T00:00:00.000Z`);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new Error("CreatedAt нь хүчинтэй YYYY-MM-DD огноо байх ёстой.");
  }

  return date;
}

async function readExcel(file: File, authUserId: number): Promise<Create[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());

  const rows: Create[] = [];

  for (const sheet of workbook.worksheets) {
    if (sheet.actualRowCount === 0) continue;

    const columns = new Map<string, number>();
    sheet.getRow(1).eachCell((cell, index) => {
      const header = cell.text.trim().toUpperCase();
      let name = header;

      if (header === "DATE") name = "CREATEDAT";
      if (header === "1X" || header === "1_X") name = "X1";

      columns.set(name, index);
    });

    const [x1, cdma, evdo, lte, wcdma, createdAt] = HEADERS.map((header) => {
      const index = columns.get(header);
      if (index === undefined) {
        throw new Error(`${sheet.name} sheet-д ${header} багана алга.`);
      }
      return index;
    });

    sheet.eachRow((row, index) => {
      if (index === 1) return;

      const [X1, CDMA, EVDO, LTE, WCDMA] = [x1, cdma, evdo, lte, wcdma].map(
        (column) => row.getCell(column).text.trim() || null,
      );

      if ([X1, CDMA, EVDO, LTE, WCDMA].every((value) => value === null)) {
        return;
      }
      const dateCell = row.getCell(createdAt);

      if (![X1, CDMA, EVDO, LTE, WCDMA, dateCell.text.trim()].some(Boolean)) {
        return;
      }

      let CreatedAt: string;

      try {
        CreatedAt = readDate(dateCell);
      } catch {
        throw new Error(
          `${sheet.name} sheet-ийн ${index}-р мөрийн CreatedAt буруу байна.`,
        );
      }

      rows.push({ authUserId, X1, CDMA, EVDO, LTE, WCDMA, CreatedAt });

      if (rows.length > MAX_ROWS) {
        throw new Error("Excel файл 280,000-аас олон мөртэй байна.");
      }
    });
  }

  if (rows.length === 0) throw new Error("Excel файлд хадгалах мөр алга.");

  return rows;
}

export default function ExcelReader({ onSuccess }: Props) {
  const router = useRouter();
  const { data: session, status, update } = useSession();
  const { trigger, isMutating } = useCreateCustomers();
  const inputRef = useRef<HTMLInputElement>(null);

  const [rows, setRows] = useState<Create[]>([]);
  const [fileName, setFileName] = useState("");
  const [isReading, setIsReading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const busy = isReading || isSaving || isMutating;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    setRows([]);
    setFileName("");
    setNotice(null);
    setIsReading(true);

    try {
      const authUserId = Number(session?.user?.id);

      if (!Number.isSafeInteger(authUserId) || authUserId < 1) {
        throw new Error("Хэрэглэгчийн мэдээлэл олдсонгүй. Дахин нэвтэрнэ үү.");
      }
      if (!file.name.toLowerCase().endsWith(".xlsx")) {
        throw new Error("Зөвхөн .xlsx файл сонгоно уу.");
      }
      if (file.size > MAX_FILE_BYTES) {
        throw new Error("Excel файл 4.5 MB-аас хэтэрсэн байна.");
      }

      setRows(await readExcel(file, authUserId));
      setFileName(file.name);
    } catch (error) {
      setNotice({
        severity: "error",
        message:
          error instanceof Error
            ? error.message
            : "Excel уншихад алдаа гарлаа.",
      });
    } finally {
      setIsReading(false);
    }
  }

  async function handleUpload() {
    if (busy || rows.length === 0) return;

    setNotice(null);
    setIsSaving(true);

    try {
      const token = await getValidAccessToken({ session, router, update });
      if (!token) throw new Error("Дахин нэвтэрнэ үү.");

      const result = await trigger({ body: rows, token });

      if (!result?.data?.success === false) {
        throw new Error(result?.data?.message || "Хадгалах үед алдаа гарлаа.");
      }
    } catch (error) {
      setNotice({
        severity: "error",
        message:
          error instanceof Error ? error.message : "Хадгалах үед алдаа гарлаа.",
      });
      return;
    } finally {
      setIsSaving(false);
    }

    setRows([]);
    setFileName("");
    setNotice({ severity: "success", message: "Амжилттай хадгалагдлаа." });
    onSuccess();
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx"
        hidden
        onChange={handleFileChange}
      />

      <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
        <Button
          variant="contained"
          disableElevation
          startIcon={<TableViewRounded />}
          disabled={busy || status !== "authenticated"}
          onClick={() => inputRef.current?.click()}
          sx={{ bgcolor: "#217346", "&:hover": { bgcolor: "#185C37" } }}
        >
          {isReading ? "Уншиж байна…" : "upload"}
        </Button>

        {fileName && (
          <>
            <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
              {fileName} · {rows.length.toLocaleString()} мөр
            </Typography>

            <Button variant="outlined" disabled={busy} onClick={handleUpload}>
              {isSaving ? "Хадгалж байна…" : "Хадгалах"}
            </Button>
          </>
        )}
      </Stack>

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={5000}
        onClose={(_, reason) => {
          if (reason !== "clickaway") setNotice(null);
        }}
      >
        {notice ? (
          <Alert severity={notice.severity} onClose={() => setNotice(null)}>
            {notice.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </>
  );
}
