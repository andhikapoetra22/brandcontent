"use client";

import React, { useEffect, useState } from "react";
import { CalendarContentEditor } from "@/components/calendar/calendar-content-editor";

export default function NewCalendarContentPage() {
  const [presetDate, setPresetDate] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const d = params.get("date");
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
      setPresetDate(d);
    }
  }, []);

  return (
    <CalendarContentEditor
      key={presetDate ?? "default"}
      mode="create"
      initialDate={presetDate}
    />
  );
}
