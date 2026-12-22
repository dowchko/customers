"use client";

import { useState, type ReactNode } from "react";
import { Box, CssBaseline } from "@mui/material";
import { usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import Menu from "@/app/client/layout/menu";
import Header from "@/app/client/layout/header";
import "./globals.css";

const HEADER_HEIGHT = 72;

export default function RootLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isLoginPage = pathname === "/login" || pathname.startsWith("/login/");

  return (
    <html lang="mn">
      <body>
        <CssBaseline />

        <SessionProvider>
          {isLoginPage ? (
            children
          ) : (
            <>
              <Header onMenuClick={() => setOpen(true)} />

              <Box
                sx={{
                  display: "flex",
                  minHeight: "100dvh",
                  pt: `${HEADER_HEIGHT}px`,
                  bgcolor: "#F1F5F9",
                }}
              >
                <Menu open={open} onClose={() => setOpen(false)} />

                <Box
                  component="main"
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    p: { xs: 2, sm: 3, lg: 4 },
                    overflowX: "auto",
                  }}
                >
                  {children}
                </Box>
              </Box>
            </>
          )}
        </SessionProvider>
      </body>
    </html>
  );
}
