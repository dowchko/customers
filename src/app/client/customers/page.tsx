"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  Button,
  IconButton,
  TextField,
} from "@mui/material";
import dayjs from "dayjs";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getValidAccessToken } from "@/lib/auth/validate";
import {
  usePostCategory,
  useDeleteCustomers,
  useUpdateCustomers,
} from "@/lib/swr/customers";
import type { Filter, List } from "@/lib/type/customers";
import SearchModal from "./filter";
import FilterListRounded from "@mui/icons-material/FilterListRounded";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Excel from "./excel";

const columns = [
  "№",
  "Бүртгэсэн админ",
  "1X",
  "CDMA",
  "EVDO",
  "LTE",
  "WCDMA",
  "Dump-ийн огноо",
  "Бүртгэсэн огноо",
  "Засах",
];

const editableFields = ["X1", "CDMA", "EVDO", "LTE", "WCDMA"] as const;
type EditField = (typeof editableFields)[number];
type EditValues = Record<EditField, string>;

function formatDate(value: List["createdAt"] | List["timeCreated"]) {
  if (!value) return "—";

  const date = dayjs(value);
  return date.isValid() ? date.format("YYYY-MM-DD HH:mm") : "—";
}

export default function Customers() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>({
    start: null,
    end: null,
  });
  const { data: session, status, update } = useSession();
  const { trigger, isMutating, data } = usePostCategory();
  const { trigger: updateCustomer } = useUpdateCustomers();
  const { trigger: deleteCustomer, isMutating: isDeleting } =
    useDeleteCustomers();
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<EditValues>({
    X1: "",
    CDMA: "",
    EVDO: "",
    LTE: "",
    WCDMA: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  const fetchData = useCallback(async () => {
    if (status !== "authenticated") return;

    try {
      const token = await getValidAccessToken({ session, router, update });
      if (!token) return;

      await trigger({
        body: { page: page + 1, pageSize, filter },
        token,
      });
    } catch {
      setErrorMessage("Жагсаалтыг уншихад алдаа гарлаа.");
    }
  }, [status, session, router, update, trigger, page, pageSize, filter]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const rows: List[] = data?.data ?? [];
  const totalCount = data?.totalCount ?? 0;
  const lastPage = Math.max(0, Math.ceil(totalCount / pageSize) - 1);

  useEffect(() => {
    if (data && page > lastPage) setPage(lastPage);
  }, [data, page, lastPage]);

  if (status === "unauthenticated") return null;

  const loading = status === "loading" || isMutating;

  async function handleDelete(id: number) {
    if (isDeleting || !window.confirm("Энэ мөрийг устгах уу?")) return;

    try {
      const token = await getValidAccessToken({ session, router, update });
      if (!token) return;

      await deleteCustomer({ body: { id }, token }, { throwOnError: true });

      await fetchData();
    } catch {
      setErrorMessage("Мөрийг устгаж чадсангүй.");
    }
  }

  function startEdit(row: List) {
    setDraft({
      X1: row.X1 ?? "",
      CDMA: row.CDMA ?? "",
      EVDO: row.EVDO ?? "",
      LTE: row.LTE ?? "",
      WCDMA: row.WCDMA ?? "",
    });
    setEditingId(row.id);
  }

  async function handleUpdate() {
    if (editingId === null || isSaving) return;

    setIsSaving(true);

    try {
      const token = await getValidAccessToken({ session, router, update });
      if (!token) throw new Error("Дахин нэвтэрнэ үү.");

      const updateData = await updateCustomer(
        {
          body: {
            id: editingId,
            X1: draft.X1.trim() || null,
            CDMA: draft.CDMA.trim() || null,
            EVDO: draft.EVDO.trim() || null,
            LTE: draft.LTE.trim() || null,
            WCDMA: draft.WCDMA.trim() || null,
          },
          token,
        },
        { throwOnError: true },
      );
      if (updateData?.success !== true) {
        throw new Error(updateData?.message || "Мөрийг хадгалж чадсангүй.");
      }

      setErrorMessage("");
      console.log(updateData);
      setEditingId(null);
      await fetchData();
    } catch (error) {
      setSuccessMessage("");
      setErrorMessage(
        error instanceof Error ? error.message : "Мөрийг хадгалж чадсангүй.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Box component="section">
      <Typography
        component="h1"
        variant="h5"
        sx={{ mb: 2.5, color: "#172235", fontWeight: 700 }}
      >
        Customers
      </Typography>
      <Paper
        variant="outlined"
        sx={{
          minWidth: 0,
          overflow: "hidden",
          borderColor: "#E2E8F0",
          borderRadius: 3,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.5,
            my: 2,
            mr: 1,
            ml: 1,
          }}
        >
          <Excel onSuccess={fetchData} />

          <Button
            variant="outlined"
            startIcon={<FilterListRounded />}
            onClick={() => setModalOpen(true)}
            sx={{ color: "#264878", borderColor: "#B7C7DA" }}
          >
            Шүүлтүүр
          </Button>
        </Box>
        <TableContainer>
          <Table
            size="small"
            aria-label="Customers жагсаалт"
            sx={{ minWidth: 880 }}
          >
            <TableHead>
              <TableRow
                sx={{
                  bgcolor: "#172235",
                  "& th": {
                    color: "#F8FAFC",
                    fontWeight: 700,
                    py: 1.75,
                    whiteSpace: "nowrap",
                  },
                }}
              >
                {columns.map((label, index) => (
                  <TableCell key={label} align={index < 2 ? "left" : "center"}>
                    {label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading || rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    align="center"
                    sx={{ py: 5 }}
                  >
                    {loading ? (
                      <CircularProgress size={24} aria-label="Уншиж байна" />
                    ) : (
                      <Typography color="text.secondary">
                        {errorMessage
                          ? "Жагсаалтыг уншиж чадсангүй."
                          : "Бүртгэл байхгүй байна."}
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row, index) => (
                  <TableRow
                    key={row.id}
                    hover
                    sx={{
                      "&:nth-of-type(even)": { bgcolor: "#F8FAFC" },
                      "& > *": { py: 1.5, whiteSpace: "nowrap" },
                    }}
                  >
                    <TableCell component="th" scope="row">
                      {page * pageSize + index + 1}
                    </TableCell>
                    <TableCell>{row.authUser?.username ?? "—"}</TableCell>
                    {editableFields.map((field) => (
                      <TableCell key={field} align="center">
                        {editingId === row.id ? (
                          <TextField
                            variant="outlined"
                            size="small"
                            value={draft[field]}
                            autoFocus={field === "X1"}
                            disabled={isSaving}
                            onChange={(event) =>
                              setDraft((prev) => ({
                                ...prev,
                                [field]: event.target.value,
                              }))
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                void handleUpdate();
                              }
                              if (event.key === "Escape" && !isSaving)
                                setEditingId(null);
                            }}
                            slotProps={{
                              htmlInput: {
                                "aria-label": field,
                                style: { textAlign: "center" },
                              },
                            }}
                            sx={{ width: 100, "& input": { py: 0.75 } }}
                          />
                        ) : (
                          (row[field] ?? "—")
                        )}
                      </TableCell>
                    ))}
                    <TableCell align="center">
                      {formatDate(row.createdAt)}
                    </TableCell>
                    <TableCell align="center">
                      {formatDate(row.timeCreated)}
                    </TableCell>
                    <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                      {editingId === row.id ? (
                        <Button
                          size="small"
                          variant="contained"
                          disabled={isSaving}
                          onClick={() => void handleUpdate()}
                        >
                          {isSaving ? "Хадгалж байна…" : "Батлах"}
                        </Button>
                      ) : (
                        <>
                          <IconButton
                            size="small"
                            color="primary"
                            aria-label="Мөр засах"
                            disabled={editingId !== null}
                            onClick={() => startEdit(row)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>

                          <IconButton
                            size="small"
                            color="error"
                            aria-label="Мөр устгах"
                            disabled={editingId !== null}
                            onClick={() => void handleDelete(row.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={totalCount}
          page={Math.min(page, lastPage)}
          rowsPerPage={pageSize}
          rowsPerPageOptions={[10, 25, 100]}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(event) => {
            setPageSize(Number(event.target.value));
            setPage(0);
          }}
          labelRowsPerPage="Хуудасны мөр"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} / ${count}`
          }
          sx={{
            borderTop: "1px solid #E2E8F0",
            bgcolor: "#F8FAFC",
            color: "#334155",
            "& .MuiTablePagination-toolbar": {
              flexWrap: "wrap",
              justifyContent: "flex-end",
              px: { xs: 1, sm: 2 },
            },
            "& .MuiTablePagination-spacer": { display: "none" },
          }}
        />
      </Paper>
      <SearchModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        filter={filter}
        onSearch={(newFilter) => {
          setFilter(newFilter);
          setPage(0);
        }}
      />
      <Snackbar
        open={Boolean(errorMessage)}
        autoHideDuration={4500}
        onClose={(_, reason) => {
          if (reason !== "clickaway") setErrorMessage("");
        }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity="error" onClose={() => setErrorMessage("")}>
          {errorMessage}
        </Alert>
      </Snackbar>
      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={3000}
        onClose={() => setSuccessMessage("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity="success" onClose={() => setSuccessMessage("")}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
