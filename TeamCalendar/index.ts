import { IInputs, IOutputs } from "./generated/ManifestTypes";
import * as React from "react";
import { CalendarApp, ICalendarEvent } from "./CalendarApp";

export class TeamCalendar implements ComponentFramework.ReactControl<
  IInputs,
  IOutputs
> {
  private context: ComponentFramework.Context<IInputs>;
  private notifyOutputChanged: () => void; // Додаємо це
  private clickX = 0;
  private clickY = 0;
  public init(
    context: ComponentFramework.Context<IInputs>,
    notifyOutputChanged: () => void,
    state: ComponentFramework.Dictionary,
  ): void {
    this.context = context;
    this.notifyOutputChanged = notifyOutputChanged; // Зберігаємо посилання на цю функцію
  }

  // Зверни увагу: тепер функція повертає React.ReactElement, а не void
  public updateView(
    context: ComponentFramework.Context<IInputs>,
  ): React.ReactElement {
    this.context = context;
    const dataset = context.parameters.eventDataSet;
    const eventsList: ICalendarEvent[] = [];

    // Якщо дані ще вантажаться, повертаємо тимчасовий текст
    if (dataset.loading) {
      return React.createElement("div", null, "Loading calendar...");
    }

    const titleCol = dataset.columns.find(
      (c) => c.alias === "eventTitle",
    )?.name;
    const startCol = dataset.columns.find(
      (c) => c.alias === "eventStartDate",
    )?.name;
    const endCol = dataset.columns.find(
      (c) => c.alias === "eventEndDate",
    )?.name;
    const colorCol = dataset.columns.find(
      (c) => c.alias === "eventColor",
    )?.name;

    for (const recordId of dataset.sortedRecordIds) {
      const record = dataset.records[recordId];

      if (titleCol && startCol && endCol) {
        const rawStart = record.getValue(startCol) as Date | string;
        const rawEnd = record.getValue(endCol) as Date | string;

        eventsList.push({
          id: recordId,
          title: record.getFormattedValue(titleCol) || "Без назви",
          start: new Date(rawStart),
          end: new Date(rawEnd),
          color: colorCol ? record.getValue(colorCol) as string : undefined,
        });
      }
    }

    return React.createElement(CalendarApp, {
      events: eventsList,
      onEventClick: this.handleEventClick,
    });
  }

  private handleEventClick = (
    event: ICalendarEvent,
    e: React.SyntheticEvent<HTMLElement>,
  ) => {
    const dataset = this.context.parameters.eventDataSet;
    const record = dataset.records[event.id];

    // Запам'ятовуємо координати кліку (додаємо трохи пікселів, щоб віконце не перекривало курсор)
    // Ми використовуємо MouseEvent для доступу до clientX/clientY
    const nativeEvent = e.nativeEvent as MouseEvent;
    this.clickX = nativeEvent.clientX;
    this.clickY = nativeEvent.clientY;

    // Кажемо Power Apps: "Дані змінилися, забирай нові координати!"
    this.notifyOutputChanged();

    if (record) {
      dataset.openDatasetItem(record.getNamedReference());
    }
  };

  public getOutputs(): IOutputs {
    return {
      ClickX: this.clickX,
      ClickY: this.clickY,
    };
  }

  public destroy(): void {
    // ReactControl автоматично очищає пам'ять, тут нічого робити не треба
  }
}
