"use client";

import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuRounded from "@mui/icons-material/MenuRounded";
import { useSession } from "next-auth/react";

type HeaderProps = {
  onMenuClick?: () => void;
};

export default function Header({ onMenuClick }: HeaderProps) {
  const { data: session, status } = useSession();
  const username = session?.user?.username?.trim() || "";
  const initials = (
    username
      ? username[0] + (username.length > 1 ? username.slice(-1) : "")
      : "OP"
  ).toUpperCase();

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        height: 72,
        bgcolor: "#172235",
        borderBottom: "1px solid #2B3B52",
      }}
    >
      <Toolbar
        sx={{
          height: "100%",
          gap: { xs: 1, sm: 2 },
          px: { xs: 1.5, sm: 3 },
        }}
      >
        {onMenuClick && (
          <IconButton
            aria-label="Үндсэн цэс нээх"
            onClick={onMenuClick}
            sx={{
              display: { xs: "inline-flex", md: "none" },
              color: "#CBD5E1",
            }}
          >
            <MenuRounded />
          </IconButton>
        )}

        <Typography
          noWrap
          sx={{ flex: 1, minWidth: 0, fontWeight: 600, color: "#F8FAFC" }}
        >
          Core систем
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            minWidth: 0,
            maxWidth: "50%",
          }}
        >
          <Box sx={{ minWidth: 0, textAlign: "right" }}>
            <Typography
              variant="body2"
              noWrap
              sx={{ fontWeight: 600, color: "#F8FAFC" }}
            >
              {status === "loading" ? "Уншиж байна…" : username || "Хэрэглэгч"}
            </Typography>
            {session?.user?.permission && (
              <Typography
                variant="caption"
                noWrap
                display="block"
                sx={{ color: "#CBD5E1" }}
              >
                {session.user.permission}
              </Typography>
            )}
          </Box>

          <Avatar
            sx={{
              width: 38,
              height: 38,
              bgcolor: "#264878",
              color: "#EFF6FF",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
