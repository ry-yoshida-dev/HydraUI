import type { JsonValue } from "@hydra-ui/core";
import { useEffect, useRef, useState, type DragEvent, type ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { moveListItem } from "@/domain/entries/moveListItem.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";
import type { ListEntryInputProps } from "./ListEntryInputProps.js";
import { ListItemRow } from "./ListItemRow.js";

/** Where to put the focus once the rows are drawn again: the box of an item, the new item's box or the add button. */
type FocusRequest = { readonly kind: "item"; readonly index: number } | { readonly kind: "new" } | { readonly kind: "add" };

/**
 * Items of a list, one row each (see {@link ListItemRow}): an item is edited in its box, moved by dragging its handle
 * or with Alt+↑ and Alt+↓, and removed with its ×. The button below adds a row for a new item, which joins the list once
 * its box is left or Enter is pressed; Enter then opens another, so items can be typed one after another.
 *
 * @returns The rows and the button adding to them.
 */
export function ListEntryInput({ id, entryKey, items, onChange }: ListEntryInputProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [dragged, setDragged] = useState<number | undefined>(undefined);
  const [dropTarget, setDropTarget] = useState<number | undefined>(undefined);
  const list = useRef<HTMLDivElement>(null);
  const focusRequest = useRef<FocusRequest | undefined>(undefined);

  useEffect(() => {
    const request: FocusRequest | undefined = focusRequest.current;
    const element: HTMLDivElement | null = list.current;
    if (request === undefined || element === null) {
      return;
    }
    focusRequest.current = undefined;
    const boxes: NodeListOf<HTMLInputElement> = element.querySelectorAll<HTMLInputElement>(".hui-list-row input");
    const target: HTMLElement | null | undefined =
      request.kind === "add"
        ? element.querySelector<HTMLElement>(".hui-list-add")
        : request.kind === "new"
          ? boxes[items.length]
          : (boxes[Math.min(request.index, items.length - 1)] ?? element.querySelector<HTMLElement>(".hui-list-add"));
    target?.focus();
  });

  const remove = (index: number): void => {
    focusRequest.current = items.length > 1 ? { kind: "item", index } : { kind: "add" };
    onChange(items.filter((_: JsonValue, position: number) => position !== index));
  };
  const move = (from: number, to: number, edited: JsonValue | undefined): void => {
    const current: readonly JsonValue[] =
      edited === undefined ? items : items.map((item: JsonValue, position: number) => (position === from ? edited : item));
    if (to < 0 || to >= items.length) {
      if (edited !== undefined) {
        onChange(current);
      }
      return;
    }
    focusRequest.current = { kind: "item", index: to };
    onChange(moveListItem(current, from, to));
  };

  const endDrag = (): void => {
    setDragged(undefined);
    setDropTarget(undefined);
  };
  const dragHandlers = (index: number) => ({
    onDragStart: (event: DragEvent<HTMLElement>) => {
      setDragged(index);
      event.dataTransfer.effectAllowed = "move";
      // Some browsers start no drag without data.
      event.dataTransfer.setData("text/plain", "");
    },
    onDragOver: (event: DragEvent<HTMLElement>) => {
      if (dragged === undefined) {
        return;
      }
      event.preventDefault();
      setDropTarget(index);
    },
    onDrop: (event: DragEvent<HTMLElement>) => {
      if (dragged === undefined) {
        return;
      }
      event.preventDefault();
      const to: number = index > dragged ? index - 1 : index;
      endDrag();
      if (to !== dragged) {
        onChange(moveListItem(items, dragged, to));
      }
    },
    onDragEnd: endDrag,
  });

  return (
    <div ref={list} className="hui-list" role="group" aria-label={entryKey}>
      {items.map((item: JsonValue, index: number) => (
        <ListItemRow
          // Keyed by the item too, so that a row shows its item afresh once it changes.
          key={`${index}:${JSON.stringify(item)}`}
          id={index === 0 ? id : undefined}
          entryKey={entryKey}
          index={index}
          item={item}
          isDropTarget={dropTarget === index && dragged !== index && dragged !== index - 1}
          onCommit={(value: JsonValue, isEnter: boolean) => {
            // The row is drawn afresh for its new item; Enter keeps the focus in it.
            focusRequest.current = isEnter ? { kind: "item", index } : undefined;
            onChange(items.map((old: JsonValue, position: number) => (position === index ? value : old)));
          }}
          onRemove={() => remove(index)}
          onMove={(to: number, edited: JsonValue | undefined) => move(index, to, edited)}
          {...dragHandlers(index)}
        />
      ))}
      {isAdding ? (
        <ListItemRow
          key={`new:${items.length}`}
          id={items.length === 0 ? id : undefined}
          entryKey={entryKey}
          index={items.length}
          item={undefined}
          isDropTarget={dropTarget === items.length && dragged !== items.length - 1}
          onCommit={(value: JsonValue, isEnter: boolean) => {
            setIsAdding(isEnter);
            focusRequest.current = isEnter ? { kind: "new" } : undefined;
            onChange([...items, value]);
          }}
          onRemove={() => setIsAdding(false)}
          onCancel={() => {
            setIsAdding(false);
            focusRequest.current = { kind: "add" };
          }}
          onMove={() => undefined}
          {...dragHandlers(items.length)}
        />
      ) : null}
      <button
        type="button"
        id={items.length === 0 && !isAdding ? id : undefined}
        className="hui-list-add"
        aria-label={labels.addListItem(entryKey)}
        onDragOver={dragHandlers(items.length).onDragOver}
        onDrop={dragHandlers(items.length).onDrop}
        onClick={() => {
          setIsAdding(true);
          focusRequest.current = { kind: "new" };
        }}
      >
        <Icon name="plus" />
        {labels.addListRow}
      </button>
    </div>
  );
}
