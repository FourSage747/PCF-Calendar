import * as React from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import * as moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";

// Налаштовуємо локалізатор дат
const localizer = momentLocalizer(moment);

export interface ICalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  color?: string;
}

export interface ICalendarAppProps {
  events: ICalendarEvent[];
  onEventClick: (
    event: ICalendarEvent,
    e: React.SyntheticEvent<HTMLElement>,
  ) => void;
}

export const CalendarApp: React.FC<ICalendarAppProps> = ({
  events,
  onEventClick,
}) => {
  const customEventPropGetter = (event: ICalendarEvent) => {
    console.log(event)
    const backgroundColor = event.color ?? "#3174ad";

    return {
      style: {
        backgroundColor: backgroundColor,
        border: "none",
        color: "white",
      },
    };
  };
  return (
    <div
      style={{
        height: "600px",
        width: "100%",
        backgroundColor: "#ffffff",
        padding: "10px",
      }}
    >
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        views={["month", "week", "day"]}
        defaultView="month"
        // Додаємо базову стилізацію для карток подій
        eventPropGetter={customEventPropGetter}
        onSelectEvent={onEventClick}
      />
    </div>
  );
};
