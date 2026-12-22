"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Skeleton,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  ChevronLeftRounded,
  ChevronRightRounded,
  CloseRounded,
  FormatListNumberedRounded,
  LockOutlined,
  LogoutRounded,
  PersonOutlineRounded,
  PlaylistAddRounded,
} from "@mui/icons-material";

const headerHeight = 72;

const menuItems = [
  // {
  //   label: "IMEI",
  //   href: "/imei",
  //   icon: FormatListNumberedRounded,
  //   // roles: ["ADMIN", "READ"],
  // },
  {
    label: "customers",
    href: "/customers",
    icon: PlaylistAddRounded,
    // roles: ["ADMIN", "WRITE"],
  },
  {
    label: "Users",
    href: "/users",
    icon: PersonOutlineRounded,
    // roles: ["ADMIN"],
  },
];

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

type SidebarContentProps = {
  collapsed: boolean;
  onToggle?: () => void;
  onClose?: () => void;
};

function SidebarContent({ collapsed, onToggle, onClose }: SidebarContentProps) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const permission = session?.user?.permission ?? "";

  const buttonSx = {
    minHeight: 44,
    mx: 1.25,
    mb: 0.5,
    px: collapsed ? 0 : 1.5,
    borderRadius: 2,
    justifyContent: collapsed ? "center" : "flex-start",
    color: "#CBD5E1",
    "&:hover": { bgcolor: "#263449", color: "#FFFFFF" },
    "&.Mui-selected, &.Mui-selected:hover": {
      bgcolor: "#264878",
      color: "#FFFFFF",
    },
  };

  const iconSx = {
    minWidth: collapsed ? 0 : 36,
    color: "inherit",
  };

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <Box
      component="nav"
      aria-label="Үндсэн цэс"
      sx={{ display: "flex", flexDirection: "column", flex: 1, py: 1.5 }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          minHeight: 44,
          px: 2,
          mb: 1.5,
        }}
      >
        {!collapsed && (
          <Typography fontSize={14} fontWeight={700} color="#F8FAFC">
            Үндсэн цэс
          </Typography>
        )}

        {onToggle && (
          <Tooltip title={collapsed ? "Цэс дэлгэх" : "Цэс эвхэх"}>
            <IconButton
              size="small"
              aria-label={collapsed ? "Цэс дэлгэх" : "Цэс эвхэх"}
              aria-expanded={!collapsed}
              onClick={onToggle}
              sx={{ color: "#CBD5E1" }}
            >
              {collapsed ? <ChevronRightRounded /> : <ChevronLeftRounded />}
            </IconButton>
          </Tooltip>
        )}

        {onClose && (
          <IconButton
            size="small"
            aria-label="Цэс хаах"
            onClick={onClose}
            sx={{ color: "#CBD5E1" }}
          >
            <CloseRounded />
          </IconButton>
        )}
      </Box>

      <List disablePadding>
        {status === "loading" && (
          <Skeleton
            variant="rounded"
            height={44}
            sx={{ mx: 1.25, bgcolor: "#263449" }}
          />
        )}

        {status === "authenticated" &&
          menuItems
            // .filter(({ roles }) => roles.includes(permission))
            .map(({ label, href, icon: Icon }) => (
              <Tooltip
                key={href}
                title={collapsed ? label : ""}
                placement="right"
              >
                <ListItemButton
                  component={Link}
                  href={href}
                  onClick={onClose}
                  selected={isActive(href)}
                  aria-current={isActive(href) ? "page" : undefined}
                  aria-label={collapsed ? label : undefined}
                  sx={buttonSx}
                >
                  <ListItemIcon sx={iconSx}>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  {!collapsed && <ListItemText primary={label} />}
                </ListItemButton>
              </Tooltip>
            ))}
      </List>

      <Box sx={{ mt: "auto", pt: 2 }}>
        <Divider sx={{ mx: 1.5, mb: 1, borderColor: "#334155" }} />
        <List disablePadding>
          <Tooltip title={collapsed ? "Нууц үг солих" : ""} placement="right">
            <ListItemButton
              component={Link}
              href="/password"
              onClick={onClose}
              selected={isActive("/password")}
              aria-current={isActive("/password") ? "page" : undefined}
              aria-label={collapsed ? "Нууц үг солих" : undefined}
              sx={buttonSx}
            >
              <ListItemIcon sx={iconSx}>
                <LockOutlined fontSize="small" />
              </ListItemIcon>
              {!collapsed && <ListItemText primary="Нууц үг солих" />}
            </ListItemButton>
          </Tooltip>

          <Tooltip title={collapsed ? "Гарах" : ""} placement="right">
            <ListItemButton
              onClick={() => void signOut({ callbackUrl: "/login" })}
              aria-label={collapsed ? "Гарах" : undefined}
              sx={{ ...buttonSx, color: "#FCA5A5" }}
            >
              <ListItemIcon sx={iconSx}>
                <LogoutRounded fontSize="small" />
              </ListItemIcon>
              {!collapsed && <ListItemText primary="Гарах" />}
            </ListItemButton>
          </Tooltip>
        </List>
      </Box>
    </Box>
  );
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const width = collapsed ? 72 : 232;

  return (
    <>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width,
          flexShrink: 0,
          transition: "width 200ms ease",
          "& .MuiDrawer-paper": {
            width,
            top: headerHeight,
            height: `calc(100dvh - ${headerHeight}px)`,
            boxSizing: "border-box",
            bgcolor: "#172235",
            borderRight: "1px solid #2B3B52",
            overflowX: "hidden",
            transition: "width 200ms ease",
          },
        }}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
        />
      </Drawer>

      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: "min(260px, 85vw)",
            bgcolor: "#172235",
          },
        }}
      >
        <SidebarContent collapsed={false} onClose={onClose} />
      </Drawer>
    </>
  );
}
