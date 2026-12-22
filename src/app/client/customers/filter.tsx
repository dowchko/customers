"use client";

import { useState, type FormEvent } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import CalendarMonthRounded from "@mui/icons-material/CalendarMonthRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import dayjs from "dayjs";

interface FilterValue {
  imei?: string;
  phone?: string;
  start: Date | null;
  end: Date | null;
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSearch: (filter: FilterValue) => void;
  filter: FilterValue;
}

const dateFormat = "YYYY-MM-DD";
const primaryColor = "#264878";

function toDateInput(value: Date | null) {
  return value && dayjs(value).isValid() ? dayjs(value).format(dateFormat) : "";
}

function FilterForm({
  onClose,
  onSearch,
  filter,
}: Omit<SearchModalProps, "open">) {
  const [start, setStart] = useState(toDateInput(filter.start));
  const [end, setEnd] = useState(toDateInput(filter.end));

  const invalidRange = Boolean(start && end && start > end);

  const today = dayjs().startOf("day");
  const todayValue = today.format(dateFormat);
  const presets = [
    { label: "Өнөөдөр", start: todayValue },
    {
      label: "Сүүлийн 7 өдөр",
      start: today.subtract(6, "day").format(dateFormat),
    },
    { label: "Энэ сар", start: today.startOf("month").format(dateFormat) },
  ];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (invalidRange) return;

    // const trimmedImei = imei.trim();
    // const trimmedPhone = phone.trim();

    onSearch({
    //   ...(trimmedImei ? { imei: trimmedImei } : {}),
    //   ...(trimmedPhone ? { phone: trimmedPhone } : {}),
      start: start ? dayjs(start).startOf("day").toDate() : null,
      end: end ? dayjs(end).endOf("day").toDate() : null,
    });
    onClose();
  }

  function clearFields() {
    setStart("");
    setEnd("");
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}
    >
      <DialogTitle
        id="customer-filter-title"
        sx={{
          bgcolor: "#172235",
          color: "#F8FAFC",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          py: 1.75,
        }}
      >
        Хайлтын шүүлтүүр
        <IconButton
          type="button"
          onClick={onClose}
          aria-label="Хаах"
          sx={{ color: "inherit" }}
        >
          <CloseRounded />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2.5}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            {/* <TextField
              label="IMEI дугаар"
              size="small"
              value={imei}
              onChange={(event) => setImei(event.target.value)}
              slotProps={{ htmlInput: { inputMode: "numeric" } }}
              fullWidth
            />
            <TextField
              label="Хэрэглэгчийн дугаар"
              size="small"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              slotProps={{ htmlInput: { inputMode: "tel" } }}
              fullWidth
            /> */}
          </Box>

          <Box
            sx={{
              p: { xs: 2, sm: 2.5 },
              bgcolor: "#F1F5F9",
              border: "1px solid #E2E8F0",
              borderRadius: 3,
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 1.5 }}
            >
              <CalendarMonthRounded
                fontSize="small"
                sx={{ color: primaryColor }}
              />
              <Typography fontWeight={700} color="#172235">
                Бүртгэсэн огноо
              </Typography>
            </Stack>

            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
              {presets.map((preset) => {
                const selected = start === preset.start && end === todayValue;

                return (
                  <Button
                    key={preset.label}
                    type="button"
                    size="small"
                    variant={selected ? "contained" : "outlined"}
                    aria-pressed={selected}
                    onClick={() => {
                      setStart(preset.start);
                      setEnd(todayValue);
                    }}
                    sx={{
                      borderRadius: 5,
                      color: selected ? "#FFF" : primaryColor,
                      bgcolor: selected ? primaryColor : "transparent",
                      borderColor: "#B7C7DA",
                    }}
                  >
                    {preset.label}
                  </Button>
                );
              })}
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              <TextField
                label="Эхлэх огноо"
                type="date"
                size="small"
                value={start}
                onChange={(event) => setStart(event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                fullWidth
              />
              <TextField
                label="Дуусах огноо"
                type="date"
                size="small"
                value={end}
                onChange={(event) => setEnd(event.target.value)}
                error={invalidRange}
                helperText={
                  invalidRange
                    ? "Дуусах огноо эхлэх огнооноос өмнө байна."
                    : undefined
                }
                slotProps={{ inputLabel: { shrink: true } }}
                fullWidth
              />
            </Box>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions
        sx={{ px: { xs: 2, sm: 3 }, py: 2, borderTop: "1px solid #E2E8F0" }}
      >
        <Button type="button" onClick={clearFields} sx={{ mr: "auto" }}>
          Цэвэрлэх
        </Button>
        <Button type="button" color="inherit" onClick={onClose}>
          Болих
        </Button>
        <Button
          type="submit"
          variant="contained"
          disableElevation
          disabled={invalidRange}
          startIcon={<SearchRounded />}
          sx={{ bgcolor: primaryColor }}
        >
          Хайх
        </Button>
      </DialogActions>
    </Box>
  );
}

export default function Filter({
  open,
  onClose,
  onSearch,
  filter,
}: SearchModalProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="sm"
      aria-labelledby="customer-filter-title"
      slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 4 } } } }}
    >
      {open && (
        <FilterForm filter={filter} onClose={onClose} onSearch={onSearch} />
      )}
    </Dialog>
  );
}
