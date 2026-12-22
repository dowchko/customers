"use client";
import { useEffect, useState } from "react";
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
} from "@mui/material";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useUserList } from "@/lib/swr/users";
import { List } from "@/lib/type/users";
import dayjs from "dayjs";
import { getValidAccessToken } from "@/lib/auth/validate";

const columns = [
  "№",
  "Хэрэглэгчийн нэр",
  "Эрх",
  "Идвэхтэй эсэх",
  "Бүртгэсэн огноо",
];

function formatDate(value: List["timeCreated"]) {
  if (!value) return "—";

  const date = dayjs(value);
  return date.isValid() ? date.format("YYYY-MM-DD HH:mm") : "—";
}

export default function UserPage() {
  const router = useRouter();
  const { data: session, status, update } = useSession();
  const { trigger, isMutating, data } = useUserList();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [errorMessage, setErrorMessage] = useState("");
  const [user, setUser] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;

    let active = true;

    async function loadRows() {
      try {
        const token = await getValidAccessToken({ session, router, update });
        if (!active || !token) return;

        await trigger(
          { body: { page: page + 1, pageSize, user }, token },
          { throwOnError: true },
        );
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Жагсаалтыг уншихад алдаа гарлаа.",
          );
        }
      }
    }

    void loadRows();

    return () => {
      active = false;
    };
  }, [status, page, pageSize, session, router, update, trigger]);

  const rows: List[] = data?.data?.adminList ?? [];
  const totalCount = data?.data?.totalCount ?? 0;
  const lastPage = Math.max(0, Math.ceil(totalCount / pageSize) - 1);

  useEffect(() => {
    if (data && page > lastPage) setPage(lastPage);
  }, [data, page, lastPage]);

  if (status === "unauthenticated") return null;

  const loading = status === "loading" || isMutating;

  return (
    <Box component="section">
      <Typography
        component="h1"
        variant="h5"
        sx={{ mb: 2.5, color: "#172235", fontWeight: 700 }}
      >
        Users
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
        <TableContainer>
          <Table
            size="small"
            aria-label="Users жагсаалт"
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
                    <TableCell>{row.username ?? "—"}</TableCell>
                    <TableCell align="center">{row.role ?? "—"}</TableCell>
                    <TableCell align="center">
                      {row.isDeleted == null
                        ? "—"
                        : row.isDeleted
                          ? "Идэвхгүй"
                          : "Идэвхтэй"}
                    </TableCell>
                    <TableCell align="center">
                      {formatDate(row.timeCreated)}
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
    </Box>
  );
}
