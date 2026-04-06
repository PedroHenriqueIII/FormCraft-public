"use client";

import React, { memo, useCallback, useMemo } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventClickArg, DateSelectArg } from "@fullcalendar/core";
import { format } from "date-fns";
import { useFormBuilderStore } from "@/lib/store/form-builder-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Plus } from "lucide-react";

const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const AvailabilityCalendar = memo(function AvailabilityCalendar() {
  const { form, addAvailabilitySlot, removeAvailabilitySlot, updateAvailabilitySlot } =
    useFormBuilderStore();

  const slots = useMemo(() => form?.availabilitySlots ?? [], [form?.availabilitySlots]);

  const calendarEvents = useMemo(() => {
    return slots.map((slot) => ({
      id: slot.id,
      title: `Available (${slot.duration}min)`,
      daysOfWeek: [slot.dayOfWeek],
      startTime: slot.startTime,
      endTime: slot.endTime,
      backgroundColor: "#6366f1",
      borderColor: "#6366f1",
    }));
  }, [slots]);

  const handleAddSlot = useCallback(() => {
    addAvailabilitySlot({
      dayOfWeek: 1,
      startTime: "09:00",
      endTime: "17:00",
      duration: 30,
    });
  }, [addAvailabilitySlot]);

  const handleDateSelect = useCallback(
    (selectInfo: DateSelectArg) => {
      const dayOfWeek = selectInfo.start.getDay();
      const startTime = format(selectInfo.start, "HH:mm");
      const endTime = format(selectInfo.end, "HH:mm");

      addAvailabilitySlot({
        dayOfWeek,
        startTime,
        endTime,
        duration: 30,
      });

      selectInfo.view.calendar.unselect();
    },
    [addAvailabilitySlot]
  );

  const handleEventClick = useCallback(
    (clickInfo: EventClickArg) => {
      if (confirm("Remove this availability slot?")) {
        removeAvailabilitySlot(clickInfo.event.id);
      }
    },
    [removeAvailabilitySlot]
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Availability Settings</CardTitle>
          <Button variant="outline" size="sm" onClick={handleAddSlot}>
            <Plus className="mr-1 h-3 w-3" />
            Add Slot
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Manual slot configuration */}
        <div className="space-y-3">
          {slots.map((slot) => (
            <div
              key={slot.id}
              className="flex items-center gap-3 rounded-lg border p-3"
            >
              <div className="flex-1 grid grid-cols-4 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Day</Label>
                  <Select
                    value={String(slot.dayOfWeek)}
                    onValueChange={(val) =>
                      updateAvailabilitySlot(slot.id, {
                        dayOfWeek: parseInt(val, 10),
                      })
                    }
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS_OF_WEEK.map((day, i) => (
                        <SelectItem key={i} value={String(i)}>
                          {day}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Start</Label>
                  <Input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) =>
                      updateAvailabilitySlot(slot.id, {
                        startTime: e.target.value,
                      })
                    }
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">End</Label>
                  <Input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) =>
                      updateAvailabilitySlot(slot.id, {
                        endTime: e.target.value,
                      })
                    }
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Duration</Label>
                  <Select
                    value={String(slot.duration)}
                    onValueChange={(val) =>
                      updateAvailabilitySlot(slot.id, {
                        duration: parseInt(val, 10),
                      })
                    }
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[15, 30, 45, 60, 90, 120].map((min) => (
                        <SelectItem key={min} value={String(min)}>
                          {min} min
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeAvailabilitySlot(slot.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
          {slots.length === 0 && (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No availability slots configured. Add slots to allow scheduling.
            </p>
          )}
        </div>

        {/* Calendar view */}
        {slots.length > 0 && (
          <div className="rounded-lg border p-2">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="timeGridWeek"
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "timeGridWeek,timeGridDay",
              }}
              selectable
              select={handleDateSelect}
              events={calendarEvents}
              eventClick={handleEventClick}
              allDaySlot={false}
              slotMinTime="06:00:00"
              slotMaxTime="22:00:00"
              height="auto"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
});
