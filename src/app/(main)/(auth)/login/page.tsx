"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { LockOutlined, Visibility, VisibilityOff } from "@mui/icons-material";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    setError("");
    setPending(true);

    try {
      const result = await signIn("credentials", {
        username: String(form.get("username") ?? "").trim(),
        password: String(form.get("password") ?? ""),
        redirect: false,
      });

      if (result?.ok && !result.error) {
        router.replace("/");
        router.refresh();
        return;
      }

      setError("Хэрэглэгчийн нэр эсвэл нууц үг буруу байна.");
    } catch {
      setError("Нэвтрэхэд алдаа гарлаа. Дахин оролдоно уу.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Box
      component="main"
      sx={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        px: 2,
        py: 4,
        bgcolor: "#eef3f5",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 420,
          boxSizing: "border-box",
          p: { xs: 3, sm: 4 },
          border: "1px solid #dce5e9",
          borderRadius: 4,
        }}
      >
        <Stack spacing={3}>
          <Box>
            <Box
              sx={{
                width: 48,
                height: 48,
                display: "grid",
                placeItems: "center",
                borderRadius: 2,
                bgcolor: "#e8eef1",
                color: "#455a64",
                mb: 2,
              }}
            >
              <LockOutlined />
            </Box>
            <Typography component="h1" variant="h4" fontWeight={700}>
              Системд нэвтрэх
            </Typography>
          </Box>

          <Stack component="form" spacing={2} onSubmit={handleSubmit}>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Хэрэглэгчийн нэр"
              name="username"
              autoComplete="username"
              required
              fullWidth
            />

            <TextField
              label="Нууц үг"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              fullWidth
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        type="button"
                        edge="end"
                        aria-label={
                          showPassword ? "Нууц үг нуух" : "Нууц үг харах"
                        }
                        onClick={() => setShowPassword((visible) => !visible)}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={pending}
              sx={{
                py: 1.3,
                bgcolor: "#455a64",
                "&:hover": { bgcolor: "#37474f" },
              }}
            >
              {pending ? "Нэвтэрч байна…" : "Нэвтрэх"}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
