"use client";

import React from "react";
import { useParams } from "next/navigation";
import { CalendarContentEditor } from "@/components/calendar/calendar-content-editor";

export default function EditCalendarContentPage() {
  const params = useParams<{ id: string }>();
  const itemId = typeof params?.id === "string" ? params.id : "";

  return <CalendarContentEditor mode="edit" itemId={itemId} />;
}
